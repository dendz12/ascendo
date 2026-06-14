import React, { useState, useEffect, useRef } from "react";
import { UserProfile } from "../types";
import { getAllUsersDb, updateUserASKIBalance, updateUserModeratorStatus } from "../firebase";
import { 
  Coins, 
  Search, 
  Sparkles, 
  RefreshCw, 
  ShieldAlert, 
  Gift, 
  ArrowUpDown, 
  Check, 
  Database,
  Grid,
  Mic,
  Square,
  Volume2,
  VolumeX,
  Play
} from "lucide-react";
import { audioQueue } from "../lib/audioQueue";

const ADMIN_MODERATOR_QUOTES = {
  intro: [
    "Привіт, майбутні акули бізнесу та капітани індустрії! Вітаю у грі \"Cash Management\". Тут паперові теорії згорають, а реальне критичне мислення приносить мільйони. Правила прості: аналізуй, ризикуй, рахуй. Натискай \"Старт\" і докажи, що твій інтелектуальний капітал коштує дорого!",
    "Радий бачити нові обличчя на фінансовому рингу! Сьогодні ми перевіримо, хто тут стратег, а хто просто вміє витрачати гроші. Твій базовий дохід на столі. Погнали!",
    "Вітаю на борту фінансового тренажеру! Нам сьогодні потрібні не просто гравці, а справжні лідери, здатні бачити активи там, де інші бачать лише витрати. Натискайте кнопку старту та пориньте у світ великого капіталу!",
    "Ласкаво просимо! Наша мета — вийти на велике коло фінансової свободи. Кожен ваш вибір — це крок до фінансової незалежності у реальному житті. Давайте розпочнемо цей сеанс!",
    "Час змінити своє бачення грошей! Вітаю в Ascendo! Гра стартує прямо зараз. Розраховуйте кожен цент, тримайте баланс і покажіть крутий командний результат."
  ],
  positive: [
    "Увага на ринок! З’явилося вікно можливостей. Акції стрімко йдуть угору, а криза обходить нас стороною. Куди інвестуєш: в активи чи зачекаєш кращої пропозиції? Час пішов!",
    "Ось він — твій шанс! Ринок стабільний, калькулятори пасивного доходу кажуть, що зараз ідеальний момент для масштабування. Твій хід!",
    "Чудовий ринковий сигнал! Економіка на підйомі, а відсоткові ставки привабливі як ніколи. Хто першим скористається цією інвестиційною хвилею та забере кращий лот?",
    "Нерухомість дорожчає, активи приносять відчутний кеш-флоу! Подивіться на пропозиції на столі. Зараз чудовий момент, щоб вкластися у довгострокову перспективу.",
    "Зверніть увагу на цей стартап або акції! Аналітики прогнозують зростання доходів у декілька разів. Сміливі рішення народжують справжніх мільйонерів."
  ],
  crisis: [
    "Оу-оу, гальмуйте коней! Форс-мажор на виробництві. Логістика зламалася, а витрати ростуть як на дріжджах. Вмикай критичне мислення: ріжемо кости чи виходимо в кеш? Думай швидше, збитки не чекають!",
    "Упс! На ринку шторм. Твої пасиви намагаються з’їсти твої активи. Час діставати таблицю особистого бюджету і прораховувати кожен крок. Як рятуватимеш компанію?",
    "Економіка сповільнюється, а податки та зобов'язання починають тиснути. Час оптимізувати свої пасиви та шукати додаткові джерела ліквідності. Будьте обережні з боргами!",
    "Внимание! Неочікувані судові витрати чи інфляція б'є по кишені. Спокій та точний холодний розрахунок — ось що врятує ваш річний звіт. Ніяких панічних рішень!",
    "Ринок падає! Але для фінансового генія криза — це найкращий час купувати активи за безцінь. Головне — мати вільний кеш на балансі!"
  ],
  thinking: [
    "Тік-так, колего. Поки ти думаєш, твої конкуренти з іншого кінця світу вже скуповують нерухомість. Логіка підказує правильну відповідь, просто довірся цифрам.",
    "Гарна пауза. Одразу видно — працює аналітичний склад розуму. Головне — не перемудри!",
    "Час — це гроші, які зараз тануть. Якщо пропозиція вигідна, зволікання може коштувати тобі відсотків пасивного доходу. Сміливіше ухвалюй рішення!",
    "Аналізуєш таблицю балансу? Це похвально. Точний математичний розрахунок завжди перемагає сліпий азарт. Ми чекаємо на твій фінальний вибір.",
    "Хвилина роздумів на вагу золота. Зваж усі ризики: скільки готівки залишиться після першого внеску і чи покриє пасивний дохід виплату кредиту?"
  ],
  success: [
    "Бінго! Красива комбінація. Твій пасивний дохід щойно зріс, а графік на HR-дашборді твого боса стрімко підскочив угору. Так тримати!",
    "Оце я розумію — аналітика в дії! Твоє рішення принесло чистий профіт. Великий бізнес точно зацікавиться таким кандидатом!",
    "Блискуча угода! Твій актив уже працює на тебе, створюючи стабільний грошовий потік. Твоя фінансова свобода стала набагато ближчою!",
    "Ура! Активи ростуть, пасивний дохід капає. Ти дієш як професійний інвестор C-level. Команда може пишатися таким стратегом!",
    "Точний постріл! Ця інвестиція окупиться набагато швидше, ніж ти планував. Відмінний приклад збереження ліквідності та збільшення капіталу."
  ],
  error: [
    "Ех, не туди... Ризик був не прорахований. Фінансова грамотність — це не про везіння, це про математику. Зроби роботу над помилками та вирівнюй бюджет.",
    "Удар по капіталу! Але спокійно, це всього лише досвід. Головне — не повторювати цю помилку у реальному бізнесі. Збирайся, попереду новий раунд.",
    "Ой-ой, збитки на балансі! Інвестиція виявилася мертвою, або пасиви перевищили кеш-флоу. Зроби водночас висновки, скоригуй бюджет і рухайся далі.",
    "Фінансовий прорахунок коштував грошей. Але краще помилитися тут, на нашому симуляторі, ніж втратити реальний капітал у житті. Роби роботу над помилками!",
    "Невдача? Ні, це безцінна точка росту. Переглянь структуру своїх пасивних витрат та кредитів, щоб вийти у плюс наступного ж раунду."
  ],
  final: [
    "Фінальний свисток! Гра закінчена, але твій шлях як творця змін тільки починається. Подивімось на твою матрицю прогресу: логіка — на висоті, аналітика — прокачана, а пасивний дохід через 15 років виглядає дуже привабливо. Чудова робота!",
    "Ну що, гра показала, хто вміє керувати фінансовими потоками под тиском. Ти пройшов цей краш-тест! Твій HR точно буде задоволений цими результатами. До зустрічі у наступному сезоні \"Cash Management\"!",
    "Чудовий фінал тренінгу! Ми проаналізували кожен ваш крок, кожен кредит та кожну ризикову інвестицію. Ви виросли як фінансові стратеги. Застосовуйте ці знання у реальному житті!",
    "Вітаємо команду з завершенням гри! Ви довели, що вмієте мислити масштабно, підтримувати ліквідність під час кризи та діяти згуртовано. Ваш фінансовий IQ сьогодні значно зріс!",
    "Фініш! Ваші результати занесені в інтегровану панель аналітики. Ви зробили надзвичайний крок вперед у розумінні корпоративної логіки капіталу."
  ]
};

interface AdminConsoleProps {
  onNotify: (message: string, type: "success" | "error" | "info") => void;
  // Callback when admin modifies their own balance so the parent header state refreshes
  onSelfBalanceUpdated: (newAski: number) => void;
  adminProfile: UserProfile;
}

