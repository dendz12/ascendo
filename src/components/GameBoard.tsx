import React, { useState, useEffect } from "react";
import { Player, Budget, GameCard, ProfessionType, UserProfile } from "../types";
import { PROFESSIONS, SMALL_DEAL_CARDS, BIG_DEAL_CARDS, EXPENSE_CARDS, MARKET_CARDS, INNER_BOARD_CELLS, OUTER_BOARD_CELLS, MODERATOR_QUOTES } from "../data";
import { updateGameState, createMultiplayerGame, joinMultiplayerGame, db, unlockAchievementDb, incrementGamesPlayedDb, sendChatMessage } from "../firebase";
import { doc, onSnapshot } from "firebase/firestore";
import { 
  Dice5, 
  HelpCircle, 
  Coins, 
  ArrowRight, 
  TrendingUp, 
  AlertTriangle, 
  UserPlus, 
  ShieldAlert, 
  Sparkles, 
  Circle, 
  Smartphone, 
  FileSpreadsheet,
  PlusCircle,
  Play,
  RotateCcw,
  PlusSquare,
  BookmarkPlus,
  Compass,
  ArrowUpRight,
  Sparkle,
  MessageSquare,
  Plus
} from "lucide-react";
import { useWebRTCVoice } from "../hooks/useWebRTCVoice";
import { audioQueue } from "../lib/audioQueue";

interface GameBoardProps {
  userProfile: UserProfile | null;
  currentLocalPlayer: Player;
  onPlayerStateChanged: (player: Player) => void;
  onNotify: (message: string, type: "success" | "error" | "info") => void;
}

const ROBOT_NAMES = ["Олена (Вчитель)", "Михайло (Водій)", "Андрій (Інженер)"];
const ROBOT_PROFESSIONS = [ProfessionType.TEACHER, ProfessionType.DRIVER, ProfessionType.ENGINEER];

// Coordinates lookup table matching the physical dimensions 800 x 1150
export function getOuterCellLayout(idx: number) {
  const boardW = 800;
  const boardH = 1150;
  const cardW = 114;
  const cardH = 72;
  const gap = 6;
  const margin = 12;

  if (idx >= 0 && idx <= 6) {
    // Left edge (cells 0 to 6): moving UP from bottom-left to top-left
    const startY = boardH - cardH - margin;
    const endY = margin;
    const y = startY - idx * ((startY - endY) / 6);
    return { x: margin, y, w: cardW, h: cardH };
  } else if (idx >= 7 && idx <= 11) {
    // Top row (cells 7 to 11): moving RIGHT from top-left to top-right
    const startX = margin + cardW + gap;
    const endX = boardW - cardW - gap - margin;
    const x = startX + (idx - 7) * ((endX - startX) / 4);
    return { x, y: margin, w: cardW, h: cardH };
  } else if (idx >= 12 && idx <= 18) {
    // Right edge (cells 12 to 18): moving DOWN from top-right to bottom-right
    const startY = margin;
    const endY = boardH - cardH - margin;
    const y = startY + (idx - 12) * ((endY - startY) / 6);
    return { x: boardW - cardW - margin, y, w: cardW, h: cardH };
  } else {
    // Bottom row (cells 19 to 23): moving LEFT from bottom-right to bottom-left
    const startX = boardW - cardW - margin - gap;
    const endX = margin + cardW + gap;
    const x = startX - (idx - 19) * ((startX - endX) / 4);
    return { x, y: boardH - cardH - margin, w: cardW, h: cardH };
  }
}

export function getInnerCellCoordinates(idx: number) {
  const cx = 400;
  const cy = 410;
  const r = 166;
  // Cell 0 represents PAYDAY, situated around bottom-left, lets start from PI * 0.75 and rotate clockwise
  const startAngle = Math.PI * 0.75;
  const angle = startAngle + idx * ((2 * Math.PI) / 24);
  return {
    x: cx + r * Math.cos(angle),
    y: cy + r * Math.sin(angle)
  };
}

