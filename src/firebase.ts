import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  signOut, 
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  User as FirebaseUser,
  GoogleAuthProvider,
  signInWithPopup
} from 'firebase/auth';
import { 
  initializeFirestore, 
  persistentLocalCache, 
  persistentMultipleTabManager,
  doc, 
  getDoc, 
  setDoc, 
  updateDoc, 
  collection, 
  onSnapshot, 
  getDocFromServer,
  getDocsFromServer,
  arrayUnion,
  query,
  where,
  getDocs,
  serverTimestamp
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import { UserProfile, Player, Budget } from './types';

// Let's boot our Firebase instance
const app = initializeApp(firebaseConfig);
export const db = initializeFirestore(app, {
  ignoreUndefinedProperties: true,
  localCache: persistentLocalCache({
    tabManager: persistentMultipleTabManager()
  })
}, firebaseConfig.firestoreDatabaseId); /* CRITICAL: Must specify databaseId */
export const auth = getAuth();

// Error logger structure adhering strictly to the systems integration specifications
enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
    },
    operationType,
    path
  };
  console.error('Firestore Error Detailed: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Ensure database connection is online on initial boot
async function validateConnection() {
  try {
    // config/connection is allowed under Configurations in firestore.rules, avoiding permission denied blocks
    await getDocFromServer(doc(db, 'config', 'connection'));
    // Trigger sync of local credentials when online connection is validated!
    setTimeout(() => {
      syncLocalCredentialsToDb().catch(() => {});
    }, 1500);
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : String(error);
    const isOffline = !navigator.onLine || 
                      errorMsg.includes('offline') || 
                      errorMsg.includes('reach Cloud Firestore backend') || 
                      errorMsg.includes('network') ||
                      errorMsg.includes('unreachable');
                      
    if (isOffline) {
      console.warn("Please verify connection settings. Firestore client has reported offline state or cannot reach backend.", errorMsg);
    } else {
      console.warn("Could not reach Firestore backend during validation, assuming offline mode.", errorMsg);
    }
  }
}

// Synchronize local fallback accounts to cloud Firestore database once connected
export async function syncLocalCredentialsToDb() {
  const localCreds = localStorage.getItem("aski_local_credentials");
  if (!localCreds) return;
  try {
    const dict = JSON.parse(localCreds);
    for (const emailKey of Object.keys(dict)) {
      const item = dict[emailKey];
      if (item && item.profile && item.profile.uid) {
        const normalizedEmail = emailKey.toLowerCase().trim();
        const credRef = doc(db, 'custom_credentials', normalizedEmail);
        const userRef = doc(db, 'users', item.profile.uid);
        
        try {
          const credSnap = await getDoc(credRef);
          if (!credSnap.exists()) {
            console.log(`Syncing offline registered user to Cloud Database: ${normalizedEmail}`);
            await setDoc(credRef, {
              email: normalizedEmail,
              password: item.password,
              uid: item.profile.uid,
              profile: item.profile
            });
            await setDoc(userRef, item.profile);
          } else {
            // Document already exists, let's make sure the user profile exists too
            const userSnap = await getDoc(userRef);
            if (!userSnap.exists()) {
              await setDoc(userRef, item.profile);
            }
          }
        } catch (innerErr) {
          console.warn(`Could not sync ${normalizedEmail} to Cloud Database:`, innerErr);
        }
      }
    }
  } catch (err) {
    console.warn("Failed parsing and syncing local credentials:", err);
  }
}

validateConnection();

// Login using Email and Password with custom Firestore credentials collection (independent of Firebase Auth console)
export async function loginWithEmail(email: string, password: string): Promise<UserProfile | null> {
  const normalizedEmail = email.toLowerCase().trim();
  const isUserAdmin = normalizedEmail === "admin@aski.com" || normalizedEmail === "dzevelukd@gmail.com";
  
  // Custom hardcoded check for fallback admin
  if (isUserAdmin && password === "admin6769") {
    // If we've got an admin, let's check custom db or create it
    const credRef = doc(db, 'custom_credentials', normalizedEmail);
    try {
      const credSnap = await getDoc(credRef);
      if (credSnap.exists()) {
        const credData = credSnap.data();
        const userRef = doc(db, 'users', credData.uid);
        const userSnap = await getDoc(userRef);
        if (userSnap.exists()) {
          const profile = userSnap.data() as UserProfile;
          if (!profile.isAdmin || !profile.isModerator) {
            await updateDoc(userRef, { isAdmin: true, isModerator: true });
            profile.isAdmin = true;
            profile.isModerator = true;
          }
          return profile;
        }
        return credData.profile as UserProfile;
      }
    } catch (e) {
      console.warn("DB read failed during admin fallback, using offline fallback:", e);
    }

    // Return beautiful offline local admin
    return {
      uid: "admin-user",
      displayName: normalizedEmail === "dzevelukd@gmail.com" ? "Адміністратор (dzevelukd)" : "Адміністратор",
      photoURL: `https://api.dicebear.com/7.x/bottts/svg?seed=admin-${normalizedEmail}`,
      balanceASKI: 99999,
      completedVideos: [],
      achievements: [],
      gamesPlayed: 0,
      createdAt: new Date().toISOString(),
      isAdmin: true,
      isModerator: true
    };
  }

  try {
    const credRef = doc(db, 'custom_credentials', normalizedEmail);
    const credSnap = await getDoc(credRef);
    if (credSnap.exists()) {
      const credData = credSnap.data();
      if (credData.password === password) {
        // Fetch up-to-date user profile
        const userRef = doc(db, 'users', credData.uid);
        const userSnap = await getDoc(userRef);
        if (userSnap.exists()) {
          return userSnap.data() as UserProfile;
        }
        return credData.profile as UserProfile;
      } else {
        throw new Error("Неправильний пароль для цієї адреси.");
      }
    }
  } catch (error: any) {
    console.warn("Database lookup failed, searching local fallback:", error);
    if (error.message && (error.message.includes("пароль") || error.message.includes("Адреса"))) {
      throw error;
    }
  }

  // Always search local credentials list if Firebase call is rejected or offline
  const stored = localStorage.getItem("aski_local_credentials");
  if (stored) {
    try {
      const dict = JSON.parse(stored);
      if (dict[normalizedEmail]) {
        if (dict[normalizedEmail].password === password) {
          return dict[normalizedEmail].profile;
        } else {
          throw new Error("Неправильний пароль для цього акаунту.");
        }
      }
    } catch (e: any) {
      if (e.message && e.message.includes("пароль")) {
        throw e;
      }
    }
  }
  
  // If user is not found locally either, provide helpful hint
  throw new Error("Акаунт не знайдено в базі. Зареєструйтеся через вкладку 'Реєстрація'!");
}

// Register using Email, Password and Display Name with custom Firestore collections (independent of Firebase Auth console)
export async function registerWithEmail(email: string, password: string, displayName: string, isTrainer: boolean = false): Promise<UserProfile | null> {
  const normalizedEmail = email.toLowerCase().trim();
  const isUserAdmin = normalizedEmail === "admin@aski.com" || normalizedEmail === "dzevelukd@gmail.com";
  
  try {
    const credRef = doc(db, 'custom_credentials', normalizedEmail);
    const credSnap = await getDoc(credRef);
    if (credSnap.exists()) {
      throw new Error("Цей email вже зареєстрований у базі даних.");
    }

    const customUid = "db-user-" + Math.floor(Math.random() * 900000 + 100000);
    const profile: UserProfile = {
      uid: customUid,
      displayName,
      photoURL: `https://api.dicebear.com/7.x/bottts/svg?seed=${customUid}`,
      balanceASKI: 200,
      completedVideos: [],
      achievements: [],
      gamesPlayed: 0,
      createdAt: new Date().toISOString(),
      isGuest: false,
      isTrainer: isTrainer,
      curatorCode: isTrainer ? "ASC-" + Math.floor(1000 + Math.random() * 9000).toString() : undefined
    };
    if (isUserAdmin) {
      profile.isAdmin = true;
      profile.isModerator = true;
    }

    // Store in both credentials record and users profiles collection
    await setDoc(credRef, {
      email: normalizedEmail,
      password,
      uid: customUid,
      profile
    });
    
    await setDoc(doc(db, 'users', customUid), profile);

    // Save to local backup list for convenience
    const stored = localStorage.getItem("aski_local_credentials") || "{}";
    let dict: any = {};
    try { dict = JSON.parse(stored); } catch (e) {}
    dict[normalizedEmail] = { password, profile };
    localStorage.setItem("aski_local_credentials", JSON.stringify(dict));

    return profile;
  } catch (error: any) {
    console.warn("Registration on DB failed, saving locally:", error);
    if (error.message && error.message.includes("зареєстрований")) {
      throw error;
    }
    
    const stored = localStorage.getItem("aski_local_credentials") || "{}";
    let dict: any = {};
    try {
      dict = JSON.parse(stored);
    } catch (e) {}
    
    if (dict[normalizedEmail]) {
      throw new Error("Цей email вже зареєстрований локально в системі.");
    }
    
    const newLocalUid = "local-" + Math.floor(Math.random() * 900000 + 100000);
    const profile: UserProfile = {
      uid: newLocalUid,
      displayName,
      photoURL: `https://api.dicebear.com/7.x/bottts/svg?seed=${newLocalUid}`,
      balanceASKI: 200,
      completedVideos: [],
      achievements: [],
      gamesPlayed: 0,
      createdAt: new Date().toISOString(),
      isGuest: false,
      isTrainer: isTrainer
    };
    if (isUserAdmin) {
      profile.isAdmin = true;
      profile.isModerator = true;
    }
    
    dict[normalizedEmail] = {
      password,
      profile
    };
    
    localStorage.setItem("aski_local_credentials", JSON.stringify(dict));
    
    // Save this local registered player in our simulated mock collection too so that they render instantly in Admin Console
    const mockKey = "aski_mock_players";
    const storedMocks = localStorage.getItem(mockKey);
    let list: UserProfile[] = [];
    if (storedMocks) {
      try {
        list = JSON.parse(storedMocks);
      } catch (e) {}
    }
    list.push(profile);
    localStorage.setItem(mockKey, JSON.stringify(list));
    
    return profile;
  }
}

// Login with Google Auth
export async function loginWithGoogle(): Promise<UserProfile | null> {
  const provider = new GoogleAuthProvider();
  try {
    const credentials = await signInWithPopup(auth, provider);
    if (!credentials.user) return null;
    return await syncOrCreateUserProfile(credentials.user);
  } catch (error) {
    console.error("Google authentication failed:", error);
    throw error;
  }
}

// Sign-Out
export async function logOutUser(): Promise<void> {
  try {
    await signOut(auth);
  } catch (error) {
    console.error("Sign-out failed:", error);
  }
}

// Simulated local players list helper
export function getMockUsers(): UserProfile[] {
  const key = "aski_mock_players";
  const stored = localStorage.getItem(key);
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch (e) {
      // ignore
    }
  }
  
  const defaults: UserProfile[] = [
    {
      uid: "mock-player-coach",
      displayName: "Фінансовий Коуч",
      photoURL: "https://api.dicebear.com/7.x/bottts/svg?seed=ira",
      balanceASKI: 2355,
      completedVideos: ["video_1", "video_2"],
      achievements: ["first_million", "budget_master"],
      gamesPlayed: 14,
      createdAt: new Date().toISOString()
    },
    {
      uid: "mock-player-oleg",
      displayName: "Олег Коваль",
      photoURL: "https://api.dicebear.com/7.x/bottts/svg?seed=oleg",
      balanceASKI: 890,
      completedVideos: ["video_1"],
      achievements: ["first_step"],
      gamesPlayed: 5,
      createdAt: new Date().toISOString()
    },
    {
      uid: "mock-player-maryna",
      displayName: "Марина Мороз",
      photoURL: "https://api.dicebear.com/7.x/bottts/svg?seed=maryna",
      balanceASKI: 120,
      completedVideos: [],
      achievements: [],
      gamesPlayed: 1,
      createdAt: new Date().toISOString()
    },
    {
      uid: "mock-player-dmytro",
      displayName: "Дмитро Грін",
      photoURL: "https://api.dicebear.com/7.x/bottts/svg?seed=dmytro",
      balanceASKI: 5600,
      completedVideos: ["video_1", "video_2", "video_3"],
      achievements: ["millionaire", "investor"],
      gamesPlayed: 28,
      createdAt: new Date().toISOString()
    }
  ];
  
  localStorage.setItem(key, JSON.stringify(defaults));
  return defaults;
}

