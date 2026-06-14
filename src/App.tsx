import React, { useState, useEffect } from "react";
import { Player, UserProfile, ProfessionType } from "./types";
import { PROFESSIONS } from "./data";
import { auth, syncOrCreateUserProfile, syncLocalCredentialsToDb } from "./firebase";
import { onAuthStateChanged } from "firebase/auth";

// Sub components
import HomePage from "./components/HomePage";
import GameBoard from "./components/GameBoard";
import GameGate from "./components/GameGate";
import BudgetSheet from "./components/BudgetSheet";
import CompoundCalculator from "./components/Calculator";
import TrainingMode from "./components/TrainingMode";
import AchievementsGrid from "./components/AchievementsGrid";
import AdminConsole from "./components/AdminConsole";
import B2BPortal from "./components/B2BPortal";
import { DinosaurLogo } from "./components/DinosaurLogo";
import { DinosaurWallpaper } from "./components/DinosaurWallpaper";
import FinanceCalculatorTool from "./components/FinanceCalculatorTool";
import GlobalAIAssistant from "./components/GlobalAIAssistant";

import { 
  Coins, 
  Map, 
  FileText, 
  User, 
  Calculator, 
  Tv, 
  Award, 
  Briefcase, 
  Sparkles,
  ChevronRight,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Clock,
  LogOut,
  Sliders,
  X,
  Play,
  Lock,
  Building2
} from "lucide-react";