export default function GameBoard({ userProfile, currentLocalPlayer, onPlayerStateChanged, onNotify }: GameBoardProps) {
  // Lobby settings
  const [roomInput, setRoomInput] = useState<string>("");
  const [activeRoomId, setActiveRoomId] = useState<string | null>(null);
  const [gameSessionState, setGameSessionState] = useState<any | null>(null);

  // Play settings
  const [isLobbySyncing, setIsLobbySyncing] = useState<boolean>(false);
  const [gameMode, setGameMode] = useState<"solo" | "multi">("solo");
  const [isRolling, setIsRolling] = useState<boolean>(false);

  // Local list of players in the game (merged with AI or firebase)
  const [localPlayers, setLocalPlayers] = useState<Player[]>([currentLocalPlayer]);
  const [activeTurnIdx, setActiveTurnIdx] = useState<number>(0);
  const [lastDiceValue, setLastDiceValue] = useState<number>(1);
  const [activeCard, setActiveCard] = useState<GameCard | null>(null);
  const [isBoardHorizontal, setIsBoardHorizontal] = useState<boolean>(() => {
    return localStorage.getItem("board_orientation") === "horizontal";
  });
  const [boardScale, setBoardScale] = useState<number>(() => {
    if (typeof window !== "undefined") {
      if (window.innerWidth < 640) return 0.42; // Mobile phones default scale
      if (window.innerWidth < 1024) return 0.65; // Tablets/iPad port default scale
      if (window.innerWidth >= 1405) return 1.15; // Extra large PC default scale
    }
    return 1.0;
  });
  const [generalConfig, setGeneralConfig] = useState<any>(null);

  useEffect(() => {
    const fetchConfig = async () => {
      try {
        const { getGeneralConfig } = await import("../firebase");
        const cfg = await getGeneralConfig();
        setGeneralConfig(cfg);
      } catch (err) {
        console.error("Failed loading general config in GameBoard:", err);
      }
    };
    fetchConfig();
  }, []);
  const playVoiceEvent = (eventKey: string) => {
    try {
      const cfg = generalConfig || JSON.parse(localStorage.getItem("aski_general_config") || "{}");
      const userSelectedVoiceId = localStorage.getItem("aski_active_voice_pack_id") || cfg?.activeVoicePackId || "voice-anzhelika";
      
      const packs = cfg?.voicePacks || [];
      const activePack = packs.find((p: any) => p.id === userSelectedVoiceId);
      
      let url = "";
      if (activePack && activePack.voiceUrls && activePack.voiceUrls[eventKey]) {
        url = activePack.voiceUrls[eventKey];
      } else if (cfg?.voiceUrls && cfg?.voiceUrls[eventKey]) {
        url = cfg.voiceUrls[eventKey];
      }
      if (url) {
        audioQueue.enqueueAudio(url, 0.8);
      }
    } catch (err) {
      console.error(`Error playing voice event: ${eventKey}`, err);
    }
  };

  // Log files
  const [gameLogs, setGameLogs] = useState<string[]>([
    "Ласкаво просимо в 'Cash Management'! Зареєструйтесь, оберіть професію в Кабінеті та кидайте кубик, щоб заробляти аскі і вирватися в Світ Свободи!"
  ]);

  const [moderatorText, setModeratorText] = useState<string>(
    "Привіт, майбутні акули бізнесу та капітани індустрії! Вітаємо у грі \"Cash Management\"."
  );
  const [isSynthesizing, setIsSynthesizing] = useState<boolean>(false);
  const [isModeratorMuted, setIsModeratorMuted] = useState<boolean>(true); // Removed curator-mentor from the game layout, keep it muted/disabled by default in game

  const speakModerator = (textToSpeak: string, eventKey?: string) => {
    if (isModeratorMuted) return;
    
    try {
      const cfg = generalConfig || JSON.parse(localStorage.getItem("aski_general_config") || "{}");
      const userSelectedVoiceId = localStorage.getItem("aski_active_voice_pack_id") || cfg?.activeVoicePackId || "voice-anzhelika";
      const packs = cfg?.voicePacks || [];
      const activePack = packs.find((p: any) => p.id === userSelectedVoiceId);
      
      let voiceUrl = "";
      if (eventKey && activePack?.voiceUrls?.[eventKey]) {
        voiceUrl = activePack.voiceUrls[eventKey];
      } else if (eventKey && cfg?.voiceUrls?.[eventKey]) {
        voiceUrl = cfg.voiceUrls[eventKey];
      }
      
      if (voiceUrl) {
        audioQueue.enqueueAudio(voiceUrl, 0.9);
        return;
      }
    } catch (err) {
      console.error("Error checking custom voice file:", err);
    }

    // Play sequentially using the audio Speech synthesis queue
    audioQueue.enqueueSpeech(textToSpeak);
  };

  // Chat messaging and Voice states
  const [chatMessages, setChatMessages] = useState<any[]>([]);
  const [chatInput, setChatInput] = useState<string>("");

  const {
    isVoiceConnected,
    isMuted,
    voiceVolume,
    voicePeers,
    joinVoice,
    leaveVoice,
    toggleMute
  } = useWebRTCVoice(activeRoomId, userProfile, onNotify);

  const handleSendChat = async () => {
    if (!chatInput.trim()) return;
    const name = userProfile?.displayName || "Гість";
    const msgText = chatInput.trim();
    setChatInput("");

    if (gameMode === "multi" && activeRoomId) {
      await sendChatMessage(activeRoomId, name, msgText);
    } else {
      const newMsg = {
        id: "msg-" + Math.floor(Math.random() * 1000000),
        sender: name,
        text: msgText,
        time: new Date().toLocaleTimeString("uk-UA", { hour: "2-digit", minute: "2-digit" })
      };
      setChatMessages(prev => [...prev, newMsg]);
    }
  };

  const handleToggleVoice = async () => {
    if (isVoiceConnected) {
      await leaveVoice();
    } else {
      await joinVoice();
    }
  };

  // Handle Firebase Lobby Sync
  useEffect(() => {
    if (!activeRoomId) return;

    const gameDocRef = doc(db, "games", activeRoomId);
    
    // Subscribe to gameplay state changes
    const unsubscribe = onSnapshot(gameDocRef, (snap) => {
      if (snap.exists()) {
        const data = snap.data();
        setGameSessionState(data);
        setLocalPlayers(data.players || []);
        setActiveTurnIdx(data.turnIndex || 0);
        setLastDiceValue(data.dieResult || 1);
        setGameLogs(data.gameLog || []);
        setChatMessages(data.messages || []);
        setActiveCard(data.activeCard || null);
      }
    });

    return () => unsubscribe();
  }, [activeRoomId]);

  const handleModeratorAction = async (actionType: "kick" | "grant_cash" | "skip_turn", targetPlayerUid?: string) => {
    const isMod = userProfile && (userProfile.isModerator || userProfile.isAdmin);
    if (!isMod) {
      onNotify("Вам потрібен статус модератора для проведення цієї дії!", "error");
      return;
    }

    let nextPlayers = [...localPlayers];
    let nextLogs = [...gameLogs];
    let nextTurnIdx = activeTurnIdx;

    if (actionType === "kick") {
      if (!targetPlayerUid) return;
      const targetPlayer = nextPlayers.find(p => p.uid === targetPlayerUid);
      if (!targetPlayer) return;
      
      nextPlayers = nextPlayers.filter(p => p.uid !== targetPlayerUid);
      nextLogs = [`[🛡️ МОДЕРАЦІЯ] Гравця ${targetPlayer.name} видалено модератором із гри.`, ...nextLogs].slice(0, 40);
      
      if (nextTurnIdx >= nextPlayers.length) {
        nextTurnIdx = 0;
      }
      onNotify(`Гравця ${targetPlayer.name} успішно кікнуто з гри!`, "success");

    } else if (actionType === "grant_cash") {
      if (!targetPlayerUid) return;
      nextPlayers = nextPlayers.map(p => {
        if (p.uid === targetPlayerUid) {
          const grantedSum = 1000;
          nextLogs = [`[🛡️ МОДЕРАЦІЯ] Модератор видав гравцю ${p.name} посібник на +$${grantedSum}.`, ...nextLogs].slice(0, 40);
          return { ...p, cash: (p.cash || 0) + grantedSum };
        }
        return p;
      });
      onNotify("Гравцю видано додаткові $1000 валюти!", "success");

    } else if (actionType === "skip_turn") {
      const currentPlayer = nextPlayers[activeTurnIdx];
      if (!currentPlayer) return;
      nextTurnIdx = (activeTurnIdx + 1) % nextPlayers.length;
      nextLogs = [`[🛡️ МОДЕРАЦІЯ] Модератор примусово пропустив хід гравця ${currentPlayer.name}.`, ...nextLogs].slice(0, 40);
      onNotify(`Хід гравця ${currentPlayer.name} був форсовано пропущений модератором!`, "success");
    }

    if (gameMode === "multi" && activeRoomId) {
      try {
        await updateGameState(activeRoomId, {
          players: nextPlayers,
          turnIndex: nextTurnIdx,
          gameLog: nextLogs
        });
      } catch (e) {
        onNotify("Не вдалося відправити модерацію на сервер.", "error");
      }
    } else {
      setLocalPlayers(nextPlayers);
      setActiveTurnIdx(nextTurnIdx);
      setGameLogs(nextLogs);
      
      const nextPlayer = nextPlayers[nextTurnIdx];
      if (nextPlayer && nextPlayer.uid.startsWith("ai-bot-")) {
        setTimeout(() => triggerAIPlay(nextPlayer, nextTurnIdx, nextPlayers, nextLogs), 1600);
      }
    }
  };

  // Track profile changes and sync with local player representation
  useEffect(() => {
    if (gameMode === "solo") {
       setLocalPlayers(prev => {
         const list = [...prev];
         const idx = list.findIndex(p => p.uid === currentLocalPlayer.uid);
         if (idx !== -1) {
           list[idx] = currentLocalPlayer;
         } else {
           list[0] = currentLocalPlayer;
         }
         return list;
       });
    }
  }, [currentLocalPlayer, gameMode]);

  // Start Offline Solo Game with Robot companions
  const handleStartSolo = () => {
    setGameMode("solo");
    setActiveRoomId(null);
    
    const aiCompanions: Player[] = ROBOT_NAMES.map((name, i) => {
      const prof = PROFESSIONS[ROBOT_PROFESSIONS[i]];
      return {
        uid: `ai-bot-${i}`,
        name,
        color: i === 0 ? "indigo" : i === 1 ? "amber" : "teal",
        position: 0,
        profession: ROBOT_PROFESSIONS[i],
        budget: {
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
        },
        cash: prof.savings,
        passiveIncome: 0,
        totalExpenses: prof.taxes + prof.mortgagePayment + prof.carLoanPayment + prof.creditCardPayment + prof.retailPayment + prof.livingExpenses,
        financialTarget: prof.taxes + prof.mortgagePayment + prof.carLoanPayment + prof.creditCardPayment + prof.retailPayment + prof.livingExpenses,
        isWinner: false,
        isFastTrack: false,
        isCharityTurnsLeft: 0,
        isDownsizedTurnsLeft: 0,
      };
    });

    setLocalPlayers([currentLocalPlayer, ...aiCompanions]);
    setActiveTurnIdx(0);
    setActiveCard(null);
    setGameLogs([
      "Розпочато офлайн-гру! Проти вас грають штучні опоненти: Олена, Михайло та Андрій. Потік пасивного доходу переведе вас на зовнішнє коло!"
    ]);
    onNotify("Офлайн гру розпочато. Ваш хід!", "success");
  };

  // Create Firebase Multiplayer Lobby
  const handleCreateLobby = async () => {
    if (!userProfile) {
      onNotify("Вам потрібно авторизуватися, щоб грати в мережі!", "error");
      return;
    }

    let roomId = roomInput.trim().toUpperCase();
    if (!roomId) {
      const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
      const nums = "0123456789";
      const l1 = chars.charAt(Math.floor(Math.random() * chars.length));
      const l2 = chars.charAt(Math.floor(Math.random() * chars.length));
      const n1 = nums.charAt(Math.floor(Math.random() * nums.length));
      const n2 = nums.charAt(Math.floor(Math.random() * nums.length));
      roomId = `${l1}${l2}${n1}${n2}`;
    }
    setIsLobbySyncing(true);
    
    try {
      await createMultiplayerGame(roomId, {
        uid: userProfile.uid,
        displayName: userProfile.displayName,
        photoURL: userProfile.photoURL
      }, currentLocalPlayer);

      setActiveRoomId(roomId);
      setGameMode("multi");
      onNotify(`Кімнату ${roomId} створено! Повідомте цей код друзям.`, "success");
    } catch (e) {
      onNotify("Помилка створення кімнати. Спробуйте іншу назву або формат.", "error");
    } finally {
      setIsLobbySyncing(false);
    }
  };

  // Join Firebase Multiplayer Lobby
  const handleJoinLobby = async () => {
    if (!userProfile) {
      onNotify("Будь ласка, увійдіть у кабінет спочатку.", "error");
      return;
    }

    const roomId = roomInput.trim().toUpperCase();
    if (!roomId) {
      onNotify("Будь ласка, введіть дійсний код кімнати", "error");
      return;
    }
    
    setIsLobbySyncing(true);
    try {
      const ok = await joinMultiplayerGame(roomId, currentLocalPlayer);
      if (ok) {
        setActiveRoomId(roomId);
        setGameMode("multi");
        onNotify(`Підключено до мультиплеєрної гри ${roomId}!`, "success");
      } else {
        onNotify(`Лобі за кодом ${roomId} не існує`, "error");
      }
    } catch (e) {
      onNotify("Помилка підключення до сервера", "error");
    } finally {
      setIsLobbySyncing(false);
    }
  };

  const advanceTurn = async (updatedPlayersList: Player[], extraLogs: string[] = []) => {
    const nextIdx = (activeTurnIdx + 1) % updatedPlayersList.length;
    const mergedLogs = [...extraLogs, ...gameLogs].slice(0, 40);
    playVoiceEvent("nextTurn");

    if (gameMode === "multi" && activeRoomId) {
      try {
        await updateGameState(activeRoomId, {
          players: updatedPlayersList,
          turnIndex: nextIdx,
          gameLog: mergedLogs
        });
      } catch (e) {
        onNotify("Не вдалося синхронізувати хід з хмарою.", "info");
      }
    } else {
      setLocalPlayers(updatedPlayersList);
      setActiveTurnIdx(nextIdx);
      setGameLogs(mergedLogs);
      
      const nextPlayer = updatedPlayersList[nextIdx];
      if (nextPlayer && nextPlayer.uid.startsWith("ai-bot-")) {
        setTimeout(() => triggerAIPlay(nextPlayer, nextIdx, updatedPlayersList, mergedLogs), 1600);
      }
    }
    setActiveCard(null);
  };

  const triggerAIPlay = (bot: Player, botIdx: number, playersState: Player[], currentLogList: string[]) => {
    const isCharity = bot.isCharityTurnsLeft > 0;
    const dieCount = isCharity ? 2 : 1;
    let rollSum = 0;
    for (let i = 0; i < dieCount; i++) {
       rollSum += Math.floor(1 + Math.random() * 6);
    }

    if (bot.isDownsizedTurnsLeft > 0) {
      const remaining = bot.isDownsizedTurnsLeft - 1;
      const logMsg = `🤖 ${bot.name} пропускає хід через скорочення (залишилося ${remaining} ходів).`;
      const nextPlayers = playersState.map((p, idx) => 
        idx === botIdx ? { ...p, isDownsizedTurnsLeft: remaining } : p
      );
      advanceTurn(nextPlayers, [logMsg]);
      return;
    }

    const currentTrack = bot.isFastTrack ? OUTER_BOARD_CELLS : INNER_BOARD_CELLS;
    const oldPos = bot.position;
    const newPos = (oldPos + rollSum) % 24;
    const landedCell = currentTrack[newPos];

    let updatedCash = bot.cash;
    let logs = [`🤖 ${bot.name} кинув кубик 🎲 та отримав ${rollSum}. Перейшов на #${newPos} [${landedCell.label}].`];

    // Payday rule
    const paydayPassed = (newPos < oldPos) || (newPos === 0 || oldPos === 0);
    const flow = bot.budget.salary + bot.passiveIncome - bot.totalExpenses;
    if (paydayPassed) {
      const payout = Math.max(250, flow);
      updatedCash += payout;
      logs.push(`💵 По дорозі ${bot.name} отримав місячний платіж +$${payout}.`);
    }

    // AI decision making
    if (landedCell.type === "EXPENSE") {
      const idx = Math.floor(Math.random() * EXPENSE_CARDS.length);
      const card = EXPENSE_CARDS[idx];
      const damage = card.cost || 100;
      updatedCash = Math.max(0, updatedCash - damage);
      logs.push(`🛒 ${bot.name} змушений сплатити за дрібні витрати: $${damage} (${card.title}).`);
    } else if (landedCell.type === "SMALL_DEAL" || landedCell.type === "BIG_DEAL") {
      const deck = landedCell.type === "SMALL_DEAL" ? SMALL_DEAL_CARDS : BIG_DEAL_CARDS;
      const card = deck[Math.floor(Math.random() * deck.length)];
      const downPayment = card.downPayment || card.cost || 0;
      
      if (updatedCash >= downPayment + 150) {
        updatedCash -= downPayment;
        const extraIncome = card.cashFlow || 0;
        const isRealEstate = card.title.toLowerCase().includes("будин") || card.title.toLowerCase().includes("акці");
        
        const newBudget = {
          ...bot.budget,
          dividends: isRealEstate ? bot.budget.dividends : bot.budget.dividends + (isRealEstate ? 0 : extraIncome),
          realEstateCashFlow: isRealEstate ? bot.budget.realEstateCashFlow + extraIncome : bot.budget.realEstateCashFlow
        };
        const newPassive = bot.passiveIncome + extraIncome;
        
        playersState = playersState.map((p, idx) => {
          if (idx === botIdx) {
            return {
              ...p,
              cash: updatedCash,
              position: newPos,
              budget: newBudget,
              passiveIncome: newPassive,
              isCharityTurnsLeft: isCharity ? p.isCharityTurnsLeft - 1 : 0
            };
          }
          return p;
        });
        logs.push(`💼 🤖 Компаньйон ${bot.name} інвестував $${downPayment} у [${card.title}] отримавши +$${extraIncome}/міс пасивного потіку!`);
      } else {
        logs.push(`🤖 ${bot.name} подивився на умови [${card.title}], але йому забракло вільних грошей.`);
      }
    } else if (landedCell.type === "DOWNSIZED") {
      const fine = Math.round(bot.budget.taxes + bot.budget.livingExpenses * 0.4);
      updatedCash = Math.max(0, updatedCash - fine);
      playersState = playersState.map((p, idx) => 
        idx === botIdx ? { ...p, cash: updatedCash, position: newPos, isDownsizedTurnsLeft: 2 } : p
      );
      logs.push(`📉 ⚠️ 🤖 Робота ${bot.name} скоротили! Сплачено штраф $${fine} та отримано пропуск черги.`);
    }

    // Default fasttrack promotion check for bots
    playersState = playersState.map((p, idx) => {
      if (idx === botIdx) {
        const isPromotable = p.passiveIncome > p.totalExpenses && !p.isFastTrack;
        if (isPromotable) {
          logs.push(`🪐 🎉 Увага! Опонент ${p.name} вирвався з Щурячих перегонів і переходить в Світ Фінансової Свободи!`);
          return { ...p, position: newPos, cash: updatedCash + 10000, isFastTrack: true };
        }
        return {
          ...p,
          position: newPos,
          cash: updatedCash,
          isCharityTurnsLeft: isCharity ? p.isCharityTurnsLeft - 1 : 0
        };
      }
      return p;
    });

    advanceTurn(playersState, logs);
  };

  const handleRollDice = async () => {
    const activePlayer = localPlayers[activeTurnIdx];
    if (!activePlayer) return;

    setIsRolling(true);
    playVoiceEvent("rollDice");
    setTimeout(async () => {
      setIsRolling(false);
      
      const isCharityActive = activePlayer.isCharityTurnsLeft > 0;
      const count = isCharityActive ? 2 : 1;
      let sum = 0;
      for (let d = 0; d < count; d++) {
        sum += Math.floor(1 + Math.random() * 6);
      }

      setLastDiceValue(sum);

      const oldPos = activePlayer.position;
      const newPos = (oldPos + sum) % 24;

      const currentTrack = activePlayer.isFastTrack ? OUTER_BOARD_CELLS : INNER_BOARD_CELLS;
      const landedCell = currentTrack[newPos];
      let cashPaydayAdded = 0;
      let nextLog = `${activePlayer.name} кинув кубик на ${sum} та перейшов на номер #${newPos} [${landedCell.label}].`;

      // Check payday passing
      const paydayPassed = (newPos < oldPos) || (newPos === 0 || oldPos === 0);
      const budget = activePlayer.budget;
      const activeIncome = budget.salary;
      const passiveIncome = activePlayer.passiveIncome;
      const flowCash = activeIncome + passiveIncome - activePlayer.totalExpenses;

      let updatedPlayers = [...localPlayers];
      let updatedCash = activePlayer.cash;

      if (paydayPassed) {
        cashPaydayAdded = Math.max(300, flowCash);
        updatedCash += cashPaydayAdded;
        nextLog += ` 💵 Отримано черговий потік капіталу +$${cashPaydayAdded}!`;
        playVoiceEvent("payday");
      }

      let isInstantResolved = false;
      let pulledCard: GameCard | null = null;

      if (landedCell.type === "PAYDAY") {
        isInstantResolved = true;
      } else if (landedCell.type === "SMALL_DEAL") {
        const idx = Math.floor(Math.random() * SMALL_DEAL_CARDS.length);
        pulledCard = SMALL_DEAL_CARDS[idx];
      } else if (landedCell.type === "BIG_DEAL") {
        const idx = Math.floor(Math.random() * BIG_DEAL_CARDS.length);
        pulledCard = BIG_DEAL_CARDS[idx];
      } else if (landedCell.type === "EXPENSE") {
        const idx = Math.floor(Math.random() * EXPENSE_CARDS.length);
        pulledCard = EXPENSE_CARDS[idx];
        const cost = pulledCard.cost || 100;
        updatedCash = Math.max(0, updatedCash - cost);
        nextLog += ` Сплачено додаткові втрати $${cost} за [${pulledCard.title}].`;
        isInstantResolved = true;
      } else if (landedCell.type === "MARKET") {
        const idx = Math.floor(Math.random() * MARKET_CARDS.length);
        pulledCard = MARKET_CARDS[idx];
      } else if (landedCell.type === "CHARITY") {
        const fee = Math.round((activeIncome + passiveIncome) * 0.1);
        pulledCard = {
          id: "charity_pay",
          type: "CHARITY",
          title: "Благодійна пожертва",
          description: `Ви можете пожертвувати 10% вашого загального прибутку ($${fee}) партнеру дитячого фонду куратора, щоб отримати можливість кидати два кубики одночасно протягом 3 наступних ходів!`,
          cost: fee
        };
      } else if (landedCell.type === "BABY") {
        pulledCard = {
          id: "baby_land",
          type: "BABY",
          title: "Ваша сім'я поповнилася! 👶",
          description: `Вітаємо! Витрати на дитину склали додаткові $${budget.childCost} на місяць.`
        };
        const updatedBudget = {
          ...budget,
          numberOfChildren: budget.numberOfChildren + 1
        };
        const totalExp = activePlayer.totalExpenses + budget.childCost;

        updatedPlayers = localPlayers.map((p, i) => {
          if (i === activeTurnIdx) {
            return {
              ...p,
              budget: updatedBudget,
              totalExpenses: totalExp,
              cash: updatedCash,
              position: newPos,
            };
          }
          return p;
        });
        isInstantResolved = true;
        nextLog += ` 👶 Поповнення в сім'ї! Місячні витрати зросли на +$${budget.childCost}.`;
      } else if (landedCell.type === "DOWNSIZED") {
        const fine = Math.round(budget.taxes + budget.livingExpenses * 0.5);
        pulledCard = {
          id: "downsized_land",
          type: "DOWNSIZED",
          title: "Скорочення та карантин! 📉",
          description: `Ви потрапили під скорочення. Сплатіть штраф у розмірі $${fine} та пропустіть наступні два ходи.`
        };
        updatedCash = Math.max(0, updatedCash - fine);
        
        updatedPlayers = localPlayers.map((p, i) => {
          if (i === activeTurnIdx) {
            return {
              ...p,
              isDownsizedTurnsLeft: 2,
              cash: updatedCash,
              position: newPos,
            };
          }
          return p;
        });
        isInstantResolved = true;
        nextLog += ` 📉 Потрапили під скорочення! Буде сплачено штраф $${fine} та пропущено 2 ходи.`;
      } else if (landedCell.type === "DREAM") {
        pulledCard = {
          id: "dream_space",
          type: "MARKET",
          title: landedCell.label,
          description: "Ви можете придбати вашу кінцеву життєву Мрію! Купівля Мрії приведе вас до повної абсолютної фінансової перемоги!",
          cost: 200000,
          cashFlow: 50000
        };
      } else if (landedCell.type === "SPECIAL") {
        pulledCard = {
          id: "special_event",
          type: "MARKET",
          title: landedCell.label,
          description: "Ви завітали до преміум простору. Ви отримуєте безкоштовне навчання від засновників клубу та збільшуєте ваші аскі капітали!",
          cost: 0,
          cashFlow: 2000
        };
      }

      updatedPlayers = updatedPlayers.map((p, i) => {
        if (i === activeTurnIdx) {
          return {
            ...p,
            position: newPos,
            cash: updatedCash,
            isCharityTurnsLeft: isCharityActive ? p.isCharityTurnsLeft - 1 : 0
          };
        }
        return p;
      });

      // Synchronize state
      if (gameMode === "multi" && activeRoomId) {
        await updateGameState(activeRoomId, {
          players: updatedPlayers,
          dieResult: sum,
          gameLog: [nextLog, ...gameLogs].slice(0, 40),
          activeCard: isInstantResolved ? null : (pulledCard || null)
        });
      } else {
        setLocalPlayers(updatedPlayers);
        setGameLogs(prev => [nextLog, ...prev].slice(0, 40));
      }

      // Determine Moderator voice quote
      let voiceQuote = "";
      let modEventKey = "modPositive";
      if (landedCell.type === "EXPENSE" || landedCell.type === "DOWNSIZED") {
        const list = MODERATOR_QUOTES.crisis;
        voiceQuote = list[Math.floor(Math.random() * list.length)];
        modEventKey = "modCrisis";
      } else if (landedCell.type === "SMALL_DEAL" || landedCell.type === "BIG_DEAL" || landedCell.type === "MARKET" || landedCell.type === "SPECIAL") {
        const list = MODERATOR_QUOTES.positive;
        voiceQuote = list[Math.floor(Math.random() * list.length)];
        modEventKey = "modPositive";
      } else if (landedCell.type === "PAYDAY") {
        voiceQuote = "Чудово! Черговий життєвий потік грошей надійшов на ваш рахунок. Що зробите з накопиченим капіталом?";
        modEventKey = "modPositive";
      } else if (landedCell.type === "CHARITY") {
        voiceQuote = "Благодійність — це не просто подарунок іншим, це інвестиція у власну карму та підтримку. Отримайте перевагу у 2 ходи!";
        modEventKey = "modPositive";
      } else if (landedCell.type === "BABY") {
        voiceQuote = "О, поповнення в команді! Діти — це прекрасна мотивація заробляти пасивний дохід у декілька разів швидше!";
        modEventKey = "modPositive";
      }
      
      if (voiceQuote) {
        setModeratorText(voiceQuote);
        speakModerator(voiceQuote, modEventKey);
      }

      if (isInstantResolved) {
        // Automatically proceed turn
        setTimeout(() => advanceTurn(updatedPlayers, []), 2200);
      } else {
        if (pulledCard) {
          if (pulledCard.id === "downsized_land") {
            playVoiceEvent("bankruptcy");
          } else {
            playVoiceEvent("cardDrawn");
          }
        }
        setActiveCard(pulledCard);
      }
    }, 600);
  };

  const handleBuyOpportunity = async () => {
    if (!activeCard) return;
    const activePlayer = localPlayers[activeTurnIdx];
    if (!activePlayer) return;

    const downPayment = activeCard.downPayment || activeCard.cost || 0;
    if (activePlayer.cash < downPayment) {
      onNotify("Недостатньо готівки ($) для купівлі даного активу! Оформить миттєвий кредит у банку.", "error");
      return;
    }

    const nextCash = activePlayer.cash - downPayment;
    const addedCashFlow = activeCard.cashFlow || 0;
    
    const isRealEstate = activeCard.title.toLowerCase().includes("будин") || activeCard.title.toLowerCase().includes("квар") || activeCard.title.toLowerCase().includes("акці");
    const newBudget = {
      ...activePlayer.budget,
      dividends: isRealEstate ? activePlayer.budget.dividends : activePlayer.budget.dividends + (isRealEstate ? 0 : addedCashFlow),
      realEstateCashFlow: isRealEstate ? activePlayer.budget.realEstateCashFlow + addedCashFlow : activePlayer.budget.realEstateCashFlow
    };

    const isEscape = activePlayer.passiveIncome + addedCashFlow > activePlayer.totalExpenses;
    const isDreamFinish = activePlayer.isFastTrack && activeCard.type === "MARKET" && activeCard.cost === 200000;
    
    const newPassive = activePlayer.passiveIncome + addedCashFlow;
    let finishLog = `${activePlayer.name} успішно придбав "${activeCard.title}" за $${downPayment} та збільшив дохід на +$${addedCashFlow}/міс.`;
    
    let isWinner = activePlayer.isWinner;
    let isFastTrackSet = activePlayer.isFastTrack;

    if (isDreamFinish) {
      isWinner = true;
      finishLog = `🏆 🎉 ВІТАЄМО! ${activePlayer.name} придбав свою заповітну МРІЮ "${activeCard.title}" та став АБСОЛЮТНИМ ПЕРЕМОЖЦЕМ гри!`;
      onNotify("Виграно гру! Ваша фінансова свобода реалізована брендом ЖК!", "success");
      
      if (userProfile?.uid && userProfile.uid !== "guest-player-1") {
        await unlockAchievementDb(userProfile.uid, "financial_freedom", 500);
        await incrementGamesPlayedDb(userProfile.uid);
      }
      playVoiceEvent("winner");

      const list = MODERATOR_QUOTES.final;
      const qStr = list[Math.floor(Math.random() * list.length)];
      setModeratorText(qStr);
      speakModerator(qStr, "modFinal");
    } else if (isEscape && !activePlayer.isFastTrack) {
      isFastTrackSet = true;
      finishLog = `🪐 🎉 ВІТАЄМО! Пасивний дохід ${activePlayer.name} ($${newPassive}/міс) подолав витрати! Ви переходите до Зовнішнього Кола Свободи із бонусом в $10,000!`;
      onNotify("Вітаємо з виходом на Зовнішнє коло!", "success");
      
      if (userProfile?.uid && userProfile.uid !== "guest-player-1") {
        await unlockAchievementDb(userProfile.uid, "first_million", 300);
      }
      playVoiceEvent("fastTrack");

      const qStr = "Неймовірно! Ви вирвалися із Щурячих Перегонів у Світ Свободи! Ваш пасивний дохід вище витрат. Настає час великих інвестицій на зовнішньому колі!";
      setModeratorText(qStr);
      speakModerator(qStr, "modSuccess");
    } else {
      playVoiceEvent("dealTaken");

      const list = MODERATOR_QUOTES.success;
      const qStr = list[Math.floor(Math.random() * list.length)];
      setModeratorText(qStr);
      speakModerator(qStr, "modSuccess");
    }

    const updatedPlayers = localPlayers.map((p, i) => {
      if (i === activeTurnIdx) {
        return {
          ...p,
          cash: isEscape && !p.isFastTrack ? nextCash + 10000 : nextCash,
          budget: newBudget,
          passiveIncome: newPassive,
          isWinner: isWinner,
          isFastTrack: isFastTrackSet,
        };
      }
      return p;
    });

    if (isWinner) {
      advanceTurn(updatedPlayers, [finishLog, `Гру завершено! Переможець: ${activePlayer.name}`]);
    } else {
      advanceTurn(updatedPlayers, [finishLog]);
    }
  };

  const handleTakeLoan = async () => {
    const activePlayer = localPlayers[activeTurnIdx];
    if (!activePlayer) return;

    const interestPayment = 100; // 10% monthly interest on $1000 loan
    const updatedBudget = {
      ...activePlayer.budget,
      retailPayment: activePlayer.budget.retailPayment + interestPayment
    };
    const nextCash = activePlayer.cash + 1000;
    const nextExpenses = activePlayer.totalExpenses + interestPayment;

    const nextPlayers = localPlayers.map((p, i) => {
      if (i === activeTurnIdx) {
        return {
          ...p,
          cash: nextCash,
          budget: updatedBudget,
          totalExpenses: nextExpenses,
        };
      }
      return p;
    });

    const logMsg = `🏦 ${activePlayer.name} взяв Блискавичний Кредит у розмірі +$1000 у банку. Щомісячні витрати збільшено на $100.`;
    
    if (gameMode === "multi" && activeRoomId) {
      await updateGameState(activeRoomId, {
        players: nextPlayers,
        gameLog: [logMsg, ...gameLogs].slice(0, 40)
      });
    } else {
      setLocalPlayers(nextPlayers);
      setGameLogs(prev => [logMsg, ...prev].slice(0, 40));
    }
    onNotify("Микрокредит успішно зараховано. Пасивний баланс оновлено.", "success");
  };

  const handleAcceptCharity = () => {
    if (!activeCard) return;
    const activePlayer = localPlayers[activeTurnIdx];
    if (!activePlayer) return;

    const fee = activeCard.cost || 100;
    if (activePlayer.cash < fee) {
      onNotify("У вас недостатньо коштів для пожертви!", "error");
      return;
    }

    const nextCash = activePlayer.cash - fee;
    const nextPlayers = localPlayers.map((p, i) => {
      if (i === activeTurnIdx) {
        return {
          ...p,
          cash: nextCash,
          isCharityTurnsLeft: 3
        };
      }
      return p;
    });

    const lMsg = `🕊️ ${activePlayer.name} вніс пожертву $${fee} партнерам клубу. Отримано бафф на 3 наступні ходи для 2х кубиків!`;
    advanceTurn(nextPlayers, [lMsg]);
  };

  const currentActivePlayer = localPlayers[activeTurnIdx];
  const isMyTurn = currentActivePlayer ? currentActivePlayer.uid === currentLocalPlayer.uid : false;

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
      
      {/* LEFT: Game Board Visualizer */}
      <div className="xl:col-span-8 space-y-6">
        
        {/* Connection, Mode Select, Room setup */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-xl backdrop-blur">
          <div className="flex items-center gap-3">
            <span className={`w-2.5 h-2.5 rounded-full ${activeRoomId ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
            <div>
              <p className="text-xs font-mono text-slate-400">Режим: {gameMode === "solo" ? "Офлайн Соло" : `Мережевий лобі`}</p>
              {activeRoomId && <p className="text-xs font-bold text-emerald-400">Код кімнати: {activeRoomId}</p>}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center lg:justify-end gap-2.5 w-full lg:w-auto">
            <button
              onClick={handleStartSolo}
              className="px-3.5 py-1.5 bg-[#4f46e5] hover:bg-[#4338ca] text-white rounded-xl text-xs font-semibold cursor-pointer transition-all duration-150 flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Миттєва соло-гра
            </button>
            <button
              onClick={() => {
                const nextState = !isBoardHorizontal;
                setIsBoardHorizontal(nextState);
                localStorage.setItem("board_orientation", nextState ? "horizontal" : "vertical");
                onNotify(nextState ? "Поле повернуто в горизонтальний режим!" : "Поле повернуто у вертикальний режим!", "info");
              }}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-750 text-slate-350 hover:text-white rounded-xl text-xs font-semibold cursor-pointer transition-all duration-150 flex items-center gap-1.5 border border-slate-700/50"
            >
              🔄 {isBoardHorizontal ? "Портрет" : "Пейзаж"}
            </button>
            
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={handleCreateLobby}
                disabled={isLobbySyncing}
                className="px-3 py-1.5 bg-gradient-to-r from-emerald-550 to-teal-550 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold uppercase tracking-wide rounded-xl text-xs cursor-pointer duration-150 shadow-md shadow-emerald-500/10 active:scale-95 flex items-center gap-1"
                title="Створити нову кімнату з кодом AB12"
              >
                <Plus className="w-3 h-3" /> Створити команду
              </button>

              <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800 h-8">
                <input
                  type="text"
                  placeholder="КОД AB12"
                  value={roomInput}
                  onChange={(e) => setRoomInput(e.target.value.toUpperCase())}
                  className="bg-transparent text-[11px] text-slate-100 placeholder-slate-700 border-0 outline-none w-20 px-1 text-center font-bold font-mono text-emerald-400"
                />
                <button
                  onClick={handleJoinLobby}
                  disabled={isLobbySyncing}
                  className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-[10px] font-black uppercase tracking-wider cursor-pointer"
                >
                  Увійти
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* HIGH FIDELITY BOARD SIMULATION CONTAINER */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-3 sm:p-5 shadow-xl backdrop-blur space-y-4 w-full max-w-full overflow-hidden">
          
          {/* Zoom & Adaptive controls right above the board */}
          <div className="w-full flex flex-col xs:flex-row gap-3 items-center justify-between bg-slate-950/50 p-2.5 rounded-xl border border-slate-900/40 backdrop-blur-sm">
            <span className="text-slate-400 font-mono font-bold uppercase tracking-wider text-[11px] sm:text-xs">
              🔎 Масштаб: <span className="text-emerald-400">{Math.round(boardScale * 100)}%</span>
            </span>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <input 
                type="range" 
                min="0.30" 
                max="1.60" 
                step="0.05"
                value={boardScale}
                onChange={(e) => setBoardScale(parseFloat(e.target.value))}
                className="w-20 xs:w-24 sm:w-32 md:w-44 accent-emerald-500 h-1 bg-slate-850 rounded-lg appearance-none cursor-pointer"
              />
              <button
                onClick={() => setBoardScale(isBoardHorizontal ? 0.35 : 0.42)}
                className={`px-2 py-1 rounded text-[9px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                  (isBoardHorizontal ? Math.abs(boardScale - 0.35) < 0.01 : Math.abs(boardScale - 0.42) < 0.01)
                    ? "bg-emerald-500 text-slate-950"
                    : "bg-slate-800 hover:bg-slate-700 text-slate-300"
                }`}
                title="Рекомендований мобільний масштаб"
              >
                Мобільний
              </button>
              <button
                onClick={() => setBoardScale(1.0)}
                className={`px-2 py-1 rounded text-[9px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                  Math.abs(boardScale - 1.0) < 0.01
                    ? "bg-emerald-500 text-slate-950"
                    : "bg-slate-800 hover:bg-slate-700 text-slate-300"
                }`}
              >
                100%
              </button>
              <button
                onClick={() => setBoardScale(1.35)}
                className={`px-2 py-1 rounded text-[9px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                  Math.abs(boardScale - 1.35) < 0.01
                    ? "bg-emerald-500 text-slate-950"
                    : "bg-slate-800 hover:bg-slate-700 text-slate-300"
                }`}
                title="Великий масштаб для великих ПК"
              >
                🔎 135% (ПК)
              </button>
            </div>
          </div>

          <div 
            id="physical-board-scroller" 
            className="w-full max-w-full overflow-x-auto overflow-y-hidden pb-4 scrollbar-thin scrollbar-thumb-slate-800"
          >
            <div className="min-w-fit flex lg:justify-center p-1">
              <div 
                style={{ 
                  width: `${(isBoardHorizontal ? 1150 : 800) * boardScale}px`, 
                  height: `${(isBoardHorizontal ? 800 : 1150) * boardScale}px`,
                  position: "relative"
                }} 
                className="transition-all duration-300 select-none overflow-hidden rounded-3xl border border-[#0d6132] shadow-[0_25px_60px_-15px_rgba(0,0,0,0.8)]"
              >
                <div
                  style={{
                    width: isBoardHorizontal ? "1150px" : "800px",
                    height: isBoardHorizontal ? "800px" : "1150px",
                    transform: `scale(${boardScale})`,
                    transformOrigin: "top left",
                    position: "absolute",
                    left: 0,
                    top: 0
                  }}
                >
                  <div 
                    style={isBoardHorizontal ? { 
                      transform: "rotate(-90deg) translate(-1150px, 0)", 
                      transformOrigin: "top left",
                      width: "800px",
                      height: "1150px",
                      position: "absolute"
                    } : { 
                      width: "800px", 
                      height: "1150px",
                      position: "relative"
                    }}
                    className="bg-gradient-to-b from-[#012613] via-[#023c1e] to-[#012211] transition-all duration-300"
                  >
            
            {/* SVG Background illustration of central loops and connections */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 800 1150">
              {/* Felt gradient */}
              <defs>
                <radialGradient id="felt-glow" cx="50%" cy="40%" r="60%">
                  <stop offset="0%" stopColor="#0b5e32" stopOpacity="0.45" />
                  <stop offset="100%" stopColor="#011e0e" stopOpacity="0" />
                </radialGradient>
                <filter id="shadow" x="-10%" y="-10%" width="120%" height="120%">
                  <feDropShadow dx="2" dy="5" stdDeviation="4" floodColor="#000000" floodOpacity="0.6"/>
                </filter>
                <linearGradient id="medallion-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#eab308" />
                  <stop offset="50%" stopColor="#ca8a04" />
                  <stop offset="100%" stopColor="#854d0e" />
                </linearGradient>
              </defs>

              {/* Central ambient glow */}
              <rect width="800" height="1150" fill="url(#felt-glow)" />

              {/* Outer Track connecting loop line */}
              <rect x="74" y="52" width="652" height="1046" rx="12" fill="none" stroke="#22c55e" strokeWidth="4" strokeOpacity="0.2" />

              {/* Inner Circle Track - Outer ring */}
              <circle cx="400" cy="410" r="236" fill="none" stroke="#3b82f6" strokeWidth="5" strokeOpacity="0.25" />
              <circle cx="400" cy="410" r="232" fill="#042F1A" filter="url(#shadow)" />
              {/* Inner ring */}
              <circle cx="400" cy="410" r="101" fill="none" stroke="#eab308" strokeWidth="3" strokeOpacity="0.4" />

              {/* Render circular visual wedges for "Фінансова Незалежність" (Inner track) */}
              {INNER_BOARD_CELLS.map((cell, idx) => {
                const cx = 400;
                const cy = 410;
                const rOut = 230;
                const rIn = 100;
                // Dividers
                const step = (2 * Math.PI) / 24;
                const startAngle = Math.PI * 0.75 + idx * step;
                const endAngle = startAngle + step;

                // Wedge coordinates
                const x1 = cx + rOut * Math.cos(startAngle);
                const y1 = cy + rOut * Math.sin(startAngle);
                const x2 = cx + rOut * Math.cos(endAngle);
                const y2 = cy + rOut * Math.sin(endAngle);
                const x3 = cx + rIn * Math.cos(endAngle);
                const y3 = cy + rIn * Math.sin(endAngle);
                const x4 = cx + rIn * Math.cos(startAngle);
                const y4 = cy + rIn * Math.sin(startAngle);

                // Math midpoint coordinate for inner icon placement
                const textAngle = startAngle + step / 2;
                const textR = 158;
                const textX = cx + textR * Math.cos(textAngle);
                const textY = cy + textR * Math.sin(textAngle);

                return (
                  <g key={`radial-${idx}`}>
                    {/* Radial Slice Wedge boundary */}
                    <path
                      d={`M ${x1} ${y1} A ${rOut} ${rOut} 0 0 1 ${x2} ${y2} L ${x3} ${y3} A ${rIn} ${rIn} 0 0 0 ${x4} ${y4} Z`}
                      fill={cell.bg}
                      stroke="#0f3d23"
                      strokeWidth="1.5"
                    />
                    {/* Ring segment divider line */}
                    <line x1={cx + rIn * Math.cos(startAngle)} y1={cy + rIn * Math.sin(startAngle)} x2={cx + rOut * Math.cos(startAngle)} y2={cy + rOut * Math.sin(startAngle)} stroke="#021c0e" strokeWidth="1" />
                  </g>
                );
              })}

              {/* central golden medallion "ЖК" */}
              <circle cx="400" cy="410" r="95" fill="none" stroke="#22c55e" strokeWidth="1.5" strokeOpacity="0.3" />
              <circle cx="400" cy="410" r="76" fill="url(#medallion-grad)" filter="url(#shadow)" />
              <circle cx="400" cy="410" r="69" fill="#012211" />
              
              <text x="400" y="426" textAnchor="middle" fill="#ca8a04" fontSize="42" fontWeight="950" className="font-serif tracking-widest animate-pulse">CM</text>
              <text x="400" y="446" textAnchor="middle" fill="#a16207" fontSize="10" fontWeight="700" className="font-sans font-mono mr-1">CASH MANAGEMENT</text>

              {/* Decorative curved header text around the inner ring */}
              <path id="curve-left" d="M 190 410 A 210 210 0 0 1 610 410" fill="none" />
              <text fill="#ffffff" fillOpacity="0.55" fontSize="13" fontWeight="bold" letterSpacing="6" className="font-display">
                <textPath href="#curve-left" startOffset="50%" textAnchor="middle">
                  ФІНАНСОВА НЕЗАЛЕЖНІСТЬ
                </textPath>
              </text>

              {/* START Arrow Inner Track */}
              <g transform="translate(460, 582) rotate(-60)" filter="url(#shadow)">
                <path d="M0,0 L24,-14 L24,-6 L50,-6 L50,6 L24,6 L24,14 Z" fill="#10b981" />
                <text x="28" y="3" fill="#011b0d" fontSize="9" fontWeight="900">СТАРТ</text>
              </g>

              {/* START Arrow Outer Track */}
              <g transform="translate(30, 1108)" filter="url(#shadow)">
                <path d="M0,0 L0,-32 L10,-32 L15,-16 L20,-32 L30,-32 L30,0 Z" fill="#10b981" />
                <path d="M10,-45 L15,-58 L20,-45 Z" fill="#10b981" />
                <rect x="13" y="-45" width="4" height="20" fill="#10b981" />
                <text x="35" y="-14" fill="#10b981" fontSize="11" fontWeight="900" transform="rotate(-90 35 -14)">СТАРТ</text>
              </g>

              {/* Partners University and Sponsor markings */}
              <g transform="translate(400, 650)" opacity="0.18" textAnchor="middle">
                <text fill="#fff" fontSize="11" fontWeight="bold" className="font-mono">КАРАЗІНСЬКИЙ НАЦІОНАЛЬНИЙ УНІВЕРСИТЕТ</text>
                <text fill="#fff" fontSize="9" y="16" className="font-mono">ПАРТИСИПАТИВНИЙ КЛУБ &quot;ПАРТНЕР&quot;</text>
              </g>
            </svg>

            {/* Absolute overlay of 24 Interactive Cells for OUTER TRACK */}
            {OUTER_BOARD_CELLS.map((cell, idx) => {
              const layout = getOuterCellLayout(idx);
              const playersOnThisCell = localPlayers.filter(p => p.position === idx && p.isFastTrack);
              const isCellActive = currentActivePlayer?.isFastTrack && currentActivePlayer?.position === idx;
              
              // Map specific colors out for aesthetic headers
              const getSectionAccent = (sect?: string) => {
                switch(sect) {
                  case "КУЛЬТУРНА СПАДЩИНА": return "bg-pink-600";
                  case "ЕКОЛОГІЯ ПЛАНЕТИ": return "bg-orange-500";
                  case "ФІНАНСОВА ГРАМОТНІСТЬ": return "bg-blue-600";
                  case "ЗДОРОВ'Я ЛЮДСТВА": return "bg-red-600";
                  case "ЕНЕРГЕТИКА": return "bg-emerald-600";
                  case "УНІВЕРСАЛЬНІ ЛІКИ": return "bg-cyan-600";
                  case "МІСІЯ": return "bg-amber-600";
                  case "ПОРЯТУНОК ТВАРИН": return "bg-teal-600";
                  default: return "bg-emerald-500";
                }
              };

              return (
                <div
                  key={`outer-cell-${idx}`}
                  style={{
                    left: `${layout.x}px`,
                    top: `${layout.y}px`,
                    width: `${layout.w}px`,
                    height: `${layout.h}px`
                  }}
                  className={`absolute bg-slate-950/85 border rounded-lg overflow-hidden flex flex-col justify-between transition-all duration-150 p-1.5 cursor-pointer z-10 hover:border-white/50 hover:bg-slate-900 ${
                    isCellActive 
                      ? "ring-2 ring-emerald-400 border-white shadow-[0_0_15px_rgba(52,211,153,0.5)] scale-[1.02] bg-slate-900/90" 
                      : "border-emerald-900/35"
                  }`}
                  title={`${cell.section}: ${cell.label}`}
                >
                  {/* Decorative Color Bar */}
                  {cell.section && (
                    <div className="absolute top-0 left-0 right-0 h-1.5 flex items-center justify-between px-1 bg-slate-900">
                      <span className={`w-full h-full ${getSectionAccent(cell.section)}`} />
                    </div>
                  )}

                  <div className="mt-1 flex flex-col justify-start h-full leading-none">
                    <p className="text-[7.5px] font-bold text-slate-400 truncate uppercase mt-0.5" style={{ fontSize: '7px' }}>
                      {cell.section || "СТАРТ"}
                    </p>
                    <p className="text-[9px] font-bold text-slate-100 line-clamp-2 leading-tight mt-0.5">
                      {cell.label.split(" ПД ")[0]}
                    </p>
                  </div>

                  <div className="flex justify-between items-center mt-1 z-10 w-full">
                    {/* PD Reward Badge */}
                    {cell.label.includes(" ПД ") ? (
                      <span className="text-[7.5px] font-mono font-extrabold text-emerald-400 bg-emerald-950/40 border border-emerald-500/20 px-1 rounded">
                        ПД {cell.label.split(" ПД +")[1]?.split(" ")[0] || "35k"}
                      </span>
                    ) : (
                      <span className="text-[7.5px] text-slate-500 font-mono">#{idx}</span>
                    )}

                    {/* Positioned tokens list nested */}
                    <div className="flex gap-1">
                      {playersOnThisCell.map((p, pIdx) => (
                        <div
                          key={`tok-${p.uid}`}
                          className={`w-[17px] h-[17px] rounded-full border border-white text-slate-950 text-[8px] font-black flex items-center justify-center shadow-md`}
                          style={{
                            backgroundColor: p.color === "indigo" ? "#4f46e5" : p.color === "violet" ? "#8b5cf6" : p.color === "pink" ? "#ec4899" : p.color === "amber" ? "#f59e0b" : p.color === "teal" ? "#14b8a6" : "#22c55e",
                            transform: `translate(${pIdx * 3}px, 0)`
                          }}
                          title={p.name}
                        >
                          {p.name[0]}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Absolute overlay of 24 interactive wedge center indicators for INNER CIRCLE */}
            {INNER_BOARD_CELLS.map((cell, idx) => {
              const coords = getInnerCellCoordinates(idx);
              const playersOnThisCell = localPlayers.filter(p => p.position === idx && !p.isFastTrack);
              const isCellActive = !currentActivePlayer?.isFastTrack && currentActivePlayer?.position === idx;

              return (
                <div
                  key={`inner-overlay-${idx}`}
                  style={{
                    left: `${coords.x - 18}px`,
                    top: `${coords.y - 18}px`
                  }}
                  className={`absolute w-9 h-9 rounded-full flex flex-col items-center justify-center transition-all duration-150 z-20 ${
                    isCellActive 
                      ? "ring-2 ring-emerald-400 border border-white shadow-[0_0_12px_rgba(52,211,153,0.73)] bg-slate-900/90 scale-110" 
                      : "bg-slate-950/70 border border-slate-850"
                  }`}
                  title={`${cell.label}`}
                >
                  <span className="text-[14px]">
                    {cell.type === "PAYDAY" ? "💵" :
                     cell.type === "SMALL_DEAL" ? "💼" :
                     cell.type === "BIG_DEAL" ? "🏢" :
                     cell.type === "EXPENSE" ? "🛒" :
                     cell.type === "MARKET" ? "📈" :
                     cell.type === "CHARITY" ? "🕊️" :
                     cell.type === "BABY" ? "👶" : "📉"}
                  </span>
                  <span className="text-[7.5px] text-slate-500 font-mono -mt-1 leading-none">#{idx}</span>

                  {/* Absolute token tags placement */}
                  {playersOnThisCell.length > 0 && (
                    <div className="absolute -top-1.5 flex gap-0.5 justify-center z-30">
                      {playersOnThisCell.map((p, pIdx) => (
                        <div
                          key={`tok-${p.uid}`}
                          className={`w-[15px] h-[15px] rounded-full border border-white text-slate-950 text-[7px] font-black flex items-center justify-center shadow-lg`}
                          style={{
                            backgroundColor: p.color === "indigo" ? "#4f46e5" : p.color === "violet" ? "#8b5cf6" : p.color === "pink" ? "#ec4899" : p.color === "amber" ? "#f59e0b" : p.color === "teal" ? "#14b8a6" : "#22c55e",
                          }}
                          title={p.name}
                        >
                          {p.name[0]}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}

            {/* 5 PHYSICAL DESIGNED CARD DECKS inside the board bottom space */}
            <div className="absolute left-[85px] top-[740px] right-[85px] flex justify-between px-2 py-4 border border-[#0d6132]/30 bg-[#021d0e]/60 rounded-2xl filter drop-shadow-2xl">
              
              {/* Deck 1: Інвестиції (Small Deals) */}
              <div 
                className={`w-[110px] h-[150px] bg-gradient-to-br from-blue-900 to-blue-950 border border-blue-500/20 rounded-xl flex flex-col justify-between p-3 relative cursor-pointer group hover:scale-[1.03] transition-transform shadow-lg ${
                  activeCard?.type === "SMALL_DEAL" ? "ring-2 ring-blue-400" : ""
                }`}
              >
                <div className="absolute w-2 h-2 rounded-full bg-blue-500 top-2 right-2 animate-pulse" />
                <span className="text-[9px] font-mono text-blue-400 font-bold uppercase tracking-wider">Малий бізнес</span>
                <Compass className="w-9 h-9 text-blue-400/30 group-hover:text-blue-400 duration-200" />
                <div>
                  <h5 className="text-[11px] font-display font-semibold text-slate-100 font-sans">Інвестиції</h5>
                  <p className="text-[8px] text-slate-400 font-sans">Малі угоди</p>
                </div>
              </div>
              <div 
                className={`w-[110px] h-[150px] bg-gradient-to-br from-amber-900 to-amber-950 border border-amber-500/20 rounded-xl flex flex-col justify-between p-3 relative cursor-pointer group hover:scale-[1.03] transition-transform shadow-lg ${
                  activeCard?.type === "MARKET" ? "ring-2 ring-amber-400" : ""
                }`}
              >
                <div className="absolute w-2 h-2 rounded-full bg-amber-500 top-2 right-2 animate-pulse" />
                <span className="text-[9px] font-mono text-amber-400 font-bold uppercase tracking-wider">Глобальний</span>
                <TrendingUp className="w-9 h-9 text-amber-400/30 group-hover:text-amber-400 duration-200" />
                <div>
                  <h5 className="text-[11px] font-display font-semibold text-slate-100 font-sans">Попит</h5>
                  <p className="text-[8px] text-slate-400 font-sans">Ринок та продаж</p>
                </div>
              </div>

              {/* Deck 3: Великі інвестиції (Big Deals) */}
              <div 
                className={`w-[110px] h-[150px] bg-gradient-to-br from-violet-900 to-violet-950 border border-violet-500/20 rounded-xl flex flex-col justify-between p-3 relative cursor-pointer group hover:scale-[1.03] transition-transform shadow-lg ${
                  activeCard?.type === "BIG_DEAL" ? "ring-2 ring-violet-400" : ""
                }`}
              >
                <div className="absolute w-2 h-2 rounded-full bg-violet-500 top-2 right-2 animate-pulse" />
                <span className="text-[9px] font-mono text-violet-400 font-bold uppercase tracking-wider">Нерухомість</span>
                <Coins className="w-9 h-9 text-violet-400/30 group-hover:text-violet-405 duration-200" />
                <div>
                  <h5 className="text-[11px] font-display font-semibold text-slate-100 font-sans">Великі Інв.</h5>
                  <p className="text-[8px] text-slate-400 font-sans">Мільйонні активи</p>
                </div>
              </div>

              {/* Deck 4: Витрати (Expenses) */}
              <div 
                className={`w-[110px] h-[150px] bg-gradient-to-br from-red-900 to-red-950 border border-red-500/20 rounded-xl flex flex-col justify-between p-3 relative cursor-pointer group hover:scale-[1.03] transition-transform shadow-lg ${
                  activeCard?.type === "EXPENSE" ? "ring-2 ring-red-400" : ""
                }`}
              >
                <div className="absolute w-2 h-2 rounded-full bg-red-500 top-2 right-2 animate-pulse" />
                <span className="text-[9px] font-mono text-red-400 font-bold uppercase tracking-wider">Дрібниці</span>
                <AlertTriangle className="w-9 h-9 text-red-400/30 group-hover:text-red-405 duration-200" />
                <div>
                  <h5 className="text-[11px] font-display font-semibold text-slate-100 font-sans">Витрати</h5>
                  <p className="text-[8px] text-slate-400 font-sans">Штрафи та покупки</p>
                </div>
              </div>

              {/* Deck 5: Благодійність (Charity) */}
              <div 
                className={`w-[110px] h-[150px] bg-gradient-to-br from-teal-900 to-teal-950 border border-teal-500/20 rounded-xl flex flex-col justify-between p-3 relative cursor-pointer group hover:scale-[1.03] transition-transform shadow-lg ${
                  activeCard?.type === "CHARITY" ? "ring-2 ring-teal-400" : ""
                }`}
              >
                <div className="absolute w-2 h-2 rounded-full bg-teal-500 top-2 right-2 animate-pulse" />
                <span className="text-[9px] font-mono text-teal-400 font-bold uppercase tracking-wider">Події 🕊️</span>
                <ArrowUpRight className="w-9 h-9 text-teal-400/30 group-hover:text-teal-405 duration-200" />
                <div>
                  <h5 className="text-[11px] font-display font-semibold text-slate-100 font-sans">Пожертви</h5>
                  <p className="text-[8px] text-slate-400 font-sans">Соціальні проекти</p>
                </div>
              </div>

            </div>

            {/* Bottom active interaction control desk inside the board field layout */}
            <div className="absolute left-[30px] bottom-[104px] right-[30px] bg-[#021f10]/95 border border-[#1b6b3e]/40 p-4 rounded-2xl flex items-center justify-between shadow-inner backdrop-blur-md">
              <div className="space-y-1">
                <span className="text-[9px] font-mono text-slate-400 flex items-center gap-1.5 uppercase tracking-wider">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-400 animate-pulse" /> КОНСОЛЬ АВТОМАТИЗАЦІЇ ХОДУ
                </span>
                <p className="text-xs text-slate-200">
                  Ходить: <span className="text-emerald-400 font-bold font-display">{currentActivePlayer?.name || "Завантаження..."}</span>
                  {currentActivePlayer?.isFastTrack && <span className="ml-2 text-[9px] bg-amber-500/10 text-amber-400 border border-amber-500/20 px-1.5 py-0.5 rounded-full font-mono">Зовнішнє коло</span>}
                </p>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={handleRollDice}
                  disabled={!isMyTurn || isRolling}
                  className={`px-7 py-3 rounded-2xl font-black text-sm uppercase tracking-wider flex items-center gap-2 duration-150 transform active:scale-95 cursor-pointer backdrop-blur-sm ${
                    isMyTurn && !isRolling
                      ? "bg-gradient-to-r from-emerald-400 to-teal-400 text-slate-950 font-black shadow-lg shadow-[#10b981]/30 hover:scale-[1.02]"
                      : "bg-slate-800 text-slate-500 cursor-not-allowed opacity-60 border border-slate-700"
                  }`}
                >
                  <Dice5 className={`w-5 h-5 text-emerald-950 ${isRolling ? 'animate-spin' : ''}`} />
                  {isRolling ? "Крутимо кубик..." : "Кинути кубик"}
                </button>
                <div className="w-12 h-12 bg-slate-950 border-2 border-[#1b6b3e]/60 rounded-2xl flex items-center justify-center font-mono font-black text-emerald-400 text-xl shadow-inner">
                  {lastDiceValue}
                </div>
              </div>
            </div>

            {/* Quick interactive shortcuts inside board */}
            <div className="absolute left-[30px] bottom-[20px] right-[30px] flex justify-between items-center text-[10px] text-slate-400">
              <span className="font-mono text-slate-400">🟢 Cash Management: Віртуальний Капітал розвитку</span>
              <button
                onClick={handleTakeLoan}
                disabled={!isMyTurn}
                className="px-3.5 py-1 bg-slate-950/70 border border-slate-800 rounded-lg text-rose-400 hover:text-rose-300 hover:border-slate-700 transition-all font-semibold flex items-center gap-1.5 disabled:opacity-50"
              >
                + Кредит банку від управителя (+$1000)
              </button>
            </div>

          </div>

        </div>

      </div>

    </div>

  </div>

</div>

</div>

  {/* RIGHT: Active card panel / Leaderboard list */}
  <div className="xl:col-span-4 space-y-6">

        {/* Active drawn card modal container */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 shadow-xl backdrop-blur">
          <h3 className="text-slate-100 font-display font-bold text-sm uppercase tracking-wide border-b border-slate-800 pb-3 mb-4 flex items-center gap-2">
            <BookmarkPlus className="w-5 h-5 text-emerald-400" /> Активна картка можливостей
          </h3>

          {activeCard ? (
            <div className={`p-5 rounded-xl border flex flex-col justify-between min-h-[300px] shadow-lg ${
              activeCard.type === "SMALL_DEAL" 
                ? "bg-blue-950/20 border-blue-500/30 shadow-blue-500/5" 
                : activeCard.type === "BIG_DEAL"
                ? "bg-violet-950/20 border-violet-500/30 shadow-violet-500/5"
                : activeCard.type === "EXPENSE"
                ? "bg-rose-950/20 border-rose-500/30 shadow-rose-500/5"
                : activeCard.type === "CHARITY"
                ? "bg-teal-950/20 border-teal-500/30 shadow-teal-500/5"
                : "bg-slate-950/40 border-slate-850"
            }`}>
              
              <div>
                <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full uppercase font-mono ${
                  activeCard.type === "SMALL_DEAL" ? "bg-blue-500/10 text-blue-400" :
                  activeCard.type === "BIG_DEAL" ? "bg-violet-500/10 text-violet-400" :
                  activeCard.type === "EXPENSE" ? "bg-rose-500/10 text-rose-400" :
                  activeCard.type === "CHARITY" ? "bg-teal-500/10 text-teal-400" : "bg-slate-800 text-slate-450"
                }`}>
                  {activeCard.type === "SMALL_DEAL" ? "💼 МАЛА УГОДА" : 
                   activeCard.type === "BIG_DEAL" ? "🏢 ВЕЛИКА УГОДА" : 
                   activeCard.type === "EXPENSE" ? "🛒 ВИТРАТИ" : "🕊️ БЛАГОДІЙНІСТЬ"}
                </span>

                <h4 className="font-bold text-slate-100 text-sm mt-3.5 font-display">{activeCard.title}</h4>
                <p className="text-slate-350 text-xs mt-2.5 leading-relaxed font-sans">{activeCard.description}</p>

                {/* Deal parameters values sheet */}
                <div className="mt-5 space-y-1.5 text-xs font-mono bg-slate-950/50 p-3 rounded-lg border border-slate-900">
                  {activeCard.cost !== undefined && (
                    <div className="flex justify-between border-b border-slate-900/30 py-1">
                      <span className="text-slate-400">Повна ціна:</span>
                      <span className="text-slate-100">${activeCard.cost}</span>
                    </div>
                  )}
                  {activeCard.downPayment !== undefined && (
                    <div className="flex justify-between border-b border-slate-900/30 py-1">
                      <span className="text-slate-400">Перший внесок:</span>
                      <span className="text-emerald-400 font-bold">${activeCard.downPayment}</span>
                    </div>
                  )}
                  {activeCard.loan !== undefined && (
                    <div className="flex justify-between border-b border-slate-900/30 py-1">
                      <span className="text-slate-400">Навантаження банку:</span>
                      <span className="text-slate-500">${activeCard.loan}</span>
                    </div>
                  )}
                  {activeCard.cashFlow !== undefined && (
                    <div className="flex justify-between border-b border-[#0d6132]/20 py-1">
                      <span className="text-slate-400">Зростання пасивного доходу:</span>
                      <span className="text-emerald-400 font-extrabold">+${activeCard.cashFlow}/міс</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Transactions action choices */}
              {isMyTurn ? (
                <div className="mt-6 flex gap-2">
                  {activeCard.type === "CHARITY" ? (
                    <>
                      <button
                        onClick={handleAcceptCharity}
                        className="flex-1 py-3 sm:py-3.5 bg-teal-500 hover:bg-teal-400 text-slate-950 font-black text-xs sm:text-sm rounded-xl cursor-pointer shadow-lg shadow-teal-500/10 transition-all active:scale-95 flex items-center justify-center"
                      >
                        ⚡ Погодитись
                      </button>
                      <button
                        onClick={() => advanceTurn(localPlayers, [`${currentLocalPlayer.name} відмовився пожертвувати кошти.`])}
                        className="flex-1 py-3 sm:py-3.5 bg-slate-950 border border-slate-800 text-slate-400 hover:text-white font-extrabold text-xs sm:text-sm rounded-xl cursor-pointer hover:bg-slate-900 transition-all active:scale-95 flex items-center justify-center"
                      >
                        Пропустити
                      </button>
                    </>
                  ) : (activeCard.type === "SMALL_DEAL" || activeCard.type === "BIG_DEAL") ? (
                    <>
                      <button
                        onClick={handleBuyOpportunity}
                        className="flex-1 py-3 sm:py-3.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black text-xs sm:text-sm rounded-xl cursor-pointer shadow-lg shadow-emerald-500/10 transition-all active:scale-95 flex items-center justify-center"
                      >
                        💼 Придбати актив
                      </button>
                      <button
                        onClick={() => advanceTurn(localPlayers, [`${currentLocalPlayer.name} перерозподілив пропозицію іншим партнерам.`])}
                        className="flex-1 py-3 sm:py-3.5 bg-slate-950 border border-slate-800 text-slate-400 hover:text-white font-extrabold text-xs sm:text-sm rounded-xl cursor-pointer hover:bg-slate-900 transition-all active:scale-95 flex items-center justify-center"
                      >
                        Відмовитись
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={() => advanceTurn(localPlayers, [`${currentLocalPlayer.name} розрахував витрати і продовжив.`])}
                      className="w-full py-3.5 bg-slate-950 hover:bg-slate-900 border border-slate-800 text-slate-300 font-extrabold text-xs sm:text-sm rounded-xl cursor-pointer text-center transition-all active:scale-95 flex items-center justify-center"
                    >
                      Прийняти витрати та продовжити
                    </button>
                  )}
                </div>
              ) : (
                <div className="mt-4 p-3 bg-slate-955/50 border border-slate-900/60 rounded-xl text-center text-xs text-slate-450 animate-pulse">
                  Очікуємо дій куратора/інших партнерів... ({currentActivePlayer?.name})
                </div>
              )}

            </div>
          ) : (
            <div className="p-8 border border-dashed border-slate-800 rounded-xl text-center text-slate-500 text-xs">
              На полі немає активної карти. Киньте кубик у Консолі для розіграшу.
            </div>
          )}
        </div>

        {/* Players Leaderboard / score chart */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 shadow-xl backdrop-blur">
          <h3 className="text-slate-100 font-display font-bold text-sm uppercase tracking-wide border-b border-slate-800 pb-3 mb-4 flex items-center justify-between">
            <span>Кабінет гравців</span>
            {userProfile && (userProfile.isModerator || userProfile.isAdmin) && (
              <button
                onClick={() => handleModeratorAction("skip_turn")}
                className="px-2 py-1 bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/25 rounded-md text-[9px] font-mono tracking-wider font-bold transition-all active:scale-95 uppercase cursor-pointer"
                title="Форсувати пропуск ходу поточного гравця"
              >
                ⏭️ Скіп Хіду
              </button>
            )}
          </h3>
          <div className="space-y-3">
            {localPlayers.map((p, idx) => {
              const active = idx === activeTurnIdx;
              const isCurrentUserMod = userProfile && (userProfile.isModerator || userProfile.isAdmin);
              
              return (
                <div
                  key={p.uid}
                  className={`p-3 rounded-xl border transition-colors flex flex-col gap-2 ${
                    active 
                      ? "bg-[#021d0e]/60 border-emerald-500/40 ring-1 ring-emerald-500/20" 
                      : "bg-slate-950/40 border-slate-900"
                  }`}
                >
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2.5">
                      <span 
                        className="w-3 h-3 rounded-full border border-white"
                        style={{
                          backgroundColor: p.color === "indigo" ? "#4f46e5" : p.color === "violet" ? "#8b5cf6" : p.color === "pink" ? "#ec4899" : p.color === "amber" ? "#f59e0b" : p.color === "teal" ? "#14b8a6" : "#22c55e",
                        }}
                      />
                      <div className="truncate max-w-[130px]">
                        <p className={`font-semibold font-display ${active ? "text-slate-100" : "text-slate-400"} flex items-center gap-1`}>
                          {p.name}
                          {p.uid === currentLocalPlayer.uid && (
                            <span className="text-[8px] bg-slate-800 text-slate-400 px-1 rounded font-bold shrink-0">Ви</span>
                          )}
                        </p>
                        <p className="text-[10px] text-slate-500 truncate mt-0.5">{PROFESSIONS[p.profession]?.name}</p>
                      </div>
                    </div>

                    <div className="text-right font-mono leading-tight">
                      <p className="text-slate-200 font-black" style={{ color: active ? '#10b981' : '#e2e8f0' }}>${p.cash}</p>
                      <p className="text-[9px] text-slate-500 mt-0.5">Потік: +${p.passiveIncome}/міс</p>
                    </div>
                  </div>

                  {/* Moderator Quick Actions Grid row */}
                  {isCurrentUserMod && (
                    <div className="grid grid-cols-2 gap-1.5 pt-1.5 border-t border-slate-900 text-[10px] font-mono">
                      <button
                        onClick={() => handleModeratorAction("grant_cash", p.uid)}
                        className="py-1 px-2 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 hover:border-emerald-500/35 rounded-md font-bold transition-all active:scale-95 cursor-pointer uppercase text-[8.5px]"
                      >
                        💵 +1K Cash
                      </button>
                      
                      {p.uid !== currentLocalPlayer.uid ? (
                        <button
                          onClick={() => handleModeratorAction("kick", p.uid)}
                          className="py-1 px-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-450 border border-rose-500/20 hover:border-rose-500/35 rounded-md font-bold transition-all active:scale-95 cursor-pointer uppercase text-[8.5px]"
                        >
                          ❌ Кікнути
                        </button>
                      ) : (
                        <span className="text-center text-slate-600 self-center text-[8px] uppercase font-bold py-1 border border-transparent">
                          🛡️ Хост (Ви)
                        </span>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* COMMUNICATION AREA: CHAT & VOICE RADIO */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 shadow-xl backdrop-blur space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-slate-100 font-display font-bold text-sm uppercase tracking-wide flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-emerald-400" />
              <span>Радіозв'язок та чат лобі</span>
            </h3>
            
            <span className={`text-[8.5px] font-mono uppercase font-bold px-2 py-0.5 rounded-full flex items-center gap-1 border ${
              isVoiceConnected 
                ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" 
                : "bg-slate-950 text-slate-500 border-slate-900"
            }`}>
              <span className={`w-1.5 h-1.5 rounded-full ${isVoiceConnected ? "bg-emerald-400 animate-ping" : "bg-slate-600"}`} />
              {isVoiceConnected ? (isMuted ? "Мут" : "Голос On") : "Голос Off"}
            </span>
          </div>

          {/* Voice Chat Panel details */}
          <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-900/65 flex flex-col gap-3">
            <div className="flex items-center justify-between text-xs gap-3">
              <div>
                <p className="font-bold text-slate-200 text-xs">🎙️ Голосовий зв'язок</p>
                <p className="text-[10px] text-slate-550 leading-relaxed mt-0.5">Слухайте та обговорюйте угоди у реальному часі</p>
              </div>
              
              <button
                onClick={handleToggleVoice}
                className={`px-3 py-1.5 text-[10px] font-bold uppercase rounded-lg transition-all active:scale-95 cursor-pointer flex items-center gap-1 shrink-0 ${
                  isVoiceConnected
                    ? "bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20"
                    : "bg-emerald-500 text-slate-950 font-black"
                }`}
              >
                {isVoiceConnected ? "Вимкнути" : "Доєднатися"}
              </button>
            </div>

            {/* Voice users listing row */}
            {isVoiceConnected && (
              <div className="space-y-2">
                {/* Local user presence */}
                <div className="flex items-center gap-3 bg-slate-900/40 p-2 border border-slate-850/30 rounded-lg animate-fade-in">
                  <img
                    src={userProfile?.photoURL || `https://api.dicebear.com/7.x/bottts/svg?seed=${userProfile?.uid || "fallback"}`}
                    alt="My User"
                    className={`w-7 h-7 rounded-full border border-emerald-500/20 ${!isMuted ? "ring-2 ring-emerald-500/35" : ""}`}
                    referrerPolicy="no-referrer"
                  />
                  <div className="flex-grow min-w-0">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-semibold text-slate-200 truncate">
                        {userProfile?.displayName || "Ви"} <span className="text-[9px] text-emerald-400 font-mono">(Ви)</span>
                      </p>
                      <button 
                        onClick={toggleMute} 
                        className="text-[9px] font-mono font-bold text-slate-400 hover:text-slate-200 cursor-pointer"
                      >
                        {isMuted ? "🔇 Увімкнути мікро" : "🎙️ Мут"}
                      </button>
                    </div>
                    
                    {/* Realtime audio wave visual simulator */}
                    {!isMuted ? (
                      <div className="flex items-center gap-1 mt-1.5 h-3">
                        <div className="bg-emerald-500 w-1 rounded-full transition-all duration-150" style={{ height: `${Math.min(100, voiceVolume * 2)}%` }} />
                        <div className="bg-emerald-500 w-1 rounded-full transition-all duration-150" style={{ height: `${Math.min(100, voiceVolume * 1.5)}%` }} />
                        <div className="bg-emerald-500 w-1 rounded-full transition-all duration-150" style={{ height: `${Math.min(100, voiceVolume * 2.2)}%` }} />
                        <div className="bg-emerald-500 w-1 rounded-full transition-all duration-150" style={{ height: `${Math.min(100, voiceVolume * 1.2)}%` }} />
                        <div className="bg-emerald-500 w-1 rounded-full transition-all duration-150" style={{ height: `${Math.min(100, voiceVolume * 1.8)}%` }} />
                        <span className="text-[8px] text-emerald-400 font-mono font-bold uppercase ml-1 animate-pulse">Трансляція активна...</span>
                      </div>
                    ) : (
                      <p className="text-[9px] text-rose-450 font-bold uppercase mt-1">Мікрофон вимкнено (MUTED)</p>
                    )}
                  </div>
                </div>

                {/* Other connected voice peers */}
                {voicePeers.map((peer) => (
                  <div key={peer.uid} className="flex items-center gap-3 bg-slate-900/20 p-2 border border-slate-900/40 rounded-lg animate-fade-in">
                    <img
                      src={peer.photoURL || `https://api.dicebear.com/7.x/bottts/svg?seed=${peer.uid || "fallback"}`}
                      alt={peer.name}
                      className={`w-7 h-7 rounded-full border border-slate-850/30 ${!peer.isMuted ? "ring-2 ring-emerald-500/25 animate-pulse" : "opacity-72"}`}
                      referrerPolicy="no-referrer"
                    />
                    <div className="flex-grow min-w-0">
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-semibold text-slate-300 truncate">{peer.name}</p>
                        <span className="text-[9.5px]">
                          {peer.isMuted ? "🔇 Мут" : "🎙️ В ефірі"}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Text Chat Messages Stream */}
          <div className="space-y-2.5">
            <p className="text-[10px] text-slate-550 uppercase font-mono font-bold block">💬 Стрічка повідомлень</p>
            
            <div className="bg-slate-950/85 p-3.5 rounded-xl border border-slate-900 max-h-[170px] overflow-y-auto space-y-2.5 no-scrollbar flex flex-col-reverse">
              {[...chatMessages].reverse().length === 0 ? (
                <p className="text-[10px] text-slate-600 font-mono text-center py-4">Немає повідомлень. Почніть розмову першим!</p>
              ) : (
                [...chatMessages].reverse().map((msg) => (
                  <div key={msg.id} className="text-xs py-1 border-b border-slate-900/40 pb-1.5 animate-fade-in">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-slate-300 font-display truncate max-w-[130px]">{msg.sender}</span>
                      <span className="text-[8.5px] text-slate-500 font-mono shrink-0">{msg.time}</span>
                    </div>
                    <p className="text-slate-400 font-sans mt-0.5 leading-relaxed break-words">{msg.text}</p>
                  </div>
                ))
              )}
            </div>

            {/* Input keyboard form */}
            <form onSubmit={(e) => { e.preventDefault(); handleSendChat(); }} className="flex gap-2">
              <input
                type="text"
                placeholder="Повідомлення..."
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                maxLength={100}
                className="flex-grow bg-slate-950 border border-slate-900 focus:border-emerald-500/20 text-xs rounded-xl px-3 py-2 text-slate-200 placeholder-slate-650 focus:outline-none h-10"
              />
              <button
                type="submit"
                className="px-4 bg-emerald-500 text-slate-950 rounded-xl hover:bg-emerald-400 font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer shrink-0 h-10"
              >
                Send
              </button>
            </form>
          </div>
        </div>

      </div>

    </div>
  );
}