// Synchronize or create database profiles
export async function syncOrCreateUserProfile(user: FirebaseUser, initialASKI = 200, customDisplayName?: string): Promise<UserProfile> {
  const userRef = doc(db, 'users', user.uid);
  const isUserAdmin = user.email === "admin@aski.com" || user.email === "dzevelukd@gmail.com";
  try {
    const snap = await getDoc(userRef);
    if (snap.exists()) {
      const data = snap.data() as UserProfile;
      if (isUserAdmin && !data.isAdmin) {
        await updateDoc(userRef, { isAdmin: true });
        data.isAdmin = true;
      }
      return data;
    } else {
      const nameToUse = customDisplayName || user.displayName || `Гравець №${user.uid.slice(0, 4)}`;
      const newProfile: UserProfile = {
        uid: user.uid,
        displayName: nameToUse,
        photoURL: user.photoURL || `https://api.dicebear.com/7.x/bottts/svg?seed=${user.uid}`,
        balanceASKI: initialASKI,
        completedVideos: [],
        achievements: [],
        gamesPlayed: 0,
        createdAt: new Date().toISOString()
      };
      if (isUserAdmin) {
        newProfile.isAdmin = true;
      }
      await setDoc(userRef, newProfile);
      return newProfile;
    }
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : String(error);
    const isOffline = !navigator.onLine || 
                      errorMsg.includes('offline') || 
                      errorMsg.includes('reach Cloud Firestore backend') || 
                      errorMsg.includes('network') ||
                      errorMsg.includes('unreachable');
                      
    if (isOffline) {
      console.warn("Firestore syncOrCreateUserProfile operating in offline fallback mode:", errorMsg);
    } else {
      console.error("Firestore syncOrCreateUserProfile failed with error:", error);
    }
    
    // Try our local session storage first
    const storedSession = localStorage.getItem("aski_user_profile_session");
    if (storedSession) {
      try {
        const parsed = JSON.parse(storedSession);
        if (parsed && parsed.uid === user.uid) {
          return parsed;
        }
      } catch (err) {}
    }
    
    // Fallback to beautiful local mock/local representation so the user can play without blockages
    const nameToUse = customDisplayName || user.displayName || user.email?.split("@")[0] || "Гравець Google";
    const profile: UserProfile = {
      uid: user.uid,
      displayName: nameToUse,
      photoURL: user.photoURL || `https://api.dicebear.com/7.x/bottts/svg?seed=${user.uid}`,
      balanceASKI: initialASKI,
      completedVideos: [],
      achievements: [],
      gamesPlayed: 0,
      createdAt: new Date().toISOString()
    };
    if (isUserAdmin) {
      profile.isAdmin = true;
      profile.isModerator = true;
    }
    return profile;
  }
}