export default function App() {
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [activeScreen, setActiveScreen] = useState<"cabinet" | "game" | "b2b" | "calculator">("cabinet");
  const [isCabinetOpen, setIsCabinetOpen] = useState<boolean>(false);
  const [cabinetTab, setCabinetTab] = useState<"budget" | "calc" | "academy" | "achievements" | "career">("budget");

  const [isAdminRoute, setIsAdminRoute] = useState<boolean>(() => {
    return window.location.pathname === "/admin";
  });
  const [adminGatewayPassword, setAdminGatewayPassword] = useState("");

  const [isGameUnlocked, setIsGameUnlocked] = useState<boolean>(false);

  // Sync isGameUnlocked when userProfile or active user changes
  useEffect(() => {
    if (userProfile) {
      const stored = localStorage.getItem(`aski_game_unlocked_${userProfile.uid}`);
      setIsGameUnlocked(userProfile.isGameUnlocked === true || stored === "true");
    } else {
      setIsGameUnlocked(false);
    }
  }, [userProfile]);

  // Action notifications banner
  const [notification, setNotification] = useState<{ message: string; type: "success" | "error" | "info" } | null>(null);

  // Time stamp tracker
  const [currentTimeStr, setCurrentTimeStr] = useState<string>("");

  // Local Player status representing active profession & financial flow
  const [playerState, setPlayerState] = useState<Player>({
    uid: "",
    name: "",
    color: "emerald",
    position: 0,
    profession: ProfessionType.TEACHER,
    budget: {
      salary: 3300,
      dividends: 0,
      realEstateCashFlow: 0,
      businessCashFlow: 0,
      taxes: 500,
      mortgagePayment: 450,
      carLoanPayment: 100,
      creditCardPayment: 80,
      retailPayment: 50,
      livingExpenses: 800,
      childCost: 220,
      numberOfChildren: 0,
    },
    cash: 600,
    passiveIncome: 0,
    totalExpenses: 1980, // taxes + mortgage + car + cc + retail + living
    financialTarget: 1980,
    isWinner: false,
    isFastTrack: false,
    isCharityTurnsLeft: 0,
    isDownsizedTurnsLeft: 0,
  });

  useEffect(() => {
    // Clock indicator updater
    const updateTime = () => {
      const now = new Date();
      setCurrentTimeStr(now.toLocaleTimeString("uk-UA", { hour: '2-digit', minute: '2-digit' }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000 * 60);

    const handleLocationChange = () => {
      setIsAdminRoute(window.location.pathname === "/admin");
    };
    window.addEventListener("popstate", handleLocationChange);

    return () => {
      clearInterval(interval);
      window.removeEventListener("popstate", handleLocationChange);
    };
  }, []);

  const triggerNotification = (message: string, type: "success" | "error" | "info") => {
    setNotification({ message, type });
    // Clear toast in 4 seconds
    setTimeout(() => setNotification(null), 4000);
  };

  // Sync with Auth channel on startup
  useEffect(() => {
    // Try syncing any pending local credentials to cloud database
    syncLocalCredentialsToDb();

    // If we have a profile saved in session, initialize state with it instantly to prevent flickering
    const storedSession = localStorage.getItem("aski_user_profile_session");
    if (storedSession) {
      try {
        const parsed = JSON.parse(storedSession);
        setUserProfile(parsed);
        setPlayerState(prev => ({
          ...prev,
          uid: parsed.uid,
          name: parsed.displayName,
        }));
      } catch (err) {
        localStorage.removeItem("aski_user_profile_session");
      }
    }

    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser) {
        try {
          const profile = await syncOrCreateUserProfile(fbUser);
          setUserProfile(profile);
          localStorage.setItem("aski_user_profile_session", JSON.stringify(profile));
          
          // Propagate profile characteristics to active profile entity
          setPlayerState(prev => ({
            ...prev,
            uid: profile.uid,
            name: profile.displayName || "Гравець",
          }));
        } catch (error) {
          console.error("Auth syncing profiles error:", error);
        }
      } else {
        // Only clear the active profile session if it is NOT a guest or offline local/admin session!
        setUserProfile(prev => {
          if (prev && (prev.isGuest || prev.uid.startsWith("guest-") || prev.uid.startsWith("local-") || prev.uid === "admin-user")) {
            // Keep local/guest/offline admin logged in across reloads
            return prev;
          }
          localStorage.removeItem("aski_user_profile_session");
          return null;
        });
      }
    });

    return () => unsubscribe();
  }, []);

  const handleProfileUpdated = (updates: Partial<UserProfile> | null) => {
    if (updates === null) {
      setUserProfile(null);
      localStorage.removeItem("aski_user_profile_session");
      setIsCabinetOpen(false);
    } else {
      setUserProfile(prev => {
        let next: UserProfile;
        if (prev && updates.uid && prev.uid !== updates.uid) {
          // Completely new profile session! Do not merge with old user features index/isAdmin!
          next = { ...updates } as UserProfile;
        } else {
          next = prev ? { ...prev, ...updates } : (updates as UserProfile);
        }
        localStorage.setItem("aski_user_profile_session", JSON.stringify(next));
        
        // Load specific unlock details right now
        const isUnl = localStorage.getItem(`aski_game_unlocked_${next.uid}`) === "true";
        setIsGameUnlocked(isUnl);
        return next;
      });
      setPlayerState(prev => ({
        ...prev,
        ...(updates.uid ? { uid: updates.uid } : {}),
        ...(updates.displayName ? { name: updates.displayName } : {})
      }));
      // Guarantee they go to the Cabinet screen first!
      setActiveScreen("cabinet");
    }
  };

  const handleLogout = async () => {
    const { logOutUser } = await import("./firebase");
    await logOutUser();
    setUserProfile(null);
    localStorage.removeItem("aski_user_profile_session");
    setIsCabinetOpen(false);
    setActiveScreen("cabinet");
    triggerNotification("Ви вийшли з особистого кабінету.", "info");
  };

  const handleUnlockGame = async () => {
    setIsGameUnlocked(true);
    if (userProfile) {
      localStorage.setItem(`aski_game_unlocked_${userProfile.uid}`, "true");
      
      setUserProfile(prev => {
        if (prev) {
          const next = { ...prev, isGameUnlocked: true };
          localStorage.setItem("aski_user_profile_session", JSON.stringify(next));
          return next;
        }
        return null;
      });

      // Persist permanently in Firestore if it is a registered user
      if (userProfile?.uid && !userProfile.isGuest && !userProfile.uid.startsWith("guest-") && !userProfile.uid.startsWith("local-") && userProfile.uid !== "admin-user") {
        try {
          const { doc, setDoc } = await import("firebase/firestore");
          const { db } = await import("./firebase");
          const userRef = doc(db, "users", userProfile.uid);
          await setDoc(userRef, { isGameUnlocked: true }, { merge: true });
        } catch (e) {
          console.warn("Could not persist isGameUnlocked in Firestore:", e);
        }
      }
    }
  };

  const handleDeductAski = async (amount: number): Promise<boolean> => {
    if (!userProfile?.uid) return false;
    const currentBalance = userProfile.balanceASKI || 0;
    if (currentBalance < amount) return false;
    try {
      const nextBalance = currentBalance - amount;
      const uid = userProfile.uid;
      const isLocalUser = !!(
        userProfile.isGuest || 
        uid.startsWith("guest-") || 
        uid.startsWith("local-") || 
        uid === "admin-user"
      );
      
      if (isLocalUser) {
        setUserProfile(prev => {
          if (prev) {
            const next = { ...prev, balanceASKI: nextBalance };
            localStorage.setItem("aski_user_profile_session", JSON.stringify(next));
            return next;
          }
          return null;
        });
        
        // Propagate state change to local credentials sync if applicable
        if (uid.startsWith("local-")) {
          try {
            const { updateUserASKIBalance } = await import("./firebase");
            await updateUserASKIBalance(uid, nextBalance);
          } catch (e) {}
        }
        return true;
      }

      // Real DB registered user
      try {
        const { doc, setDoc } = await import("firebase/firestore");
        const { db } = await import("./firebase");
        const userRef = doc(db, "users", uid);
        await setDoc(userRef, { balanceASKI: nextBalance }, { merge: true });
      } catch (firestoreError) {
        console.warn("Deducting ASKI in Firestore failed, performing local deduction fallback:", firestoreError);
      }

      setUserProfile(prev => {
        if (prev) {
          const next = { ...prev, balanceASKI: nextBalance };
          localStorage.setItem("aski_user_profile_session", JSON.stringify(next));
          return next;
        }
        return null;
      });
      return true;
    } catch (e) {
      console.error("Firestore balance deduct failed:", e);
      return false;
    }
  };

  const handleRewardAski = async (amount: number): Promise<boolean> => {
    if (!userProfile?.uid) return false;
    const currentBalance = userProfile.balanceASKI || 0;
    try {
      const nextBalance = currentBalance + amount;
      const uid = userProfile.uid;
      const isLocalUser = !!(
        userProfile.isGuest || 
        uid.startsWith("guest-") || 
        uid.startsWith("local-") || 
        uid === "admin-user"
      );
      
      if (isLocalUser) {
        setUserProfile(prev => {
          if (prev) {
            const next = { ...prev, balanceASKI: nextBalance };
            localStorage.setItem("aski_user_profile_session", JSON.stringify(next));
            return next;
          }
          return null;
        });
        
        if (uid.startsWith("local-")) {
          try {
            const { updateUserASKIBalance } = await import("./firebase");
            await updateUserASKIBalance(uid, nextBalance);
          } catch (e) {}
        }
        return true;
      }

      // Real DB registered user
      try {
        const { doc, setDoc } = await import("firebase/firestore");
        const { db } = await import("./firebase");
        const userRef = doc(db, "users", uid);
        await setDoc(userRef, { balanceASKI: nextBalance }, { merge: true });
      } catch (firestoreError) {
        console.warn("Rewarding ASKI in Firestore failed, performing local fallback:", firestoreError);
      }

      setUserProfile(prev => {
        if (prev) {
          const next = { ...prev, balanceASKI: nextBalance };
          localStorage.setItem("aski_user_profile_session", JSON.stringify(next));
          return next;
        }
        return null;
      });
      return true;
    } catch (e) {
      console.error("Firestore balance reward failed:", e);
      return false;
    }
  };

  const handleSelectProfessionInCabinet = async (type: ProfessionType) => {
    const prof = PROFESSIONS[type];
    
    // Build initial budget representing chosen career path
    const initialBudget = {
      salary: prof.salary,
      dividends: 0,
      realEstateCashFlow: 0,
      businessCashFlow: 0,
      taxes: prof.taxes,
      mortgagePayment: prof.mortgagePayment,
      carLoanPayment: prof.carLoanPayment,
      creditCardPayment: prof.creditCardPayment,
      retailPayment: prof.retailPayment,
      livingExpenses: prof.livingExpenses,
      childCost: prof.childCost,
      numberOfChildren: 0,
    };

    const initialExpenses = prof.taxes + prof.mortgagePayment + prof.carLoanPayment + prof.creditCardPayment + prof.retailPayment + prof.livingExpenses;

    const updatedPlayer: Player = {
      ...playerState,
      profession: type,
      cash: prof.savings,
      budget: initialBudget,
      passiveIncome: 0,
      totalExpenses: initialExpenses,
      financialTarget: initialExpenses,
      position: 0,
      isWinner: false,
    };

    setPlayerState(updatedPlayer);
    triggerNotification(`Обрано кар'єру: ${prof.name}. Початкові накопичення: $${prof.savings}!`, "success");
    
    if (userProfile && !userProfile.isGuest) {
      try {
        const { doc, updateDoc } = await import("firebase/firestore");
        const { db } = await import("./firebase");
        const userRef = doc(db, "users", userProfile.uid);
        await updateDoc(userRef, { lastSelectedProfession: type });
      } catch (e) {
        console.error("Failed to sync career to DB:", e);
      }
    }
  };

  // Standalone /admin Administrative Router block
  if (isAdminRoute) {
    const isUserAdmin = userProfile && userProfile.isAdmin;

    if (!isUserAdmin) {
      return (
        <div className="min-h-screen bg-slate-950 text-slate-300 flex flex-col justify-center items-center p-6 relative select-none">
          {/* Cosmic Blobs overlay */}
          <div className="absolute top-1/4 left-1/4 w-[35rem] h-[35rem] bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-1/4 right-1/4 w-[25rem] h-[25rem] bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />

          <div className="bg-[#020b06]/85 border border-[#1b6b3e]/20 max-w-md w-full p-8 sm:p-10 rounded-3xl shadow-2xl backdrop-blur-xl relative space-y-6">
            <div className="text-center space-y-2">
              <div className="w-14 h-14 bg-emerald-500 text-slate-950 rounded-2xl flex items-center justify-center font-black text-xl mx-auto shadow-xl shadow-emerald-500/10">
                🔐
              </div>
              <h2 className="text-slate-100 font-display font-black text-base uppercase tracking-widest pt-2">Вхід до Терміналу</h2>
              <p className="text-[10px] text-slate-500 font-mono tracking-wide">Вкажіть секретний пароль доступу до панелі лімітів</p>
            </div>

            <form onSubmit={(e) => {
              e.preventDefault();
              if (adminGatewayPassword === "6769") {
                const adminProfile: UserProfile = {
                  uid: "admin-user",
                  displayName: "Адміністратор Терміналу",
                  photoURL: "https://api.dicebear.com/7.x/bottts/svg?seed=admin",
                  isGuest: false,
                  isAdmin: true,
                  balanceASKI: 99999,
                  completedVideos: [],
                  achievements: [],
                  gamesPlayed: 0,
                  createdAt: new Date().toISOString()
                };
                setUserProfile(adminProfile);
                localStorage.setItem("aski_user_profile_session", JSON.stringify(adminProfile));
                triggerNotification("Панель адміністратора активована успішно!", "success");
                setAdminGatewayPassword("");
              } else {
                triggerNotification("Неправильний пароль доступу!", "error");
              }
            }} className="space-y-4">
              <div>
                <input
                  type="password"
                  placeholder="Введіть код доступу..."
                  value={adminGatewayPassword}
                  onChange={(e) => setAdminGatewayPassword(e.target.value)}
                  className="w-full bg-slate-900/60 border border-slate-800 focus:border-emerald-500/40 rounded-xl px-4 py-3.5 text-slate-105 text-slate-100 text-xs text-center focus:outline-none tracking-widest font-bold font-mono h-12"
                  required
                />
              </div>

              <button
                type="submit"
                className="w-full py-3.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black text-xs uppercase tracking-widest rounded-xl transition-all font-mono shadow-md cursor-pointer flex items-center justify-center"
              >
                Підтвердити Доступ
              </button>
            </form>

            <div className="text-center pt-2 border-t border-slate-900">
              <button
                onClick={() => {
                  window.history.pushState({}, "", "/");
                  setIsAdminRoute(false);
                }}
                className="text-[10px] text-slate-500 hover:text-slate-350 uppercase tracking-wider font-mono font-bold transition-colors"
              >
                ← Повернутися на Головну
              </button>
            </div>
          </div>

          <div className="absolute bottom-6 text-[9px] text-slate-600 font-mono uppercase tracking-widest text-center">
            ASKI SECURE SESSION CONTROL • ACCESS RESTRICTED TO PIN
          </div>

          {/* Toast */}
          {notification && (
            <div className={`fixed bottom-6 right-6 z-50 px-5 py-4 rounded-xl shadow-2xl border flex items-center gap-3 bg-slate-900 ${
              notification.type === "success" ? "border-emerald-500/30 text-emerald-400" : "border-rose-500/30 text-rose-455 text-rose-450"
            }`}>
              <div className="text-xs font-semibold">{notification.message}</div>
            </div>
          )}
        </div>
      );
    }

    // Authenticated Standalone Panel Page
    return (
      <div className="min-h-screen bg-slate-950 text-slate-300 p-4 sm:p-8 font-sans relative flex flex-col justify-between selection:bg-emerald-500/30">
        <div className="absolute top-0 right-1/4 w-[35rem] h-[35rem] bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
        
        <div className="max-w-7xl mx-auto w-full space-y-6 z-10 flex-grow">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-900 pb-5 gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center font-black text-slate-950 text-lg shadow-lg">
                🔐
              </div>
              <div>
                <h1 className="text-white font-display font-black text-base tracking-wide uppercase">Панель Адміністратора ASKI</h1>
                <p className="text-[10px] text-slate-500 font-mono tracking-wider uppercase">Окремий адміністративний кабінет управління балансами та інструментами</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <button
                onClick={() => {
                  window.history.pushState({}, "", "/");
                  setIsAdminRoute(false);
                }}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-850 border border-slate-800 text-slate-300 rounded-xl text-xs font-mono font-bold transition-transform active:scale-95 cursor-pointer uppercase"
              >
                ← До гри
              </button>
              <button
                onClick={() => {
                  setUserProfile(null);
                  localStorage.removeItem("aski_user_profile_session");
                  window.history.pushState({}, "", "/");
                  setIsAdminRoute(false);
                  triggerNotification("Ви вийшли з сесії адміністратора", "info");
                }}
                className="px-4 py-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-450 border border-rose-500/25 rounded-xl text-xs font-mono font-bold transition-transform active:scale-95 cursor-pointer uppercase"
              >
                Вийти
              </button>
            </div>
          </div>

          <div className="bg-slate-900/40 p-6 sm:p-8 border border-slate-900 rounded-3xl shadow-2xl backdrop-blur-md">
            <AdminConsole 
              adminProfile={userProfile}
              onNotify={triggerNotification}
              onSelfBalanceUpdated={(newAski) => {
                setUserProfile(prev => {
                  if (prev) {
                    const next = { ...prev, balanceASKI: newAski };
                    localStorage.setItem("aski_user_profile_session", JSON.stringify(next));
                    return next;
                  }
                  return null;
                });
              }}
            />
          </div>
        </div>

        <footer className="text-center text-[10px] text-slate-650 font-mono mt-10 border-t border-slate-900 pt-5 z-10 uppercase tracking-wider">
          УПРАВЛІНСЬКИЙ ТЕРМІНАЛ CODES • СТАТУСИ МОДЕРАТОРА СИНХРОНІЗОВАНО З FIRESTORE
        </footer>

        {/* Toast */}
        {notification && (
          <div className={`fixed bottom-6 right-6 z-50 px-5 py-4 rounded-xl shadow-2xl border flex items-center gap-3 bg-slate-900 ${
            notification.type === "success" ? "border-emerald-500/30 text-emerald-400" : "border-rose-500/30 text-rose-455"
          }`}>
            <div className="text-xs font-semibold">{notification.message}</div>
          </div>
        )}
      </div>
    );
  }

  // IF NOT AUTHENTICATED: Display unified fullscreen landing & registration portal
  if (!userProfile) {
    return (
      <div className="min-h-screen bg-slate-950 font-sans text-slate-300 flex flex-col relative antialiased selection:bg-emerald-500/35 selection:text-white">
        <HomePage 
          userProfile={null}
          currentLocalPlayer={playerState}
          onProfileUpdated={handleProfileUpdated}
          onPlayerStateChanged={(p) => setPlayerState(p)}
          onNotify={triggerNotification}
          setActiveTab={() => {}}
          isGameUnlocked={isGameUnlocked}
          onUnlockGame={handleUnlockGame}
        />
        
        {/* Floating notifications */}
        {notification && (
          <div className={`fixed bottom-6 right-6 z-50 px-5 py-4 rounded-xl shadow-2xl border flex items-center gap-3 bg-slate-900 ${
            notification.type === "success" ? "border-emerald-500/30 text-emerald-400" : "border-rose-500/30 text-rose-450"
          }`}>
            <div className="text-xs font-semibold">{notification.message}</div>
          </div>
        )}
      </div>
    );
  }

  // AUTHENTICATED APP STATE
  return (
    <div id="app-root-frame" className="min-h-screen bg-[#0e0f11] font-sans text-slate-300 flex flex-col relative antialiased selection:bg-emerald-500/35 selection:text-white overflow-x-hidden">
      {/* Dinosaur Background Wallpaper */}
      <DinosaurWallpaper />

      {/* Content wrapper above wallpaper */}
      <div className="relative z-10 flex flex-col min-h-screen">

        {/* 1. Header Toolbar details */}
        <header className="border-b border-slate-900 bg-slate-950/40 backdrop-blur-md sticky top-0 z-40">
          <div className="max-w-7xl mx-auto px-2 sm:px-6 lg:px-8 h-16 sm:h-18 flex items-center justify-between">
            
            <div className="flex items-center gap-1.5 sm:gap-3">
              <DinosaurLogo className="w-8 h-8 sm:w-11 sm:h-11 drop-shadow-[0_4px_12px_rgba(255,126,33,0.35)] shrink-0" />
              <div>
              <div className="flex items-center gap-1 sm:gap-1.5">
                <span className="text-white font-display font-black text-sm sm:text-base md:text-lg uppercase tracking-wide">
                  Ascendo
                </span>
                <span className="text-emerald-400 font-display font-black text-sm sm:text-base md:text-lg uppercase tracking-wide hidden xs:inline">
                  Space
                </span>
                <span className="text-[9px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-1.5 py-0.5 rounded-full font-bold hidden sm:inline-block">
                  v2.2
                </span>
              </div>
              <p className="text-[10px] text-slate-500 font-mono tracking-wider hidden sm:block">
                ФІНАНСОВА ГРА & СКАРБНИЦЯ ПАСИВНОГО ДОХОДУ
              </p>
            </div>
          </div>

          {/* User balance & toggler button */}
          <div className="flex items-center gap-2 sm:gap-4 text-xs text-slate-400">
            
            <div className="hidden md:flex items-center gap-2 bg-slate-900/60 border border-slate-850 px-3 py-1.5 rounded-xl">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <p className="font-mono">
                Кар'єра: <span className="font-bold text-slate-200">{PROFESSIONS[playerState.profession]?.name}</span>
              </p>
            </div>

            <div className="hidden lg:flex items-center gap-2.5">
              <Clock className="w-4 h-4 text-slate-500" />
              <span className="font-mono font-bold text-slate-300">{currentTimeStr} UTC</span>
            </div>

            <div className="flex items-center gap-1.5 bg-yellow-500/10 border border-yellow-500/30 px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg sm:rounded-xl text-yellow-500 font-mono font-bold text-[11px] sm:text-xs">
              <Coins className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-yellow-550 sm:text-yellow-500 shrink-0" />
              <span>{userProfile.balanceASKI}<span className="hidden sm:inline"> ASKI</span></span>
            </div>

            {/* SCREEN NAVIGATION SWITCHER */}
            <div className="flex bg-slate-900 border border-slate-800 p-0.5 rounded-lg sm:rounded-xl shadow-lg overflow-x-auto max-w-full">
              <button
                onClick={() => {
                  setActiveScreen("cabinet");
                  setIsCabinetOpen(false);
                }}
                className={`px-2 sm:px-3 py-1 sm:py-1.5 text-[10px] font-black uppercase tracking-wider rounded-md sm:rounded-lg transition-all cursor-pointer flex items-center gap-1 sm:gap-1.5 shrink-0 ${
                  activeScreen === "cabinet"
                    ? "bg-emerald-500 text-slate-950 font-black shadow-md"
                    : "text-slate-400 hover:text-slate-200"
                }`}
                title="Кабінет"
              >
                <User className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Кабінет</span>
              </button>

              <button
                onClick={() => {
                  setActiveScreen("calculator");
                  setIsCabinetOpen(false);
                }}
                className={`px-2 sm:px-3 py-1 sm:py-1.5 text-[10px] font-black uppercase tracking-wider rounded-md sm:rounded-lg transition-all cursor-pointer flex items-center gap-1 sm:gap-1.5 shrink-0 ${
                  activeScreen === "calculator"
                    ? "bg-emerald-500 text-slate-950 font-black shadow-md"
                    : "text-slate-400 hover:text-slate-200"
                }`}
                title="Калькулятор"
              >
                <Calculator className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Калькулятор</span>
              </button>
              
              <button
                onClick={() => {
                  setActiveScreen("game");
                  setIsCabinetOpen(false);
                }}
                className={`px-2 sm:px-3 py-1 sm:py-1.5 text-[10px] font-black uppercase tracking-wider rounded-md sm:rounded-lg transition-all cursor-pointer flex items-center gap-1 sm:gap-1.5 shrink-0 ${
                  activeScreen === "game"
                    ? "bg-emerald-500 text-slate-950 font-black shadow-md"
                    : "text-slate-400 hover:text-slate-200"
                }`}
                title="Грати"
              >
                <Map className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Грати</span>
              </button>

              <button
                onClick={() => {
                  setActiveScreen("b2b");
                  setIsCabinetOpen(false);
                }}
                className={`px-2 sm:px-3 py-1 sm:py-1.5 text-[10px] font-black uppercase tracking-wider rounded-md sm:rounded-lg transition-all cursor-pointer flex items-center gap-1 sm:gap-1.5 shrink-0 ${
                  activeScreen === "b2b"
                    ? "bg-emerald-500 text-slate-950 font-black shadow-md"
                    : "text-slate-400 hover:text-slate-200"
                }`}
                title="HR & Бізнес"
              >
                <Building2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">HR & Бізнес</span>
              </button>
            </div>

          </div>

        </div>
      </header>

      {/* 2. Main content canvas area */}
      <main id="main-content-canvas" className="flex-grow max-w-[1550px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        {/* Banner for winner exits */}
        {playerState.isWinner && (
          <div className="bg-gradient-to-r from-emerald-500 to-teal-500 p-6 rounded-2xl flex items-center justify-between shadow-2xl text-slate-950 border border-emerald-400 animate-bounce">
            <div>
              <h2 className="text-2xl font-display font-black tracking-wide uppercase">СВОБОДА! ВИ ВИГРАЛИ ГРУ! 🏆</h2>
              <p className="text-xs font-medium max-w-lg mt-1">
                Ваші пасивні доходи успішно перекрили всі щомісячні споживчі витрати та кредити. Ви вирвалися з фінансових щурячих перегонів і вийшли на великі вільні простори Fast Track!
              </p>
            </div>
            <button
              onClick={() => setPlayerState(prev => ({ ...prev, isWinner: false }))}
              className="px-4 py-2 bg-slate-950 hover:bg-slate-900 text-white font-bold text-xs rounded-xl cursor-pointer"
            >
              Продовжити гру
            </button>
          </div>
        )}

        {activeScreen === "cabinet" ? (
          /* GLORIOUS COHESIVE FULL SCREEN CABINET VIEW */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-fade-in">
            
            {/* LEFT SIDE: Personal Dashboard Card & Launcher */}
            <div className="lg:col-span-4 space-y-6">
              
              {/* Profile card */}
              <div className="bg-slate-900 border border-slate-850 rounded-3xl p-6 shadow-2xl relative overflow-hidden">
                <div className="absolute right-0 top-0 -mr-16 -mt-16 w-36 h-36 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />
                
                <div className="flex flex-col items-center text-center space-y-4">
                  <img 
                    src={userProfile.photoURL} 
                    alt={userProfile.displayName} 
                    className="w-24 h-24 rounded-full border-4 border-emerald-500 bg-slate-950 shadow-xl" 
                    referrerPolicy="no-referrer"
                  />
                  
                  <div>
                    <h3 className="text-xl font-bold font-display text-white">{userProfile.displayName}</h3>
                    <div className="flex items-center justify-center gap-1.5 mt-1.5">
                      {userProfile.isAdmin ? (
                        <span className="text-[9px] font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30 px-2 py-0.5 rounded-full uppercase tracking-wider">Адміністратор</span>
                      ) : userProfile.isGuest ? (
                        <span className="text-[9px] font-bold bg-slate-800 text-slate-400 border border-slate-700 px-2 py-0.5 rounded-full uppercase tracking-wider">Гість</span>
                      ) : (
                        <span className="text-[9px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded-full uppercase tracking-wider">Геймер-Інвестор</span>
                      )}
                    </div>
                  </div>

                  <div className="w-full border-t border-slate-800 pt-4 space-y-3">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-400">Мій баланс:</span>
                      <span className="text-yellow-500 font-mono font-black flex items-center gap-1.5">
                        <Coins className="w-4 h-4" /> {userProfile.balanceASKI} ASKI
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-400">Початкова кар'єра:</span>
                      <span className="text-emerald-400 font-bold">{PROFESSIONS[playerState.profession]?.name}</span>
                    </div>
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-400">Стартовий капітал:</span>
                      <span className="text-slate-200 font-mono">${PROFESSIONS[playerState.profession]?.savings}</span>
                    </div>
                  </div>

                  <button 
                    onClick={handleLogout}
                    className="w-full mt-2 py-2.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 text-xs font-bold uppercase tracking-wider rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2"
                  >
                    <LogOut className="w-4 h-4" /> Вийти з акаунту
                  </button>
                </div>
              </div>

              {/* CENTERPIECE GAME LAUNCHER */}
              <div className="bg-gradient-to-br from-emerald-950/40 to-teal-950/40 border border-emerald-500/30 rounded-3xl p-6 shadow-2xl relative overflow-hidden">
                <div className="absolute right-0 bottom-0 -mb-12 -mr-12 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />
                
                <div className="space-y-4 relative z-10">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                    <Play className="w-6 h-6 animate-pulse" />
                  </div>
                  
                  <div>
                    <h4 className="text-base font-black font-display text-white uppercase tracking-wide">🎮 НАСТІЛЬНЕ ПОЛЕ</h4>
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                      Бажаєте запустити фінансовий симулятор, перейти до налаштування лобі або грати соло з ботами?
                    </p>
                  </div>

                  <button
                    onClick={() => {
                      setActiveScreen("game");
                      triggerNotification("Перехід до запуску гри...", "info");
                    }}
                    className="w-full py-3.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black text-xs uppercase tracking-widest rounded-xl transition-all font-mono shadow-lg shadow-emerald-500/10 flex items-center justify-center gap-2 cursor-pointer"
                  >
                    🚀 ЗАПУСТИТИ ГРУ
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

            </div>

            {/* RIGHT SIDE: Sub-Tabs workspace */}
            <div className="lg:col-span-8 bg-slate-900 border border-slate-850 rounded-3xl p-6 shadow-2xl flex flex-col space-y-6">
              
              <div className="flex border-b border-slate-800 pb-4 overflow-x-auto gap-2 text-xs no-scrollbar">
                <button 
                  onClick={() => setCabinetTab("budget")}
                  className={`px-4 py-2.5 rounded-xl font-black shrink-0 transition-all cursor-pointer uppercase text-[10px] tracking-wide flex items-center gap-1.5 border ${
                    cabinetTab === "budget" 
                      ? "bg-emerald-500 text-slate-950 border-emerald-400 shadow-md" 
                      : "text-slate-400 hover:text-slate-200 border-transparent hover:bg-slate-800/50"
                  }`}
                >
                  📊 Мій Бюджет
                </button>
                <button 
                  onClick={() => setCabinetTab("career")}
                  className={`px-4 py-2.5 rounded-xl font-black shrink-0 transition-all cursor-pointer uppercase text-[10px] tracking-wide flex items-center gap-1.5 border ${
                    cabinetTab === "career" 
                      ? "bg-emerald-500 text-slate-950 border-emerald-400 shadow-md" 
                      : "text-slate-400 hover:text-slate-200 border-transparent hover:bg-slate-800/50"
                  }`}
                >
                  💼 Вибір Кар'єри
                </button>
                <button 
                  onClick={() => setCabinetTab("academy")}
                  className={`px-4 py-2.5 rounded-xl font-black shrink-0 transition-all cursor-pointer uppercase text-[10px] tracking-wide flex items-center gap-1.5 border ${
                    cabinetTab === "academy" 
                      ? "bg-emerald-500 text-slate-950 border-emerald-400 shadow-md" 
                      : "text-slate-400 hover:text-slate-200 border-transparent hover:bg-slate-800/50"
                  }`}
                >
                  🎓 Академія
                </button>
                <button 
                  onClick={() => setCabinetTab("calc")}
                  className={`px-4 py-2.5 rounded-xl font-black shrink-0 transition-all cursor-pointer uppercase text-[10px] tracking-wide flex items-center gap-1.5 border ${
                    cabinetTab === "calc" 
                      ? "bg-emerald-500 text-slate-950 border-emerald-400 shadow-md" 
                      : "text-slate-400 hover:text-slate-200 border-transparent hover:bg-slate-800/50"
                  }`}
                >
                  🧮 Калькулятор
                </button>
                <button 
                  onClick={() => setCabinetTab("achievements")}
                  className={`px-4 py-2.5 rounded-xl font-black shrink-0 transition-all cursor-pointer uppercase text-[10px] tracking-wide flex items-center gap-1.5 border ${
                    cabinetTab === "achievements" 
                      ? "bg-emerald-500 text-slate-950 border-emerald-400 shadow-md" 
                      : "text-slate-400 hover:text-slate-200 border-transparent hover:bg-slate-800/50"
                  }`}
                >
                  🏆 Очівки
                </button>
              </div>

              {/* Sub tab content pane */}
              <div className="flex-grow">
                {cabinetTab === "budget" && (
                  <div className="animate-fade-in space-y-4">
                    <div className="flex items-center gap-2 mb-2">
                      <FileText className="text-emerald-400 w-5 h-5 animate-pulse" />
                      <h3 className="font-extrabold text-white text-base tracking-wide uppercase">Детальний Бюджетний Лист</h3>
                    </div>
                    <BudgetSheet player={playerState} />
                  </div>
                )}
                {cabinetTab === "career" && (
                  <div className="space-y-4 animate-fade-in">
                    <div className="flex items-center gap-2">
                      <Briefcase className="text-emerald-400 w-5 h-5" />
                      <h3 className="font-extrabold text-white text-base tracking-wide uppercase">Оберіть Стартову Кар'єру</h3>
                    </div>
                    <p className="text-slate-400 text-xs leading-relaxed">
                      Кар'єрні показники визначають ваш заробіток, початкові інвестиції ASKI, обов'язки за кредитами (іпотека, рахунки) та утримання дітей. Чим вища зарплата, тим вищі ваші стартові пасиви!
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
                      {Object.values(PROFESSIONS).map((prof) => {
                        const isCurrent = playerState.profession === prof.id;
                        const netIncome = prof.salary - (prof.taxes + prof.mortgagePayment + prof.carLoanPayment + prof.creditCardPayment + prof.retailPayment + prof.livingExpenses);

                        return (
                          <div
                            key={prof.id}
                            onClick={() => handleSelectProfessionInCabinet(prof.id)}
                            className={`p-3.5 rounded-2xl border transition-all duration-155 cursor-pointer flex flex-col justify-between ${
                              isCurrent
                                ? "bg-emerald-950/20 border-emerald-500/55 ring-1 ring-emerald-500/20"
                                : "bg-slate-950/65 border-slate-800 hover:border-slate-700 hover:bg-slate-900/50"
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <p className="font-bold text-xs text-slate-100 uppercase tracking-wide">{prof.name}</p>
                              {isCurrent && (
                                <span className="text-[8px] tracking-widest font-bold text-emerald-400 bg-emerald-500/20 px-2 py-0.5 rounded-full uppercase">
                                  Обрано
                                </span>
                              )}
                            </div>

                            <div className="grid grid-cols-3 gap-2 mt-2.5 text-center leading-tight">
                              <div className="bg-slate-900/40 p-1.5 rounded-lg border border-slate-805/10">
                                <span className="text-[8px] text-slate-500 uppercase font-semibold">Дохід</span>
                                <p className="text-[10px] font-mono font-bold text-emerald-400">+${prof.salary}</p>
                              </div>
                              <div className="bg-slate-900/40 p-1.5 rounded-lg border border-slate-805/10">
                                <span className="text-[8px] text-slate-500 uppercase font-semibold">Ощад</span>
                                <p className="text-[10px] font-mono font-bold text-blue-400">${prof.savings}</p>
                              </div>
                              <div className="bg-slate-900/40 p-1.5 rounded-lg border border-slate-805/10">
                                <span className="text-[8px] text-slate-500 uppercase font-semibold">Потік</span>
                                <p className="text-[10px] font-mono font-bold text-amber-400">${netIncome}</p>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
                {cabinetTab === "calc" && (
                  <div className="animate-fade-in">
                    <CompoundCalculator 
                      userProfile={userProfile}
                      onProfileUpdated={(updates) => handleProfileUpdated(updates as UserProfile)}
                      onNotify={triggerNotification}
                    />
                  </div>
                )}
                {cabinetTab === "academy" && (
                  <div className="animate-fade-in">
                    {!isGameUnlocked ? (
                      <div className="flex flex-col items-center justify-center p-8 text-center bg-slate-950/40 rounded-3xl border border-dashed border-slate-800 space-y-6 max-w-xl mx-auto py-12">
                        <div className="w-16 h-16 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-450 shadow-lg shadow-rose-500/5 animate-pulse">
                          <Lock className="w-8 h-8" />
                        </div>
                        <div className="space-y-2">
                          <h3 className="text-white font-display font-black text-lg tracking-wide uppercase">
                            🎓 АКАДЕМІЯ ЗАБЛОКОВАНА
                          </h3>
                          <p className="text-xs text-slate-400 leading-relaxed">
                            Доступ до навчальних відеоуроків та нагородження токенами ASKI відкривається лише після першої покупки або активації ліцензії на гру.
                          </p>
                        </div>
                        <div className="p-4 bg-emerald-500/5 rounded-2xl border border-emerald-500/10 text-emerald-400 text-xs flex items-center gap-2 max-w-md">
                          <Sparkles className="w-4 h-4 shrink-0" />
                          <p className="text-left">
                            Придбайте повний доступ на вкладці <strong>«Грати»</strong> за 300 ASKI монет або введіть інвесторський промокод, щоб розблокувати навчальний курс коуча!
                          </p>
                        </div>
                        <button
                          onClick={() => {
                            setActiveScreen("game");
                            triggerNotification("Перехід до придбання ліцензії...", "info");
                          }}
                          className="px-6 py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs uppercase tracking-widest rounded-xl transition-all shadow-md flex items-center gap-2 cursor-pointer font-mono"
                        >
                          🎟️ Відкрити розділ «Грати»
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <TrainingMode 
                        userProfile={userProfile}
                        onProfileUpdated={(updates) => handleProfileUpdated(updates as UserProfile)}
                        onNotify={triggerNotification}
                      />
                    )}
                  </div>
                )}
                {cabinetTab === "achievements" && (
                  <div className="animate-fade-in">
                    <AchievementsGrid userProfile={userProfile} />
                  </div>
                )}
              </div>

            </div>

          </div>
        ) : activeScreen === "calculator" ? (
          <FinanceCalculatorTool 
            userProfile={userProfile} 
            onNotify={triggerNotification} 
          />
        ) : activeScreen === "b2b" ? (
          <B2BPortal 
            userProfile={userProfile} 
            onNotify={triggerNotification} 
            onAddAski={handleRewardAski} 
          />
        ) : (
          /* GAME SCREEN: LOBBY GATE / ACTIVE BOARD */
          <div className="space-y-8 animate-fade-in">
            {!isGameUnlocked ? (
              <GameGate 
                userProfile={userProfile}
                onUnlock={handleUnlockGame}
                onNotify={triggerNotification}
                setActiveTab={(tab) => {
                  if (tab === "academy") {
                    setCabinetTab("academy");
                    setActiveScreen("cabinet");
                  } else if (tab === "calc") {
                    setCabinetTab("calc");
                    setActiveScreen("cabinet");
                  }
                }}
                onDeductAski={handleDeductAski}
              />
            ) : (
              <>
                <GameBoard 
                  userProfile={userProfile}
                  currentLocalPlayer={playerState}
                  onPlayerStateChanged={(p) => setPlayerState(p)}
                  onNotify={triggerNotification}
                />
                <AchievementsGrid userProfile={userProfile} />
              </>
            )}
          </div>
        )}

      </main>

      {/* Floating Action Notifications Snackbar Toast */}
      {notification && (
        <div 
          id="global-toast" 
          className={`fixed bottom-6 right-6 z-50 px-5 py-4 rounded-xl shadow-2xl border flex items-center gap-3 transition-all duration-300 transform translate-y-0 scale-100 ${
            notification.type === "success" 
              ? "bg-slate-900 border-emerald-500/30 text-emerald-400" 
              : notification.type === "error"
              ? "bg-slate-900 border-rose-500/30 text-rose-450"
              : "bg-slate-900 border-indigo-500/30 text-indigo-400"
          }`}
        >
          {notification.type === "success" ? <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" /> : <XCircle className="w-5 h-5 text-rose-500 shrink-0" />}
          <div className="text-xs font-semibold">
            {notification.message}
          </div>
        </div>
      )}

      {/* Persistent Gold AI Assistant Button and Dialog Popup */}
      <GlobalAIAssistant 
        userProfile={userProfile} 
        onNotify={triggerNotification} 
      />

      </div>
    </div>
  );
}