export default function AdminConsole({
  onNotify,
  onSelfBalanceUpdated,
  adminProfile
}: AdminConsoleProps) {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);
  
  // Custom manual currency input
  const [amountInput, setAmountInput] = useState<string>("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  // New admin tools state (Quiz logging & assets customization)
  const [attempts, setAttempts] = useState<any[]>([]);
  const [config, setConfig] = useState<any>({
    logoUrl: "",
    voiceUrls: {},
    videoLessons: [],
    voicePacks: [],
    activeVoicePackId: "voice-anzhelika"
  });
  const [logoInput, setLogoInput] = useState("");
  const [voiceUrls, setVoiceUrls] = useState<Record<string, string>>({
    nextTurn: "",
    rollDice: "",
    dealTaken: "",
    bankruptcy: "",
    payday: "",
    cardDrawn: "",
    fastTrack: "",
    winner: "",
    modIntro: "",
    modPositive: "",
    modCrisis: "",
    modThinking: "",
    modSuccess: "",
    modError: "",
    modFinal: ""
  });
  const [selectedEditingVoicePackId, setSelectedEditingVoicePackId] = useState<string>("voice-anzhelika");
  const [newVoicePackName, setNewVoicePackName] = useState<string>("");
  
  const playAdminReplica = (text: string, categoryKey: string) => {
    let eventKey = "";
    if (categoryKey === "intro") eventKey = "modIntro";
    else if (categoryKey === "positive") eventKey = "modPositive";
    else if (categoryKey === "crisis") eventKey = "modCrisis";
    else if (categoryKey === "thinking") eventKey = "modThinking";
    else if (categoryKey === "success") eventKey = "modSuccess";
    else if (categoryKey === "error") eventKey = "modError";
    else if (categoryKey === "final") eventKey = "modFinal";

    const activePackId = config.activeVoicePackId || "voice-anzhelika";
    const packs = config.voicePacks || [];
    const activePack = packs.find((p: any) => p.id === activePackId);
    
    let url = "";
    if (activePack && activePack.voiceUrls && activePack.voiceUrls[eventKey]) {
      url = activePack.voiceUrls[eventKey];
    } else if (config.voiceUrls && config.voiceUrls[eventKey]) {
      url = config.voiceUrls[eventKey];
    }

    if (url) {
      audioQueue.enqueueAudio(url, 0.9);
      onNotify(`Репліку додано в чергу: [записаний голос] 🔊`, "info");
    } else {
      audioQueue.enqueueSpeech(text);
      onNotify(`Репліку додано в чергу: [TTS]`, "info");
    }
  };

  const stopAllAudio = () => {
    audioQueue.clearAndStopAll();
    onNotify("Чергу звуків очищено, відтворення зупинено 🔇", "info");
  };
  
  // Custom video creation states
  const [videoTitle, setVideoTitle] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [videoReward, setVideoReward] = useState("10");
  const [videoIsPreview, setVideoIsPreview] = useState(false);
  const [videoAdvisorQuote, setVideoAdvisorQuote] = useState("");

  const [recordingKey, setRecordingKey] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const startVoiceRecording = async (key: string) => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/mp3' });
        if (audioBlob.size > 3 * 1024 * 1024) {
          onNotify("Запис завеликий! Будь ласка, зачитайте трохи коротшу репліку (до 3MB).", "error");
          return;
        }
        const reader = new FileReader();
        reader.onloadend = () => {
          const base64 = reader.result as string;
          setVoiceUrls(prev => ({ ...prev, [key]: base64 }));
          onNotify(`Власний голос успішно записано для події "${EVENT_TYPES[key as keyof typeof EVENT_TYPES]?.label}"! Натисніть "Зберегти конфігурацію" для активації.`, "success");
        };
        reader.readAsDataURL(audioBlob);
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setRecordingKey(key);
      onNotify("Запис активовано! Говоріть у мікрофон свою унікальну репліку...", "info");
    } catch (err) {
      console.error("Microphone access failed:", err);
      onNotify("Не вдалося отримати доступ до мікрофону. Перевірте дозволи у своєму браузері.", "error");
    }
  };

  const stopVoiceRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    }
    setRecordingKey(null);
  };

  const EVENT_TYPES = {
    nextTurn: { label: "Наступний хід (Next Turn)", desc: "Коли хід переходить до іншого гравця" },
    rollDice: { label: "Кидок кубика (Roll Dice)", desc: "Коли гравець в грі кидає кубики" },
    dealTaken: { label: "Угода укладена (Deal Taken)", desc: "Коли гравець купує бізнес/актив" },
    bankruptcy: { label: "Скрутне становище (Bankruptcy)", desc: "При браку коштів чи штрафах" },
    payday: { label: "День Зарплати (Payday)", desc: "При проходженні поля виплати" },
    cardDrawn: { label: "Отримано картку події (Card Drawn)", desc: "Коли витягується картка можливості/ринку" },
    fastTrack: { label: "Швидкий шлях (Fast Track)", desc: "При переході на велике коло фінансової свободи" },
    winner: { label: "Перемога у грі (Winner)", desc: "При повній перемозі (купівля мрії)" },
    modIntro: { label: "🎤 Модератор: Вітання", desc: "Урочисте привітання на старті гри (наші голоси)" },
    modPositive: { label: "🎤 Модератор: Ринкові можливості", desc: "Коментар про сприятливий ринок" },
    modCrisis: { label: "🎤 Модератор: Форс-мажор і кризи", desc: "Коментар під час фінансових штормів" },
    modThinking: { label: "🎤 Модератор: Хвилина роздумів", desc: "Коли гравець аналізує ситуацію та думає" },
    modSuccess: { label: "🎤 Модератор: Тріумф та Профіт", desc: "Коли команда укладає супер-успішну угоду" },
    modError: { label: "🎤 Модератор: Фінансовий прорахунок", desc: "Репліка при збитках / невірному аналізі" },
    modFinal: { label: "🎤 Модератор: Фінал тренінгу", desc: "Підсумкова промова та оцінка результатів" }
  };

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const roster = await getAllUsersDb();
      // Sort users by balance DESC, guarding against empty/undefined elements
      const sorted = (roster || [])
        .filter((u) => u && typeof u === "object")
        .sort((a, b) => (b.balanceASKI || 0) - (a.balanceASKI || 0));
      setUsers(sorted);
      onNotify(`Успішно завантажено список з ${sorted.length} гравців!`, "success");
    } catch (err: any) {
      console.error(err);
      const errMsg = err?.message || err?.toString() || "Невідома помилка";
      onNotify(`Не вдалося завантажити гравців: ${errMsg}`, "error");
    } finally {
      setLoading(false);
    }
  };

  const fetchAttemptsAndConfig = async () => {
    try {
      const { getQuizAttemptsList, getGeneralConfig } = await import("../firebase");
      const list = await getQuizAttemptsList();
      setAttempts(list);
      const cfg = await getGeneralConfig();
      setConfig(cfg);
      if (cfg.logoUrl) setLogoInput(cfg.logoUrl);
      
      const activeId = cfg.activeVoicePackId || "voice-anzhelika";
      setSelectedEditingVoicePackId(activeId);
      
      const packs = cfg.voicePacks || [];
      const editingPack = packs.find((p: any) => p.id === activeId) || packs[0];
      if (editingPack) {
        setVoiceUrls({
          nextTurn: editingPack.voiceUrls?.nextTurn || "",
          rollDice: editingPack.voiceUrls?.rollDice || "",
          dealTaken: editingPack.voiceUrls?.dealTaken || "",
          bankruptcy: editingPack.voiceUrls?.bankruptcy || "",
          payday: editingPack.voiceUrls?.payday || "",
          cardDrawn: editingPack.voiceUrls?.cardDrawn || "",
          fastTrack: editingPack.voiceUrls?.fastTrack || "",
          winner: editingPack.voiceUrls?.winner || "",
          modIntro: editingPack.voiceUrls?.modIntro || "",
          modPositive: editingPack.voiceUrls?.modPositive || "",
          modCrisis: editingPack.voiceUrls?.modCrisis || "",
          modThinking: editingPack.voiceUrls?.modThinking || "",
          modSuccess: editingPack.voiceUrls?.modSuccess || "",
          modError: editingPack.voiceUrls?.modError || "",
          modFinal: editingPack.voiceUrls?.modFinal || ""
        });
      } else if (cfg.voiceUrls) {
        setVoiceUrls({
          nextTurn: cfg.voiceUrls.nextTurn || "",
          rollDice: cfg.voiceUrls.rollDice || "",
          dealTaken: cfg.voiceUrls.dealTaken || "",
          bankruptcy: cfg.voiceUrls.bankruptcy || "",
          payday: cfg.voiceUrls.payday || "",
          cardDrawn: cfg.voiceUrls.cardDrawn || "",
          fastTrack: cfg.voiceUrls.fastTrack || "",
          winner: cfg.voiceUrls.winner || "",
          modIntro: cfg.voiceUrls.modIntro || "",
          modPositive: cfg.voiceUrls.modPositive || "",
          modCrisis: cfg.voiceUrls.modCrisis || "",
          modThinking: cfg.voiceUrls.modThinking || "",
          modSuccess: cfg.voiceUrls.modSuccess || "",
          modError: cfg.voiceUrls.modError || "",
          modFinal: cfg.voiceUrls.modFinal || ""
        });
      }
    } catch (err) {
      console.error("Failed to load admin logs/configs:", err);
    }
  };

  useEffect(() => {
    fetchUsers();
    fetchAttemptsAndConfig();
  }, []);

  const handleUpdateBalance = async (userId: string, newBalance: number) => {
    if (newBalance < 0) {
      onNotify("Баланс не може бути меншим ніж 0!", "error");
      return;
    }
    setUpdatingId(userId);
    try {
      await updateUserASKIBalance(userId, newBalance);
      
      // Update local state roster list
      setUsers(prev => prev.map(u => u.uid === userId ? { ...u, balanceASKI: newBalance } : u));
      
      // If updating chosen selected user
      if (selectedUser && selectedUser.uid === userId) {
        setSelectedUser(prev => prev ? { ...prev, balanceASKI: newBalance } : null);
      }

      // If updating ourselves, notify parent structure
      if (userId === adminProfile.uid || userId === "admin-user") {
        onSelfBalanceUpdated(newBalance);
      }

      onNotify("Баланс гравця успішно оновлено!", "success");
    } catch (err) {
      console.error(err);
      onNotify("Помилка під час зміни балансу в хмарі.", "error");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleSwitchEditingVoicePack = (packId: string) => {
    // 1. Save current scratchpad voiceUrls into local config.voicePacks for the previously selected pack
    const packs = config.voicePacks || [];
    const updatedPacks = packs.map((p: any) => {
      if (p.id === selectedEditingVoicePackId) {
        return { ...p, voiceUrls: voiceUrls };
      }
      return p;
    });
    
    // 2. Load the newly selected pack's voice urls into our scratchpad state
    const newPack = updatedPacks.find((p: any) => p.id === packId);
    if (newPack) {
      setVoiceUrls({
        nextTurn: newPack.voiceUrls?.nextTurn || "",
        rollDice: newPack.voiceUrls?.rollDice || "",
        dealTaken: newPack.voiceUrls?.dealTaken || "",
        bankruptcy: newPack.voiceUrls?.bankruptcy || "",
        payday: newPack.voiceUrls?.payday || "",
        cardDrawn: newPack.voiceUrls?.cardDrawn || "",
        fastTrack: newPack.voiceUrls?.fastTrack || "",
        winner: newPack.voiceUrls?.winner || "",
        modIntro: newPack.voiceUrls?.modIntro || "",
        modPositive: newPack.voiceUrls?.modPositive || "",
        modCrisis: newPack.voiceUrls?.modCrisis || "",
        modThinking: newPack.voiceUrls?.modThinking || "",
        modSuccess: newPack.voiceUrls?.modSuccess || "",
        modError: newPack.voiceUrls?.modError || "",
        modFinal: newPack.voiceUrls?.modFinal || ""
      });
    }
    
    setConfig((prev: any) => ({ ...prev, voicePacks: updatedPacks }));
    setSelectedEditingVoicePackId(packId);
  };

  const handleAddNewVoicePack = () => {
    const trimmed = newVoicePackName.trim();
    if (!trimmed) {
      onNotify("Введіть назву для нового голосу.", "error");
      return;
    }
    
    const packs = config.voicePacks || [];
    if (packs.some((p: any) => p.name.toLowerCase() === trimmed.toLowerCase())) {
      onNotify("Голос з такою назвою вже існує.", "error");
      return;
    }
    
    const newId = "voice-pack-" + Date.now();
    const newPack = {
      id: newId,
      name: trimmed,
      voiceUrls: {
        nextTurn: "",
        rollDice: "",
        dealTaken: "",
        bankruptcy: "",
        payday: "",
        cardDrawn: "",
        fastTrack: "",
        winner: "",
        modIntro: "",
        modPositive: "",
        modCrisis: "",
        modThinking: "",
        modSuccess: "",
        modError: "",
        modFinal: ""
      }
    };
    
    // Save current scratchpad before switching
    const updatedPacks = packs.map((p: any) => {
      if (p.id === selectedEditingVoicePackId) {
        return { ...p, voiceUrls: voiceUrls };
      }
      return p;
    });
    
    const nextPacks = [...updatedPacks, newPack];
    setConfig((prev: any) => ({ ...prev, voicePacks: nextPacks }));
    setNewVoicePackName("");
    setSelectedEditingVoicePackId(newId);
    setVoiceUrls({
      nextTurn: "",
      rollDice: "",
      dealTaken: "",
      bankruptcy: "",
      payday: "",
      cardDrawn: "",
      fastTrack: "",
      winner: "",
      modIntro: "",
      modPositive: "",
      modCrisis: "",
      modThinking: "",
      modSuccess: "",
      modError: "",
      modFinal: ""
    });
    onNotify(`Голосову озвучку "${trimmed}" було занесено в список! Вкажіть для неї аудіопосилання або завантажте MP3/WAV файли подій.`, "success");
  };

  const handleDeleteVoicePack = (packId: string) => {
    if (packId === "voice-anzhelika" || packId === "voice-denys") {
      onNotify("Не можна видаляти стандартні системні голоси.", "error");
      return;
    }
    
    const packs = config.voicePacks || [];
    const nextPacks = packs.filter((p: any) => p.id !== packId);
    
    // Switch editing back to default
    setSelectedEditingVoicePackId("voice-anzhelika");
    const anzhelikaPack = nextPacks.find((p: any) => p.id === "voice-anzhelika");
    if (anzhelikaPack) {
      setVoiceUrls({
        nextTurn: anzhelikaPack.voiceUrls?.nextTurn || "",
        rollDice: anzhelikaPack.voiceUrls?.rollDice || "",
        dealTaken: anzhelikaPack.voiceUrls?.dealTaken || "",
        bankruptcy: anzhelikaPack.voiceUrls?.bankruptcy || "",
        payday: anzhelikaPack.voiceUrls?.payday || "",
        cardDrawn: anzhelikaPack.voiceUrls?.cardDrawn || "",
        fastTrack: anzhelikaPack.voiceUrls?.fastTrack || "",
        winner: anzhelikaPack.voiceUrls?.winner || ""
      });
    }
    
    let activeId = config.activeVoicePackId;
    if (activeId === packId) {
      activeId = "voice-anzhelika";
    }
    
    setConfig((prev: any) => ({ ...prev, voicePacks: nextPacks, activeVoicePackId: activeId }));
    onNotify("Голосову озвучку успішно видалено.", "success");
  };

  const handleSaveConfig = async () => {
    try {
      const { saveGeneralConfig } = await import("../firebase");
      
      const packs = config.voicePacks || [];
      const updatedPacks = packs.map((p: any) => {
        if (p.id === selectedEditingVoicePackId) {
          return { ...p, voiceUrls: voiceUrls };
        }
        return p;
      });
      
      const updated = {
        ...config,
        logoUrl: logoInput,
        voicePacks: updatedPacks,
        voiceUrls: voiceUrls // Legacy support
      };
      
      await saveGeneralConfig(updated);
      setConfig(updated);
      onNotify("Конфігурацію мультимедіа та голосових паків успішно збережено на сервері! 💾", "success");
    } catch (err) {
      console.error(err);
      onNotify("Не вдалося зберегти конфігурацію.", "error");
    }
  };

  const handleAddVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!videoTitle.trim()) return;
    if (!videoIsPreview && !videoUrl.trim()) {
      onNotify("Вкажіть посилання на відео або виберіть 'Тільки прев'ю'", "error");
      return;
    }
    try {
      const { saveGeneralConfig } = await import("../firebase");
      
      const financialThumbnails = [
        "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=600&auto=format&fit=crop&q=60",
        "https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?w=600&auto=format&fit=crop&q=60",
        "https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=600&auto=format&fit=crop&q=60",
        "https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=600&auto=format&fit=crop&q=60",
        "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=600&auto=format&fit=crop&q=60",
        "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600&auto=format&fit=crop&q=60"
      ];
      const randomThumbnail = financialThumbnails[Math.floor(Math.random() * financialThumbnails.length)];

      const newVideo = {
        id: "video_" + Math.floor(Math.random() * 900000 + 100000),
        title: videoTitle.trim(),
        embedUrl: videoIsPreview ? "" : videoUrl.trim(),
        duration: videoIsPreview ? 0 : 30,
        askiReward: parseInt(videoReward, 10) || 10,
        thumbnail: randomThumbnail,
        advisorQuote: videoAdvisorQuote.trim() || "Ознайомчий преміум-урок для майбутніх інвесторів та мільйонерів.",
        isPreview: !!videoIsPreview
      };

      const updatedLessons = [...(config.videoLessons || []), newVideo];
      const updated = {
        ...config,
        videoLessons: updatedLessons
      };
      await saveGeneralConfig(updated);
      setConfig(updated);
      setVideoTitle("");
      setVideoUrl("");
      setVideoAdvisorQuote("");
      setVideoIsPreview(false);
      onNotify("Відео-урок успішно додано!", "success");
    } catch (err) {
      console.error(err);
      onNotify("Не вдалося додати відео-урок.", "error");
    }
  };

  const handleDeleteVideo = async (videoId: string) => {
    try {
      const { saveGeneralConfig } = await import("../firebase");
      const updatedLessons = (config.videoLessons || []).filter((v: any) => v.id !== videoId);
      const updated = {
        ...config,
        videoLessons: updatedLessons
      };
      await saveGeneralConfig(updated);
      setConfig(updated);
      onNotify("Відео-урок успішно видалено!", "success");
    } catch (err) {
      console.error(err);
      onNotify("Не вдалося видалити відео-урок.", "error");
    }
  };

  const filteredUsers = users.filter((u) => {
    if (!u) return false;
    const term = searchQuery.toLowerCase();
    const name = (u.displayName || "").toLowerCase();
    const id = (u.uid || "").toLowerCase();
    return name.includes(term) || id.includes(term);
  });

  const totalCirculation = users.reduce((acc, curr) => acc + (curr ? (curr.balanceASKI || 0) : 0), 0);
  const avgBalance = users.length > 0 ? Math.round(totalCirculation / users.length) : 0;

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* Header Info */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ShieldAlert className="text-emerald-400 w-5 h-5 animate-pulse" />
          <h3 className="font-black text-slate-100 font-display text-sm tracking-wide uppercase">🔐 Панель Адміністратора</h3>
        </div>
        <button
          onClick={fetchUsers}
          disabled={loading}
          className="p-1.5 bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-400 hover:text-white rounded-lg flex items-center gap-1 text-[10px] uppercase font-mono tracking-wider transition-colors cursor-pointer"
        >
          <RefreshCw className={`w-3 h-3 ${loading ? "animate-spin text-emerald-400" : ""}`} />
          Оновити
        </button>
      </div>

      {/* Aggregate Cloud Analytics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 font-mono">
        <div className="bg-slate-950 p-4 border border-slate-900 rounded-xl relative overflow-hidden">
          <div className="absolute top-1 right-1 opacity-5">
            <Database className="w-16 h-16" />
          </div>
          <p className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">Зареєстровані Гравці</p>
          <p className="text-xl font-bold font-mono text-white mt-1">{users.length}</p>
        </div>
        <div className="bg-slate-950 p-4 border border-slate-900 rounded-xl relative overflow-hidden">
          <div className="absolute top-1 right-1 opacity-5">
            <Coins className="w-16 h-16" />
          </div>
          <p className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">ASKI в Обігу (Усього)</p>
          <p className="text-xl font-bold font-mono text-yellow-500 mt-1">{totalCirculation} ASKI</p>
        </div>
        <div className="bg-slate-950 p-4 border border-slate-900 rounded-xl relative overflow-hidden">
          <div className="absolute top-1 right-1 opacity-5">
            <ArrowUpDown className="w-16 h-16" />
          </div>
          <p className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">Середній Баланс Громадянина</p>
          <p className="text-xl font-bold font-mono text-emerald-450 mt-1">{avgBalance} ASKI</p>
        </div>
      </div>

      {/* Quick Player Balance Tools */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        
        {/* Left Search List */}
        <div className="md:col-span-7 bg-slate-950 border border-slate-900 rounded-2xl p-4 flex flex-col gap-4">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-550 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Пошук гравця за ім'ям або UID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-900 border border-slate-850 rounded-xl pl-9 pr-4 py-2.5 text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-emerald-500/30"
            />
          </div>

          <p className="text-[9px] text-slate-500 uppercase tracking-wider font-mono font-bold">Оберіть користувача зі списку:</p>
          
          <div className="space-y-1.5 max-h-80 overflow-y-auto pr-1">
            {filteredUsers.length === 0 ? (
              <p className="text-slate-600 text-xs font-mono py-4 text-center">Користувачів не знайдено.</p>
            ) : (
              filteredUsers.map((u) => {
                const isSelected = selectedUser?.uid === u.uid;
                return (
                  <button
                    key={u.uid}
                    onClick={() => {
                      setSelectedUser(u);
                      setAmountInput(String(u.balanceASKI || 0));
                    }}
                    className={`w-full p-3 rounded-xl border text-left flex items-center justify-between transition-all cursor-pointer ${
                      isSelected
                        ? "bg-slate-900 border-emerald-500/40 text-white"
                        : "bg-slate-900/40 border-slate-900/60 hover:border-slate-850 text-slate-300"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img
                        src={u.photoURL || `https://api.dicebear.com/7.x/bottts/svg?seed=${u.uid}`}
                        alt={u.displayName}
                        className="w-7 h-7 rounded-full bg-slate-950 border border-slate-800 shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="font-bold text-xs truncate uppercase tracking-widest flex items-center gap-1.5 text-slate-200">
                          {u.displayName || "Без імені"}
                          {u.isModerator && (
                            <span className="text-[7.5px] bg-sky-500/10 text-sky-400 border border-sky-500/20 px-1.2 py-0.5 rounded font-black tracking-widest uppercase shrink-0">
                              🛡️ Модер
                            </span>
                          )}
                          {u.isTrainer && (
                            <span className="text-[7.5px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-1.2 py-0.5 rounded font-black tracking-widest uppercase shrink-0">
                              💼 Тренер
                            </span>
                          )}
                        </p>
                        <p className="text-[9px] text-slate-500 font-mono truncate">UID: {u.uid || "Невідомий"}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 font-mono text-xs font-bold text-yellow-500">
                      <Coins className="w-3.5 h-3.5" />
                      <span>{u.balanceASKI} ASKI</span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right Distribution Panel */}
        <div className="md:col-span-5 bg-slate-950 border border-slate-900 rounded-2xl p-5 space-y-4">
          <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider font-mono">Розподільник Валюти</p>
          
          {selectedUser ? (
            <div className="space-y-4 animate-fade-in">
              <div className="p-3 bg-slate-900 rounded-xl border border-slate-850/60 flex items-center gap-3">
                <img
                  src={selectedUser.photoURL}
                  alt={selectedUser.displayName}
                  className="w-9 h-9 rounded-full bg-slate-950 border border-slate-800"
                />
                <div className="min-w-0">
                  <p className="text-bold text-xs text-white uppercase tracking-wide">{selectedUser.displayName}</p>
                  <p className="text-[9px] text-slate-400 font-mono">Баланс: {selectedUser.balanceASKI} ASKI</p>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="space-y-2">
                <p className="text-[9px] text-slate-550 uppercase font-mono font-bold block">Швидкі гранти (Подарунок)</p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => handleUpdateBalance(selectedUser.uid, (selectedUser.balanceASKI || 0) + 100)}
                    disabled={updatingId !== null}
                    className="py-2.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 hover:border-emerald-500/30 font-bold text-xs rounded-xl cursor-pointer transition-colors"
                  >
                    +100 ASKI
                  </button>
                  <button
                    onClick={() => handleUpdateBalance(selectedUser.uid, (selectedUser.balanceASKI || 0) + 500)}
                    disabled={updatingId !== null}
                    className="py-2.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-410 border border-emerald-500/20 hover:border-emerald-500/30 font-bold text-xs rounded-xl cursor-pointer transition-colors"
                  >
                    +500 ASKI
                  </button>
                  <button
                    onClick={() => handleUpdateBalance(selectedUser.uid, Math.max(0, (selectedUser.balanceASKI || 0) - 200))}
                    disabled={updatingId !== null}
                    className="py-2.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-450 border border-rose-500/20 hover:border-rose-505 font-bold text-xs rounded-xl cursor-pointer transition-colors"
                  >
                    -200 ASKI
                  </button>
                  <button
                    onClick={() => handleUpdateBalance(selectedUser.uid, Math.max(0, (selectedUser.balanceASKI || 0) - 1000))}
                    disabled={updatingId !== null}
                    className="py-2.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-455 text-rose-450 border border-rose-500/20 hover:border-rose-505 font-bold text-xs rounded-xl cursor-pointer transition-colors"
                  >
                    -1000 ASKI
                  </button>
                </div>
              </div>

              {/* Set Manual Value */}
              <div className="space-y-2 border-t border-slate-900 pt-3">
                <span className="text-[9px] text-slate-550 uppercase font-mono font-bold block">Клавіатурний ввід суми</span>
                <div className="flex gap-2">
                  <input
                    type="number"
                    placeholder="Вкажіть суму"
                    value={amountInput}
                    onChange={(e) => setAmountInput(e.target.value)}
                    className="flex-grow bg-slate-900 border border-slate-850 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-emerald-500/30 font-mono font-bold text-center h-10"
                  />
                  <button
                    onClick={() => {
                      const val = parseInt(amountInput, 10);
                      if (isNaN(val)) {
                        onNotify("Введіть коректне число!", "error");
                        return;
                      }
                      handleUpdateBalance(selectedUser.uid, val);
                    }}
                    disabled={updatingId !== null}
                    className="px-4 bg-emerald-500 text-slate-950 font-black text-xs uppercase tracking-wider rounded-xl cursor-pointer hover:bg-emerald-400 flex items-center gap-1 shrink-0 h-10"
                  >
                    <Check className="w-3.5 h-3.5" /> Встановити
                  </button>
                </div>
              </div>

              {/* Set Trainer & Moderator Status Toggle */}
              <div className="space-y-2 border-t border-slate-900 pt-3">
                <span className="text-[9px] text-slate-555 uppercase font-mono font-bold block text-slate-400">Призначення ролей та адміністрування</span>
                <div className="grid grid-cols-1 gap-2">
                  <button
                    onClick={async () => {
                      const nextModState = !selectedUser.isModerator;
                      setUpdatingId(selectedUser.uid);
                      try {
                        await updateUserModeratorStatus(selectedUser.uid, nextModState);
                        setUsers(prev => prev.map(u => u.uid === selectedUser.uid ? { ...u, isModerator: nextModState } : u));
                        setSelectedUser(prev => prev ? { ...prev, isModerator: nextModState } : null);
                        onNotify(`Статус модератора для ${selectedUser.displayName} змінено на ${nextModState ? "АКТИВНО" : "ВИМКНЕНО"}!`, "success");
                      } catch (err) {
                        onNotify("Не вдалося оновити роль модератора.", "error");
                      } finally {
                        setUpdatingId(null);
                      }
                    }}
                    disabled={updatingId !== null}
                    className={`w-full py-2 bg-gradient-to-r ${
                      selectedUser.isModerator
                        ? "from-rose-500/10 to-rose-600/10 border-rose-500/30 text-rose-450"
                        : "from-sky-500/10 to-indigo-500/10 border-slate-800 hover:border-slate-750 text-sky-400"
                    } border text-[11px] font-black uppercase tracking-wider rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2`}
                  >
                    🛡️ {selectedUser.isModerator ? "Забрати роль Модератора" : "Надати роль Модератора"}
                  </button>

                  <button
                    onClick={async () => {
                      const nextTrainerState = !selectedUser.isTrainer;
                      setUpdatingId(selectedUser.uid);
                      try {
                        const { updateUserTrainerStatus } = await import("../firebase");
                        await updateUserTrainerStatus(selectedUser.uid, nextTrainerState);
                        setUsers(prev => prev.map(u => u.uid === selectedUser.uid ? { ...u, isTrainer: nextTrainerState } : u));
                        setSelectedUser(prev => prev ? { ...prev, isTrainer: nextTrainerState } : null);
                        onNotify(`Статус Тренера для ${selectedUser.displayName} змінено на ${nextTrainerState ? "АКТИВНО" : "ВИМКНЕНО"}!`, "success");
                      } catch (err) {
                        onNotify("Не вдалося оновити статус Тренера.", "error");
                      } finally {
                        setUpdatingId(null);
                      }
                    }}
                    disabled={updatingId !== null}
                    className={`w-full py-2 bg-gradient-to-r ${
                      selectedUser.isTrainer
                        ? "from-emerald-500/10 to-teal-500/10 border-emerald-500/30 text-emerald-405"
                        : "from-amber-500/10 to-orange-500/10 border-slate-800 hover:border-slate-750 text-amber-400"
                    } border text-[11px] font-black uppercase tracking-wider rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2`}
                  >
                    💼 {selectedUser.isTrainer ? "Забрати статус Тренера" : "Надати статус Тренера"}
                  </button>
                </div>
              </div>

              <div className="p-3 bg-indigo-500/5 rounded-xl border border-indigo-500/10 text-[10px] text-indigo-400 flex items-center gap-2">
                <Gift className="w-4 h-4 text-emerald-450 shrink-0" />
                <p>
                  Вибраний користувач автоматично отримає загіфтовану суму ASKI в хмарному сховищі.
                </p>
              </div>
            </div>
          ) : (
            <div className="text-center py-10 space-y-2 text-slate-650 animate-fade-in">
              <span className="text-2xl block">👆</span>
              <p className="text-xs font-mono">Оберіть будь-якого гравця ліворуч для нарахування чи регулювання валюти.</p>
            </div>
          )}

        </div>

      </div>

      {/* ADDITIONAL ADMIN MODULES (Row 3: Portal Settings & Audio and Videos) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8 font-sans">
        
        {/* Module A: Logo and Voice Hosting settings */}
        <div className="bg-slate-950 border border-slate-900 rounded-2xl p-5 space-y-4">
          <div className="flex items-center gap-2">
            <span className="text-lg">⚙️</span>
            <div>
              <p className="text-xs font-black text-white uppercase tracking-wide">Параметри Платформи & Медіа</p>
              <p className="text-[10px] text-slate-500 font-mono">Завантаження логотипів та звукових реплік</p>
            </div>
          </div>

          <div className="space-y-3.5 pt-2">
            <div>
              <label className="block text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-1 font-mono">
                Аватар / URL-Посилання на Логотип Сайту (замість букви А)
              </label>
              <input
                type="text"
                placeholder="https://example.com/logo.png"
                value={logoInput}
                onChange={(e) => setLogoInput(e.target.value)}
                className="w-full bg-slate-900 border border-slate-850 rounded-xl px-3 py-2 text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-emerald-500/30 font-mono text-[11px]"
              />
            </div>

            {/* Voice Packs Manager */}
            <div className="bg-slate-900/30 border border-slate-850/40 p-4 rounded-xl space-y-3.5 border-t border-slate-900">
              <p className="text-[10px] uppercase font-black tracking-widest text-[#22c55e] font-mono flex items-center gap-1.5">
                <span>🎤</span> Керування Голосовими Паками (Озвучкою)
              </p>
              
              {/* Dropdown to select system active pack */}
              <div>
                <label className="block text-[9.5px] uppercase font-bold text-slate-450 mb-1 font-mono">
                  Активний Голос Системи за замовчуванням:
                </label>
                <select
                  value={config.activeVoicePackId || "voice-anzhelika"}
                  onChange={(e) => setConfig((prev: any) => ({ ...prev, activeVoicePackId: e.target.value }))}
                  className="w-full bg-slate-950 border border-slate-850 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 font-medium cursor-pointer focus:outline-none"
                >
                  {(config.voicePacks || []).map((pack: any) => (
                    <option key={pack.id} value={pack.id}>
                      {pack.name} {pack.id === (config.activeVoicePackId || "voice-anzhelika") ? "(Поточний активний)" : ""}
                    </option>
                  ))}
                </select>
              </div>

              {/* Selector for which pack to edit */}
              <div className="grid grid-cols-3 items-center gap-2">
                <div className="col-span-2">
                  <label className="block text-[9.5px] uppercase font-bold text-slate-450 mb-1 font-mono">
                    Редагувати Звуки Голосу:
                  </label>
                  <select
                    value={selectedEditingVoicePackId}
                    onChange={(e) => handleSwitchEditingVoicePack(e.target.value)}
                    className="w-full bg-[#1e293b] border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 font-bold cursor-pointer focus:outline-none"
                  >
                    {(config.voicePacks || []).map((pack: any) => (
                      <option key={pack.id} value={pack.id}>
                        {pack.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="pt-4 text-right">
                  {selectedEditingVoicePackId !== "voice-anzhelika" && selectedEditingVoicePackId !== "voice-denys" && (
                    <button
                      type="button"
                      onClick={() => handleDeleteVoicePack(selectedEditingVoicePackId)}
                      className="px-2 py-1.5 bg-rose-500/10 hover:bg-rose-550/20 text-rose-400 border border-rose-500/20 rounded-lg text-[9px] font-bold cursor-pointer transition-colors"
                    >
                      🗑️ Видалити Пак
                    </button>
                  )}
                </div>
              </div>

              {/* Add New Voice Pack tool */}
              <div className="border-t border-slate-900/60 pt-2.5 space-y-2">
                <p className="text-[9.5px] uppercase font-bold text-slate-450 font-mono">
                  ➕ Додати новий Голос подій (напр. "Чоловічий - Денис"):
                </p>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Назва голосу (напр., Чоловічий - Денис)"
                    value={newVoicePackName}
                    onChange={(e) => setNewVoicePackName(e.target.value)}
                    className="flex-grow bg-slate-950 border border-slate-850 rounded-lg px-2.5 py-1 text-[10.5px] text-slate-350 focus:outline-none placeholder-slate-600"
                  />
                  <button
                    type="button"
                    onClick={handleAddNewVoicePack}
                    className="px-3 py-1 bg-emerald-500 text-slate-950 hover:bg-emerald-400 text-[10px] font-bold rounded-lg cursor-pointer transition-colors shrink-0"
                  >
                    Додати
                  </button>
                </div>
              </div>
            </div>

            {/* Comprehensive Multi-Event Audio Configurator */}
            <div className="space-y-4 pt-2 border-t border-slate-900">
              <p className="text-[10px] uppercase font-black tracking-widest text-[#22c55e] font-mono flex items-center gap-1.5">
                <span>🔊</span> Налаштування реплік озвучки для: <span className="text-white italic bg-[#1e293b] px-2 py-0.5 rounded">{(config.voicePacks || []).find((p: any) => p.id === selectedEditingVoicePackId)?.name || "вибраного голосу"}</span>
              </p>
              
              <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
                {Object.entries(EVENT_TYPES).map(([key, ev]) => {
                  const currentUrl = voiceUrls[key] || "";
                  const isBase64 = currentUrl.startsWith("data:");
                  
                  return (
                    <div key={key} className="p-3 bg-slate-900/40 border border-slate-850/60 rounded-xl space-y-2 text-left">
                      <div className="flex justify-between items-start gap-2">
                        <div>
                          <p className="text-[11px] font-bold text-white uppercase tracking-wide">{ev.label}</p>
                          <p className="text-[9.5px] text-slate-550 leading-tight">{ev.desc}</p>
                        </div>
                        {currentUrl && (
                          <button
                            type="button"
                            onClick={() => {
                              try {
                                audioQueue.enqueueAudio(currentUrl, 0.8);
                                onNotify("Звук додано в чергу відтворення ▶️", "info");
                              } catch (e) {
                                onNotify("Некоректний аудіо-файл", "error");
                              }
                            }}
                            className="px-2 py-0.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 rounded text-[9.5px] font-bold cursor-pointer transition-colors shrink-0"
                            title="Прослухати звук"
                          >
                            ▶️ Тест
                          </button>
                        )}
                      </div>

                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder={isBase64 ? "Файл завантажено локально (в Base64 форматі)..." : "Посиляння на MP3 (https://...)"}
                          value={isBase64 ? "⚡ Автозавантажений MP3 / WAV файл (Base64)" : currentUrl}
                          onChange={(e) => {
                            const val = e.target.value;
                            setVoiceUrls(prev => ({ ...prev, [key]: val }));
                          }}
                          className="flex-grow bg-slate-950 border border-slate-850/70 rounded-lg px-2.5 py-1 text-[10.5px] text-slate-350 focus:outline-none font-mono"
                          disabled={isBase64}
                        />

                        {recordingKey === key ? (
                          <button
                            type="button"
                            onClick={stopVoiceRecording}
                            className="px-2.5 py-1 bg-red-600 hover:bg-red-500 text-white text-[9.5px] font-bold rounded-lg cursor-pointer transition-colors shrink-0 flex items-center justify-center gap-1 font-mono animate-pulse"
                          >
                            <Square className="w-3 h-3 text-white fill-current" />
                            <span>Стоп</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => startVoiceRecording(key)}
                            disabled={recordingKey !== null}
                            className={`px-2.5 py-1 ${recordingKey !== null ? "opacity-30 cursor-not-allowed" : "bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20"} text-[9.5px] font-bold rounded-lg cursor-pointer transition-colors shrink-0 flex items-center justify-center gap-1 font-mono`}
                            title="Записати свій голос через мікрофон"
                          >
                            <Mic className="w-3 h-3" />
                            <span>Запис</span>
                          </button>
                        )}

                        {isBase64 ? (
                          <button
                            type="button"
                            onClick={() => {
                              setVoiceUrls(prev => ({ ...prev, [key]: "" }));
                              onNotify("Локальне аудіо очищено. Тепер можна вставити URL посилання або записати знову.", "info");
                            }}
                            className="px-2 py-1 bg-rose-500/10 hover:bg-rose-500/20 text-rose-450 text-[9px] font-bold rounded-lg cursor-pointer transition-colors shrink-0 border border-rose-500/15"
                          >
                            Скинути
                          </button>
                        ) : (
                          <label className="px-2.5 py-1 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 border border-indigo-500/15 text-[9.5px] font-bold rounded-lg cursor-pointer transition-colors shrink-0 flex items-center justify-center font-mono select-none">
                            📂 Обзор
                            <input
                              type="file"
                              accept="audio/mp3, audio/mpeg, audio/wav, audio/ogg"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) {
                                  if (file.size > 2.5 * 1024 * 1024) {
                                    onNotify("Завеликий файл! Максимальний розмір 2.5MB для збереження в базі.", "error");
                                    return;
                                  }
                                  const reader = new FileReader();
                                  reader.onload = (loadEv) => {
                                    const base64 = loadEv.target?.result as string;
                                    setVoiceUrls(prev => ({ ...prev, [key]: base64 }));
                                    onNotify(`Успішно завантажено озвучку події "${ev.label}"!`, "success");
                                  };
                                  reader.readAsDataURL(file);
                                }
                              }}
                              className="hidden"
                            />
                          </label>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <button
              onClick={handleSaveConfig}
              className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs uppercase tracking-wider rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <span>💾 Зберегти Медіа Конфіг</span>
            </button>
          </div>
        </div>

        {/* Module B: Educational Video Manager (First-time education clips) */}
        <div className="bg-slate-950 border border-slate-900 rounded-2xl p-5 space-y-4">
          <div className="flex items-center gap-2">
            <span className="text-lg">🎬</span>
            <div>
              <p className="text-xs font-black text-white uppercase tracking-wide">Керування Відеонавчанням</p>
              <p className="text-[10px] text-slate-500 font-mono">Відео та винагороди перед початком гри</p>
            </div>
          </div>

          {/* Form to append video lesson */}
          <form onSubmit={handleAddVideo} className="bg-slate-900/30 p-3 rounded-xl border border-slate-850 space-y-2.5">
            <p className="text-[10px] text-slate-400 uppercase tracking-widest font-mono font-bold">Додати новий відео-урок</p>
            
            <div className="flex items-center gap-2 mb-1">
              <label className="flex items-center gap-1.5 select-none cursor-pointer">
                <input
                  type="checkbox"
                  checked={videoIsPreview}
                  onChange={(e) => setVideoIsPreview(e.target.checked)}
                  className="rounded border-slate-800 text-emerald-500 focus:ring-emerald-500 bg-slate-900 w-3.5 h-3.5 cursor-pointer"
                />
                <span className="text-[10px] font-mono text-emerald-400 font-bold uppercase tracking-wide">
                  ✨ Тільки прев'ю (візуальний демо-урок)
                </span>
              </label>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                placeholder="Назва уроку"
                value={videoTitle}
                onChange={(e) => setVideoTitle(e.target.value)}
                className="bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white placeholder-slate-650 focus:outline-none"
                required
              />
              <input
                type="text"
                placeholder={videoIsPreview ? "Посилання не потрібне (прев'ю)" : "YouTube Embed URL (або mp4)"}
                value={videoUrl}
                disabled={videoIsPreview}
                onChange={(e) => setVideoUrl(e.target.value)}
                className="bg-slate-900 border border-slate-800 disabled:opacity-40 rounded-lg px-2.5 py-1.5 text-xs text-white placeholder-slate-650 focus:outline-none font-mono"
                required={!videoIsPreview}
              />
            </div>

            <div>
              <input
                type="text"
                placeholder="Цитата тренера / Пам'ятка-рада під відео"
                value={videoAdvisorQuote}
                onChange={(e) => setVideoAdvisorQuote(e.target.value)}
                className="bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white placeholder-slate-650 focus:outline-none w-full"
              />
            </div>

            <div className="flex justify-between items-center gap-2.5 pt-1">
              <div className="flex items-center gap-1.5 text-xs">
                <span className="text-[10px] text-slate-500 font-mono">Нагорода:</span>
                <select
                  value={videoReward}
                  onChange={(e) => setVideoReward(e.target.value)}
                  className="bg-slate-900 text-slate-200 border border-slate-850 rounded text-xs px-2 py-0.5"
                >
                  <option value="10">+10 ASKI</option>
                  <option value="20">+20 ASKI</option>
                  <option value="50">+50 ASKI</option>
                  <option value="100">+100 ASKI</option>
                  <option value="150">+150 ASKI</option>
                  <option value="200">+200 ASKI</option>
                </select>
              </div>
              <button
                type="submit"
                className="px-3.5 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-[10.5px] uppercase tracking-wider rounded-lg transition-all"
              >
                + Додати Відео
              </button>
            </div>
          </form>

          {/* Active educational video list display */}
          <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
            <p className="text-[9.5px] text-slate-550 uppercase font-mono font-bold">Діючі навчальні відео ({config.videoLessons?.length || 0}):</p>
            {(!config.videoLessons || config.videoLessons.length === 0) ? (
              <p className="text-[10.5px] text-slate-600 font-mono italic">База відео порожня.</p>
            ) : (
                config.videoLessons.map((v: any) => (
                <div key={v.id} className="p-2 bg-slate-900 border border-slate-850/60 rounded-xl flex items-center justify-between text-xs">
                  <div className="min-w-0 pr-2">
                    <div className="flex items-center gap-1.5">
                      <p className="font-bold text-white truncate text-[11px] uppercase">{v.title}</p>
                      {v.isPreview && (
                        <span className="bg-emerald-500/15 border border-emerald-500/30 text-[9px] text-emerald-400 px-1.5 py-0.2 rounded font-mono font-bold uppercase">
                          👁️ ПРЕВ'Ю
                        </span>
                      )}
                    </div>
                    <p className="text-[9.5px] text-slate-500 truncate font-mono">
                      Reward: <span className="text-yellow-500 font-bold">+{v.askiReward} ASKI</span> 
                      {!v.isPreview && ` • URL: ${v.embedUrl}`}
                    </p>
                  </div>
                  <button
                    onClick={() => handleDeleteVideo(v.id)}
                    className="p-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 rounded-lg text-[9px] uppercase font-mono tracking-wider transition-colors shrink-0"
                    title="Видалити"
                  >
                    🗑️
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

      {/* Module D: Soundboard for Curator Replicas */}
      <div className="bg-slate-950 border border-amber-500/30 rounded-3xl p-5 sm:p-6 mt-8 font-sans relative overflow-hidden">
        {/* Decorative gold background glow */}
        <div className="absolute top-0 right-0 w-48 h-48 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-900 pb-4 mb-5">
          <div className="flex items-center gap-2.5">
            <span className="text-2xl leading-none">🎙️</span>
            <div>
              <p className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-1.5 font-display">
                Пульт озвучення реплік куратора-ментора 
                <span className="text-[9px] text-amber-400 border border-amber-400/30 bg-amber-500/10 px-2 py-0.5 rounded-full uppercase font-mono font-bold">
                  Soundboard Pro
                </span>
              </p>
              <p className="text-[10px] text-slate-400 font-mono">
                Виберіть та відтворіть будь-яку фразу куратора за допомогою активного голосу системи
              </p>
            </div>
          </div>
          
          <button
            onClick={stopAllAudio}
            className="px-3.5 py-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 rounded-xl text-[10.5px] font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer transition-all shrink-0 font-mono"
            title="Очистити всю чергу і заглушити звук"
          >
            <VolumeX className="w-4 h-4" />
            Заглушити все (Mute)
          </button>
        </div>

        {/* Categories display */}
        <div className="space-y-6">
          {Object.entries({
            intro: { label: "🏁 Вітання на старті", color: "border-blue-500/20 text-blue-400 bg-blue-500/5" },
            positive: { label: "📈 Ринкові новини & Активи", color: "border-emerald-500/20 text-emerald-400 bg-emerald-500/5" },
            crisis: { label: "⚡ Кризи & Форс-мажори", color: "border-rose-500/20 text-rose-400 bg-rose-500/5" },
            thinking: { label: "⏳ Хвилина роздумів", color: "border-yellow-500/20 text-yellow-400 bg-yellow-500/5" },
            success: { label: "🎉 Вдала інвестиція & Успіх", color: "border-indigo-500/20 text-indigo-400 bg-indigo-500/5" },
            error: { label: "📉 Фінансовий прорахунок & Збиток", color: "border-rose-450/20 text-rose-350 bg-rose-450/5" },
            final: { label: "🏆 Фінал та Підсумки тренінгу", color: "border-purple-500/20 text-purple-400 bg-purple-500/5" },
          } as const).map(([catKey, cat]) => {
            const quotes = ADMIN_MODERATOR_QUOTES[catKey as keyof typeof ADMIN_MODERATOR_QUOTES] || [];
            return (
              <div key={catKey} className="border border-slate-900 rounded-2xl p-4 bg-slate-900/10 text-left">
                <p className={`text-[11px] font-mono font-black uppercase tracking-wider px-3 py-1 rounded-lg border w-fit ${cat.color} mb-3`}>
                  {cat.label}
                </p>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {quotes.map((quote, idx) => (
                    <div 
                      key={idx} 
                      className="bg-slate-900/45 hover:bg-slate-900/80 border border-slate-850/80 hover:border-slate-800 rounded-xl p-3 flex flex-col justify-between gap-3 group transition-all"
                    >
                      <p className="text-xs text-slate-350 font-sans leading-relaxed flex-1">
                        "{quote}"
                      </p>
                      
                      <button
                        onClick={() => playAdminReplica(quote, catKey)}
                        className="py-1.5 px-3 bg-slate-950 focus:bg-amber-500/15 focus:border-amber-500/30 hover:bg-slate-850 text-slate-300 hover:text-amber-400 rounded-lg border border-slate-800 text-[10.5px] font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                      >
                        <Volume2 className="w-3.5 h-3.5 text-amber-500 group-hover:animate-pulse" />
                        Озвучити репліку #{idx + 1}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Module C: Double-Stage QUIZ CERTIFICATIONS LOGS Dashboard */}
      <div className="bg-slate-950 border border-slate-900 rounded-3xl p-5 sm:p-6 mt-8 font-sans">
        <div className="flex items-center justify-between border-b border-slate-900 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <span className="text-xl">🏆</span>
            <div>
              <p className="text-sm font-black text-white uppercase tracking-wide">Логи фінансових опитувань та тестувань</p>
              <p className="text-[10px] text-slate-550 font-mono">Відображає кандидатів, які пройшли опитування перед початком гри</p>
            </div>
          </div>
          <button
            onClick={fetchAttemptsAndConfig}
            className="px-3 py-1 bg-slate-900 hover:bg-slate-850 text-slate-400 hover:text-white border border-slate-800 rounded-lg text-[9.5px] font-bold uppercase tracking-wider transition-colors font-mono cursor-pointer"
          >
            🔄 Оновити логи
          </button>
        </div>

        <div className="space-y-4 max-h-96 overflow-y-auto pr-1">
          {attempts.length === 0 ? (
            <div className="text-center py-8 text-slate-600 space-y-2">
              <p className="text-sm">Результатів тестувань ще немає.</p>
              <p className="text-[10px] font-mono uppercase tracking-wider text-slate-650">Пройдіть тест у два етапи на головній сторінці, щоб тут з'явилися логи!</p>
            </div>
          ) : (
            attempts.map((item) => {
              const dateStr = item.timestamp ? new Date(item.timestamp).toLocaleString("uk-UA") : "Невідомо";
              return (
                <div key={item.attemptId || Math.random()} className="p-4 bg-slate-900 border border-slate-850 rounded-2xl space-y-3">
                  {/* Ledger Header details */}
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b border-slate-850 pb-2">
                    <div>
                      <p className="font-bold text-slate-200 text-xs uppercase tracking-wide flex items-center gap-1.5">
                        👤 {item.displayName || "Anonymous Player"}
                        <span className="text-[9px] font-mono font-bold bg-slate-950 text-slate-400 border border-slate-850 px-2 py-0.5 rounded-full">
                          {item.email}
                        </span>
                      </p>
                      <p className="text-[10px] text-slate-500 font-mono">Час спроби: {dateStr}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono text-slate-400">Правильних відповідей:</span>
                      <span className="text-xs font-black font-mono px-2.5 py-1 bg-emerald-500/15 text-emerald-400 border border-emerald-500/25 rounded-md">
                        {item.score} / 26
                      </span>
                    </div>
                  </div>

                  {/* Stage-wise break down detail disclosure */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-[10.5px] leading-relaxed font-sans">
                    {/* Stage 1 answers checklist */}
                    <div className="p-3 bg-slate-950/50 rounded-xl border border-slate-850/40">
                      <p className="text-[9px] text-emerald-400 font-bold uppercase tracking-wider font-mono mb-2">Етап 1: Відповіді гравця</p>
                      <div className="max-h-32 overflow-y-auto space-y-1.5 pr-1 text-slate-400">
                        {item.answersStage1 && typeof item.answersStage1 === "object" ? (
                          Object.entries(item.answersStage1).map(([key, val]: any) => (
                            <p key={key} className="border-b border-slate-900 pb-1">
                              <strong>Запитання {key}:</strong> <span className="text-slate-300 italic">Обрано: {val}</span>
                            </p>
                          ))
                        ) : (
                          <span className="text-slate-500 font-mono italic">База відповідей відсутня.</span>
                        )}
                      </div>
                    </div>

                    {/* Stage 2 answers checklist */}
                    <div className="p-3 bg-slate-950/50 rounded-xl border border-slate-850/40">
                      <p className="text-[9px] text-teal-400 font-bold uppercase tracking-wider font-mono mb-2">Етап 2: Відповіді гравця</p>
                      <div className="max-h-32 overflow-y-auto space-y-1.5 pr-1 text-slate-400">
                        {item.answersStage2 && typeof item.answersStage2 === "object" ? (
                          Object.entries(item.answersStage2).map(([key, val]: any) => (
                            <p key={key} className="border-b border-slate-900 pb-1">
                              <strong>Запитання {key}:</strong> <span className="text-slate-300 italic">Обрано: {val}</span>
                            </p>
                          ))
                        ) : (
                          <span className="text-slate-500 font-mono italic">База відповідей відсутня.</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

    </div>
  );
}