// Update ASKI currency balance
export async function updateUserASKIBalance(userId: string, newBalance: number): Promise<void> {
  const isMock = userId.startsWith("mock-") || userId.startsWith("guest-") || userId.startsWith("local-") || userId === "admin-user";
  if (isMock) {
    const key = "aski_mock_players";
    const stored = localStorage.getItem(key);
    let list: UserProfile[] = [];
    if (stored) {
      try {
        list = JSON.parse(stored);
      } catch (e) {}
    }
    const idx = list.findIndex(u => u.uid === userId);
    if (idx !== -1) {
      list[idx].balanceASKI = newBalance;
    } else {
      list.push({
        uid: userId,
        displayName: userId.startsWith("guest-") ? "Гість" : "Гравець",
        photoURL: `https://api.dicebear.com/7.x/bottts/svg?seed=${userId}`,
        balanceASKI: newBalance,
        completedVideos: [],
        achievements: [],
        gamesPlayed: 0,
        createdAt: new Date().toISOString()
      });
    }
    localStorage.setItem(key, JSON.stringify(list));
    return;
  }

  const userRef = doc(db, 'users', userId);
  try {
    await updateDoc(userRef, { balanceASKI: newBalance });
  } catch (error) {
    console.warn("Firestore balance update failed, using local session sync:", error);
  }

  // Always sync in local fallback accounts if present
  const localCreds = localStorage.getItem("aski_local_credentials");
  if (localCreds) {
    try {
      const dict = JSON.parse(localCreds);
      let updated = false;
      Object.keys(dict).forEach((emailKey) => {
        if (dict[emailKey].profile && dict[emailKey].profile.uid === userId) {
          dict[emailKey].profile.balanceASKI = newBalance;
          updated = true;
        }
      });
      if (updated) {
        localStorage.setItem("aski_local_credentials", JSON.stringify(dict));
      }
    } catch (e) {}
  }
}

// Get all players for admin management
export async function getAllUsersDb(): Promise<UserProfile[]> {
  const usersColl = collection(db, 'users');
  const usersList: UserProfile[] = [];
  let dbError: any = null;
  
  // 1. Load from Firestore (try getDocsFromServer first to guarantee fresh user roster, fallback as needed)
  try {
    const snap = await getDocsFromServer(usersColl);
    snap.forEach((docSnap) => {
      const u = docSnap.data() as UserProfile;
      if (u && u.uid) {
        usersList.push(u);
      }
    });
  } catch (firstErr) {
    console.warn("getDocsFromServer failed, trying standard cached getDocs:", firstErr);
    try {
      const snap = await getDocs(usersColl);
      snap.forEach((docSnap) => {
        const u = docSnap.data() as UserProfile;
        if (u && u.uid) {
          if (!usersList.some(ex => ex.uid === u.uid)) {
            usersList.push(u);
          }
        }
      });
    } catch (fireErr) {
      dbError = fireErr;
      console.error("Firestore collection read failed:", fireErr);
    }
  }

  // If a database error occurred and we got absolutely 0 user profiles, propagate it so the caller informs the admin
  if (usersList.length === 0 && dbError) {
    throw dbError;
  }

  // 2. Load from local credentials (accounts registered via our local fallback engine)
  const localCreds = localStorage.getItem("aski_local_credentials");
  if (localCreds) {
    try {
      const dict = JSON.parse(localCreds);
      Object.keys(dict).forEach((emailKey) => {
        const item = dict[emailKey];
        if (item && item.profile && item.profile.uid) {
          // Only add if not already in list to avoid duplicates
          if (!usersList.some(u => u.uid === item.profile.uid)) {
            usersList.push(item.profile);
          }
        }
      });
    } catch (e) {
      console.warn("Error parsing local credentials:", e);
    }
  }

  // 3. Load from mock development players (with fallback if nothing is found)
  try {
    const mockList = getMockUsers();
    mockList.forEach(m => {
      if (m && m.uid && !usersList.some(u => u.uid === m.uid)) {
        usersList.push(m);
      }
    });
  } catch (e) {
    console.warn("Error fetching mock users:", e);
  }

  return usersList;
}

// Mark video completed and grant reward
export async function completeVideoDb(userId: string, videoId: string, balance: number, reward: number): Promise<{ success: boolean; finalBalance: number }> {
  const userRef = doc(db, 'users', userId);
  try {
    const snap = await getDoc(userRef);
    if (!snap.exists()) return { success: false, finalBalance: balance };
    
    const profile = snap.data() as UserProfile;
    const completed = profile.completedVideos || [];
    if (completed.includes(videoId)) {
      return { success: false, finalBalance: profile.balanceASKI }; // Already rewarded
    }
    
    const finalBalance = profile.balanceASKI + reward;
    await updateDoc(userRef, {
      completedVideos: arrayUnion(videoId),
      balanceASKI: finalBalance
    });
    return { success: true, finalBalance };
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${userId}`);
    return { success: false, finalBalance: balance };
  }
}

// Fine player for video skip and deduct balance
export async function fineVideoDb(userId: string, penalty: number): Promise<number> {
  const userRef = doc(db, 'users', userId);
  try {
    const snap = await getDoc(userRef);
    if (!snap.exists()) return 0;
    
    const profile = snap.data() as UserProfile;
    const finalBalance = Math.max(0, profile.balanceASKI - penalty);
    await updateDoc(userRef, {
      balanceASKI: finalBalance
    });
    return finalBalance;
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${userId}`);
    return 0;
  }
}

// Add user achievements
export async function unlockAchievementDb(userId: string, achievementId: string, reward: number): Promise<{ success: boolean; finalBalance: number }> {
  const userRef = doc(db, 'users', userId);
  try {
    const snap = await getDoc(userRef);
    if (!snap.exists()) return { success: false, finalBalance: 0 };
    
    const profile = snap.data() as UserProfile;
    const achievements = profile.achievements || [];
    if (achievements.includes(achievementId)) {
      return { success: false, finalBalance: profile.balanceASKI }; // Already unlocked
    }
    
    const finalBalance = profile.balanceASKI + reward;
    await updateDoc(userRef, {
      achievements: arrayUnion(achievementId),
      balanceASKI: finalBalance
    });
    return { success: true, finalBalance };
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${userId}`);
    return { success: false, finalBalance: 0 };
  }
}

// Increment games played
export async function incrementGamesPlayedDb(userId: string): Promise<void> {
  const userRef = doc(db, 'users', userId);
  try {
    const snap = await getDoc(userRef);
    if (!snap.exists()) return;
    const profile = snap.data() as UserProfile;
    await updateDoc(userRef, { gamesPlayed: profile.gamesPlayed + 1 });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${userId}`);
  }
}

// --- Real-time Multiplayer Gaming Logic ---

// Create multi-player session
export async function createMultiplayerGame(gameId: string, creatorProfile: { uid: string; displayName: string; photoURL: string }, firstPlayer: Player): Promise<void> {
  const gameRef = doc(db, 'games', gameId);
  try {
    const newGame = {
      gameId,
      status: 'playing', // Starts playing instantly or waiting
      creatorId: creatorProfile.uid,
      players: [firstPlayer],
      turnIndex: 0,
      dieResult: 1,
      gameLog: [`Гравець ${creatorProfile.displayName} створив кімнату ${gameId} та приєднався до гри.`],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    };
    await setDoc(gameRef, newGame);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `games/${gameId}`);
  }
}

// Join multi-player session
export async function joinMultiplayerGame(gameId: string, newPlayer: Player): Promise<boolean> {
  const gameRef = doc(db, 'games', gameId);
  try {
    const snap = await getDoc(gameRef);
    if (!snap.exists()) return false;
    
    const gameData = snap.data();
    if (gameData.status === 'finished') return false;
    
    const currentPlayers: Player[] = gameData.players || [];
    // Ensure player is not already inside lobby
    if (currentPlayers.some(p => p.uid === newPlayer.uid)) return true;
    
    const updatedPlayers = [...currentPlayers, newPlayer];
    await updateDoc(gameRef, {
      players: updatedPlayers,
      gameLog: arrayUnion(`Гравець ${newPlayer.name} приєднався до фінансового поля!`),
      updatedAt: serverTimestamp()
    });
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `games/${gameId}`);
    return false;
  }
}

// Update game state (called after a turn, die roll, buy deal, baby, bankrupt action)
export async function updateGameState(gameId: string, updates: Partial<any>): Promise<void> {
  const gameRef = doc(db, 'games', gameId);
  try {
    await updateDoc(gameRef, {
      ...updates,
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `games/${gameId}`);
  }
}

// Update Moderator status for a player (Admin Panel function)
export async function updateUserModeratorStatus(userId: string, isModerator: boolean): Promise<void> {
  const isMock = userId.startsWith("mock-") || userId.startsWith("guest-") || userId.startsWith("local-") || userId === "admin-user";
  if (isMock) {
    const key = "aski_mock_players";
    const stored = localStorage.getItem(key);
    let list: UserProfile[] = [];
    if (stored) {
      try {
        list = JSON.parse(stored);
      } catch (e) {}
    }
    const idx = list.findIndex(u => u.uid === userId);
    if (idx !== -1) {
      list[idx].isModerator = isModerator;
    } else {
      list.push({
        uid: userId,
        displayName: userId.startsWith("guest-") ? "Гість" : "Гравець",
        photoURL: `https://api.dicebear.com/7.x/bottts/svg?seed=${userId}`,
        balanceASKI: 200,
        completedVideos: [],
        achievements: [],
        gamesPlayed: 0,
        createdAt: new Date().toISOString(),
        isModerator
      });
    }
    localStorage.setItem(key, JSON.stringify(list));
    
    // Also sync in local registered credentials if present
    const localCreds = localStorage.getItem("aski_local_credentials");
    if (localCreds) {
      try {
        const dict = JSON.parse(localCreds);
        Object.keys(dict).forEach((emailKey) => {
          if (dict[emailKey].profile && dict[emailKey].profile.uid === userId) {
            dict[emailKey].profile.isModerator = isModerator;
          }
        });
        localStorage.setItem("aski_local_credentials", JSON.stringify(dict));
      } catch (e) {}
    }
    return;
  }

  const userRef = doc(db, 'users', userId);
  try {
    await updateDoc(userRef, { isModerator });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${userId}`);
  }
}

// Send chat message in a real-time game room (appends item to Array field)
export async function sendChatMessage(gameId: string, senderName: string, text: string): Promise<void> {
  const gameRef = doc(db, 'games', gameId);
  const msg = {
    id: "msg-" + Math.floor(Math.random() * 1000000),
    sender: senderName,
    text,
    time: new Date().toLocaleTimeString("uk-UA", { hour: "2-digit", minute: "2-digit" })
  };
  try {
    await updateDoc(gameRef, {
      messages: arrayUnion(msg)
    });
  } catch (e) {
    console.error("Failed to append chat message on Firestore:", e);
    // Silent fall back can be handled in listener
  }
}

// Update Trainer status for a player (Admin Panel function)
export async function updateUserTrainerStatus(userId: string, isTrainer: boolean): Promise<void> {
  const isMock = userId.startsWith("mock-") || userId.startsWith("guest-") || userId.startsWith("local-") || userId === "admin-user";
  if (isMock) {
    const key = "aski_mock_players";
    const stored = localStorage.getItem(key);
    let list: UserProfile[] = [];
    if (stored) {
      try {
        list = JSON.parse(stored);
      } catch (e) {}
    }
    const idx = list.findIndex(u => u.uid === userId);
    if (idx !== -1) {
      list[idx].isTrainer = isTrainer;
    } else {
      list.push({
        uid: userId,
        displayName: userId.startsWith("guest-") ? "Гість" : "Гравець",
        photoURL: `https://api.dicebear.com/7.x/bottts/svg?seed=${userId}`,
        balanceASKI: 200,
        completedVideos: [],
        achievements: [],
        gamesPlayed: 0,
        createdAt: new Date().toISOString(),
        isTrainer
      });
    }
    localStorage.setItem(key, JSON.stringify(list));
    
    // Also sync in local registered credentials if present
    const localCreds = localStorage.getItem("aski_local_credentials");
    if (localCreds) {
      try {
        const dict = JSON.parse(localCreds);
        Object.keys(dict).forEach((emailKey) => {
          if (dict[emailKey].profile && dict[emailKey].profile.uid === userId) {
            dict[emailKey].profile.isTrainer = isTrainer;
          }
        });
        localStorage.setItem("aski_local_credentials", JSON.stringify(dict));
      } catch (e) {}
    }
    return;
  }

  const userRef = doc(db, 'users', userId);
  try {
    await updateDoc(userRef, { isTrainer });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${userId}`);
  }
}

// Save Quiz attempt results for Admin observation
export async function saveQuizAttempt(
  userId: string,
  email: string,
  displayName: string,
  score: number,
  answersStage1: any,
  answersStage2: any
): Promise<void> {
  const attemptId = "attempt-" + Date.now();
  const attemptData = {
    attemptId,
    userId,
    email: email || "unknown",
    displayName: displayName || "Anonymous",
    score,
    answersStage1,
    answersStage2,
    timestamp: new Date().toISOString()
  };

  try {
    const attemptRef = doc(db, 'quiz_attempts', attemptId);
    await setDoc(attemptRef, attemptData);
  } catch (error) {
    console.warn("Failed saving quiz attempt on Firestore, storing locally:", error);
  }

  // Backup locally in localStorage
  const stored = localStorage.getItem("aski_quiz_attempts") || "[]";
  let list: any[] = [];
  try {
    list = JSON.parse(stored);
  } catch (e) {}
  list.push(attemptData);
  localStorage.setItem("aski_quiz_attempts", JSON.stringify(list));
}

// Retrieve Quiz attempts
export async function getQuizAttemptsList(): Promise<any[]> {
  try {
    const q = query(collection(db, 'quiz_attempts'));
    const snap = await getDocs(q);
    const list: any[] = [];
    snap.forEach((doc) => {
      list.push(doc.data());
    });
    // Add local items if offline or fallback
    const stored = localStorage.getItem("aski_quiz_attempts") || "[]";
    let localList: any[] = [];
    try {
      localList = JSON.parse(stored);
    } catch (e) {}
    localList.forEach((localItem) => {
      if (!list.some(item => item.attemptId === localItem.attemptId)) {
        list.push(localItem);
      }
    });
    // Sort by timestamp DESC
    return list.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  } catch (e) {
    console.warn("Firestore quiz attempts load failed, utilizing local list:", e);
    const stored = localStorage.getItem("aski_quiz_attempts") || "[]";
    try {
      return JSON.parse(stored).sort((a: any, b: any) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    } catch (err) {
      return [];
    }
  }
}

export interface VoicePack {
  id: string;
  name: string;
  voiceUrls: Record<string, string>;
}

export interface GeneralConfig {
  logoUrl?: string;
  voiceUrls?: Record<string, string>; // Legacy support
  videoLessons?: any[];
  voicePacks?: VoicePack[];
  activeVoicePackId?: string;
}

// Save General Configurations (Logo, Audio Voice paths, Videos)
export async function saveGeneralConfig(config: GeneralConfig): Promise<void> {
  try {
    const configRef = doc(db, 'config', 'general_settings');
    await setDoc(configRef, config, { merge: true });
  } catch (e) {
    console.warn("Failed saving general config in Firestore, saving locally:", e);
  }
  localStorage.setItem("aski_general_config", JSON.stringify(config));
}

// Fetch General Configurations
export async function getGeneralConfig(): Promise<GeneralConfig> {
  const configRef = doc(db, 'config', 'general_settings');
  try {
    const snap = await getDoc(configRef);
    if (snap.exists()) {
      const data = snap.data() as GeneralConfig;
      
      if (!data.voicePacks) {
        data.voicePacks = [];
      }
      
      const hasAnzhelika = data.voicePacks.some(p => p.id === "voice-anzhelika");
      const hasDenys = data.voicePacks.some(p => p.id === "voice-denys");
      let needsSaving = false;

      if (!hasAnzhelika) {
        data.voicePacks.push({
          id: "voice-anzhelika",
          name: "Жіночий - Анжеліка (Стандарт)",
          voiceUrls: data.voiceUrls || {
            nextTurn: "",
            rollDice: "",
            dealTaken: "",
            bankruptcy: "",
            payday: "",
            cardDrawn: "",
            fastTrack: "",
            winner: ""
          }
        });
        needsSaving = true;
      }
      if (!hasDenys) {
        data.voicePacks.push({
          id: "voice-denys",
          name: "Чоловічий - Денис",
          voiceUrls: {
            nextTurn: "",
            rollDice: "",
            dealTaken: "",
            bankruptcy: "",
            payday: "",
            cardDrawn: "",
            fastTrack: "",
            winner: ""
          }
        });
        needsSaving = true;
      }
      if (!data.activeVoicePackId) {
        data.activeVoicePackId = "voice-anzhelika";
        needsSaving = true;
      }

      if (needsSaving) {
        try {
          await setDoc(configRef, data, { merge: true });
        } catch (e) {}
      }
      
      localStorage.setItem("aski_general_config", JSON.stringify(data));
      return data;
    }
  } catch (e) {
    console.warn("Failed fetching config from Firestore, loading local:", e);
  }
  
  const stored = localStorage.getItem("aski_general_config");
  if (stored) {
    try {
      return JSON.parse(stored) as GeneralConfig;
    } catch (err) {}
  }

  // Default initial configuration config (with some mock sample video for first-time use)
  const defaults: GeneralConfig = {
    logoUrl: "",
    voiceUrls: {
      nextTurn: "",
      rollDice: "",
      dealTaken: "",
      bankruptcy: ""
    },
    voicePacks: [
      {
        id: "voice-anzhelika",
        name: "Жіночий - Анжеліка (Стандарт)",
        voiceUrls: {
          nextTurn: "",
          rollDice: "",
          dealTaken: "",
          bankruptcy: "",
          payday: "",
          cardDrawn: "",
          fastTrack: "",
          winner: ""
        }
      },
      {
        id: "voice-denys",
        name: "Чоловічий - Денис",
        voiceUrls: {
          nextTurn: "",
          rollDice: "",
          dealTaken: "",
          bankruptcy: "",
          payday: "",
          cardDrawn: "",
          fastTrack: "",
          winner: ""
        }
      }
    ],
    activeVoicePackId: "voice-anzhelika",
    videoLessons: [
      { id: "v1", title: "Вступ до Капіталу (Урок 1)", duration: 45, askiReward: 10, embedUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ" },
      { id: "v2", title: "Як працюють Активи (Урок 2)", duration: 60, askiReward: 10, embedUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ" }
    ]
  };
  localStorage.setItem("aski_general_config", JSON.stringify(defaults));
  return defaults;
}

// --- Curator & DM integrations ---

import { addDoc } from 'firebase/firestore';

// Save user baseline test answers to their profile
export async function saveTestAnswers(userId: string, answers: any): Promise<void> {
  const isMock = userId.startsWith("mock-") || userId.startsWith("guest-") || userId.startsWith("local-") || userId === "admin-user";
  if (isMock) {
    const key = "aski_user_profile_session";
    const stored = localStorage.getItem(key);
    if (stored) {
      try {
        const profile = JSON.parse(stored) as UserProfile;
        if (profile.uid === userId) {
          profile.testAnswersAtStart = answers;
          localStorage.setItem(key, JSON.stringify(profile));
        }
      } catch (e) {}
    }
    return;
  }
  const userRef = doc(db, 'users', userId);
  try {
    await updateDoc(userRef, { testAnswersAtStart: answers });
  } catch (error) {
    console.warn("Failed updating user quiz answers start in Firestore:", error);
  }
}

// Link user to a curator using curator's unique curatorCode
export async function linkUserToCurator(userId: string, curatorCode: string): Promise<{ success: boolean; curatorName?: string; curatorId?: string }> {
  const code = curatorCode.trim().toUpperCase();
  if (!code) {
    return { success: false };
  }

  // 1. Fetch all users from database to find the trainer/curator by code
  const allUsers = await getAllUsersDb();
  const curator = allUsers.find(u => u.isTrainer && u.curatorCode && u.curatorCode.toUpperCase() === code);

  if (!curator) {
    return { success: false };
  }

  const isMock = userId.startsWith("mock-") || userId.startsWith("guest-") || userId.startsWith("local-") || userId === "admin-user";
  if (isMock) {
    const key = "aski_user_profile_session";
    const stored = localStorage.getItem(key);
    if (stored) {
      try {
        const profile = JSON.parse(stored) as UserProfile;
        if (profile.uid === userId) {
          profile.assignedCuratorId = curator.uid;
          localStorage.setItem(key, JSON.stringify(profile));
        }
      } catch (e) {}
    }
  } else {
    // Save to Firestore
    const userRef = doc(db, 'users', userId);
    try {
      await updateDoc(userRef, { assignedCuratorId: curator.uid });
    } catch (e) {
      console.warn("Failed linking user to curator in Firestore:", e);
    }
  }

  return { success: true, curatorName: curator.displayName, curatorId: curator.uid };
}

// Fetch all users associated with a specific curator
export async function getCuratorUsers(curatorId: string): Promise<UserProfile[]> {
  const allUsers = await getAllUsersDb();
  return allUsers.filter(u => u.assignedCuratorId === curatorId);
}

// Assign/Issue game to user
export async function assignGameToUser(userId: string, gameCode: string): Promise<void> {
  const isMock = userId.startsWith("mock-") || userId.startsWith("guest-") || userId.startsWith("local-") || userId === "admin-user";
  if (isMock) {
    const key = "aski_user_profile_session";
    const stored = localStorage.getItem(key);
    if (stored) {
      try {
        const profile = JSON.parse(stored) as UserProfile;
        if (profile.uid === userId) {
          const currentGames = profile.assignedGames || [];
          if (!currentGames.includes(gameCode)) {
            profile.assignedGames = [...currentGames, gameCode];
            localStorage.setItem(key, JSON.stringify(profile));
          }
        }
      } catch (e) {}
    }
    return;
  }

  const userRef = doc(db, 'users', userId);
  try {
    const snap = await getDoc(userRef);
    if (snap.exists()) {
      const data = snap.data() as UserProfile;
      const currentGames = data.assignedGames || [];
      if (!currentGames.includes(gameCode)) {
        await updateDoc(userRef, { assignedGames: [...currentGames, gameCode] });
      }
    }
  } catch (error) {
    console.warn("Failed assigning game: ", error);
  }
}

// Send Direct Message (DM) between user and curator
export async function sendDirectMessage(senderId: string, senderName: string, receiverId: string, text: string): Promise<any> {
  const conversationId = [senderId, receiverId].sort().join("_");
  const msgDoc = {
    senderId,
    senderName,
    receiverId,
    conversationId,
    text,
    createdAt: new Date().toISOString()
  };

  try {
    const dmRef = collection(db, "direct_messages");
    await addDoc(dmRef, msgDoc);
  } catch (err) {
    console.warn("Failed sending DM to Firestore, using fallback local storage:", err);
  }

  // Backup in localStorage
  const mockKey = `aski_local_dms_${conversationId}`;
  const stored = localStorage.getItem(mockKey) || "[]";
  let list = JSON.parse(stored);
  list.push(msgDoc);
  localStorage.setItem(mockKey, JSON.stringify(list));

  return msgDoc;
}

// Subscribe to real-time DMs
export function subscribeDirectMessages(user1: string, user2: string, onUpdate: (msgs: any[]) => void): () => void {
  const conversationId = [user1, user2].sort().join("_");
  const dmColl = collection(db, "direct_messages");
  const qStr = query(dmColl, where("conversationId", "==", conversationId));

  const localKey = `aski_local_dms_${conversationId}`;
  
  // Offline fallback listener that triggers immediately and polls
  let localTimer = setInterval(() => {
    try {
      const stored = localStorage.getItem(localKey) || "[]";
      const list = JSON.parse(stored);
      list.sort((a: any, b: any) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
      onUpdate(list);
    } catch (e) {}
  }, 1500);

  const unsubscribe = onSnapshot(
    qStr,
    (snap) => {
      const list: any[] = [];
      snap.forEach((d) => {
        list.push(d.data());
      });
      // Merge with offline fallbacks
      try {
        const stored = localStorage.getItem(localKey) || "[]";
        const localList = JSON.parse(stored);
        localList.forEach((lm: any) => {
          if (!list.some(m => m.createdAt === lm.createdAt && m.senderId === lm.senderId)) {
            list.push(lm);
          }
        });
      } catch (err) {}

      // Sort chronologically
      list.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
      onUpdate(list);
    },
    (err) => {
      console.warn("DMs snapshot query fell back:", err);
    }
  );

  return () => {
    clearInterval(localTimer);
    unsubscribe();
  };
}
