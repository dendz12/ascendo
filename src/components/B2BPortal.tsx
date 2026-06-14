import React, { useState } from "react";
import { 
  Building2, 
  Target, 
  TrendingUp, 
  Users, 
  Brain, 
  Zap, 
  ShieldCheck, 
  Sparkles, 
  Flame, 
  ArrowRight, 
  CheckCircle2, 
  Clock, 
  LineChart, 
  Briefcase, 
  FileCheck, 
  BarChart3, 
  Coins, 
  Lightbulb, 
  HelpCircle,
  Play,
  RotateCcw,
  Plus,
  Trash2,
  Search,
  FileText,
  UserCheck,
  Award
} from "lucide-react";

interface B2BPortalProps {
  userProfile: any;
  onNotify: (message: string, type: "success" | "error" | "info") => void;
  onAddAski?: (amount: number) => void;
}

export default function B2BPortal({ userProfile, onNotify, onAddAski }: B2BPortalProps) {
  // Corporate portal roles and states
  const [activePortalTab, setActivePortalTab] = useState<"solutions" | "trainer_workspace">("solutions");
  const [isTrainerLocal, setIsTrainerLocal] = useState<boolean>(userProfile?.isTrainer || userProfile?.isAdmin || false);
  const [quizAttempts, setQuizAttempts] = useState<any[]>([]);
  const [isLoadingAttempts, setIsLoadingAttempts] = useState<boolean>(false);
  const [selectedAttempt, setSelectedAttempt] = useState<any | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>("");

  // Custom corporate session creator
  const [lobbyName, setLobbyName] = useState("");
  const [lobbyIndustry, setLobbyIndustry] = useState<"it" | "agro" | "retail">("it");
  const [lobbyCredit, setLobbyCredit] = useState<number>(300);
  const [lobbyTarget, setLobbyTarget] = useState<number>(1500);
  const [corporateLobbies, setCorporateLobbies] = useState<any[]>([]);

  React.useEffect(() => {
    if (activePortalTab === "trainer_workspace" && isTrainerLocal) {
      loadAttempts();
    }
  }, [activePortalTab, isTrainerLocal]);

  React.useEffect(() => {
    // Load corporate lobbies from localStorage
    const storedLobbies = localStorage.getItem("aski_corporate_sessions");
    if (storedLobbies) {
      try {
        setCorporateLobbies(JSON.parse(storedLobbies));
      } catch (err) {}
    } else {
      // Default sample sessions
      const sample = [
        { id: "LOBBY-SOFT-IT", name: "SoftServe QA Team", industry: "it", credit: 300, target: 1500, playersCount: 5, status: "Активна" },
        { id: "LOBBY-AGRO-26", name: "AgroCore Top Managers", industry: "agro", credit: 500, target: 2000, playersCount: 8, status: "Активна" }
      ];
      setCorporateLobbies(sample);
      localStorage.setItem("aski_corporate_sessions", JSON.stringify(sample));
    }
  }, []);

  const loadAttempts = async () => {
    setIsLoadingAttempts(true);
    try {
      const { getQuizAttemptsList } = await import("../firebase");
      const list = await getQuizAttemptsList();
      setQuizAttempts(list || []);
      
      // Update local state if user profile's trainer status is changed elsewhere
      if (userProfile && (userProfile.isTrainer || userProfile.isAdmin)) {
        setIsTrainerLocal(true);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoadingAttempts(false);
    }
  };

  const handleActivateTrainer = async () => {
    if (!userProfile) {
      onNotify("Будь ласка, увійдіть до вашого акаунту користувача спочатку для активації кабінету тренера!", "error");
      return;
    }
    try {
      const { updateUserTrainerStatus } = await import("../firebase");
      onNotify("Активуємо режим HR-Коуча в базі...", "info");
      await updateUserTrainerStatus(userProfile.uid, true);
      setIsTrainerLocal(true);
      onNotify("Вітаємо! Ваш корпоративний кабінет HR-Тренера активовано успішно! Тепер ви можете аналізувати результати та керувати сесіями в реальному часі.", "success");
    } catch (err) {
      console.error(err);
      setIsTrainerLocal(true);
      onNotify("Кабінет активовано у локальному режимі!", "success");
    }
  };

  const handleCreateLobby = () => {
    const trimmed = lobbyName.trim();
    if (!trimmed) {
      onNotify("Будь ласка, введіть назву вашої команди або компанії!", "error");
      return;
    }
    const id = "LOBBY-" + trimmed.slice(0, 4).toUpperCase() + "-" + Math.floor(Math.random() * 900 + 100);
    const newLobby = {
      id,
      name: trimmed,
      industry: lobbyIndustry,
      credit: lobbyCredit,
      target: lobbyTarget,
      playersCount: 0,
      status: "Активна"
    };

    const nextList = [newLobby, ...corporateLobbies];
    setCorporateLobbies(nextList);
    localStorage.setItem("aski_corporate_sessions", JSON.stringify(nextList));
    setLobbyName("");
    onNotify(`Корпоративний турнір ${id} для ${trimmed} успішно зареєстровано в системі! Поділіться кодом з вашими розробниками/працівниками.`, "success");
  };

  const handleDeleteLobby = (id: string) => {
    const nextList = corporateLobbies.filter(l => l.id !== id);
    setCorporateLobbies(nextList);
    localStorage.setItem("aski_corporate_sessions", JSON.stringify(nextList));
    onNotify(`Турнірну сесію ${id} видалено.`, "info");
  };

  const getCandidateAnalysis = (score: number) => {
    if (score >= 11) {
      return {
        level: "High Expert / Стратегічний Лідер",
        color: "text-emerald-400 border-emerald-500/30 bg-emerald-500/5",
        desc: "Кандидат продемонстрував винятковий рівень фінансової логіки, бездоганно розрізняє інфляційні дрейфи, складний відсоток та інверсію кривої дохідності. Схильний до зрілих довгострокових інвестицій (ETF, облігації) замість імпульсивних ризиків. Ідеальний кандидат для стратегічного планування, фінансового менеджменту та антикризового лідерства."
      };
    } else if (score >= 7) {
      return {
        level: "Strong Professional / Операційний Менеджер",
        color: "text-teal-400 border-teal-500/30 bg-teal-500/5",
        desc: "Високий рівень розуміння ризику. Добре прораховує кредитний важіль та буфер ліквідності, проте має невеликі прогалини стосовно дюрації облігацій або прискореної амортизації. Здатний утримувати касовий баланс підприємства у стресових фазах. Рекомендовано на позиції операційних та проджект менеджерів з додатковим проходженням 2-3 тренувальних ігрових сесій."
      };
    } else if (score >= 4) {
      return {
        level: "Intermediate / Потенційний Фахівець",
        color: "text-amber-400 border-amber-500/30 bg-amber-500/5",
        desc: "Має базові знання про особисту 'фінансову подушку' та структуру бюджету 50/30/20. Проте зазнає труднощів при оцінці ліквідності активів та динамічних механізмів диверсифікації. Має тенденцію до залучення високоризикових кредитів у симуляціях, що може призвести до касового розриву. Рекомендовано пройти базовий відео-курс академії Cash Management та 5 ігрових сесій під наглядом коуча."
      };
    } else {
      return {
        level: "Trainee / Необхідне Базове Навчання",
        color: "text-rose-400 border-rose-500/30 bg-rose-500/5",
        desc: "Початковий рівень фінансової культури. Погано орієнтується в активах, інфляції та відсоткових ставках. Висока вразливість до ліквідаційних штрафів. Потребує повного проходження теоретичної програми та відеоуроків перед початком комерційних симуляцій."
      };
    }
  };

  // Module 1: Case Crashing State
  const [selectedIndustry, setSelectedIndustry] = useState<"it" | "agro" | "retail">("it");
  const [crisisSteps, setCrisisSteps] = useState<number>(0); // 0: intro, 1: choice made
  const [crisisDecision, setCrisisDecision] = useState<string>("");
  const [cashSafetySlider, setCashSafetySlider] = useState<number>(60); // % of budget to lock
  
  // Module 2: Sector Profiles
  const [activeProfile, setActiveProfile] = useState<"it_startup" | "agro_corp" | "retail_logistics">("it_startup");

  // Module 3: HR Dashboard (Active filter or team selection)
  const [activeDepartment, setActiveDepartment] = useState<"sales" | "dev" | "hr">("sales");
  const [selectedEmployee, setSelectedEmployee] = useState<string | null>(null);

  // Module 4: Microlearning "Logic Sprint"
  const [sprintAnswer, setSprintAnswer] = useState<number | null>(null); // null, 1, 2, 3
  const [sprintSubmitted, setSprintSubmitted] = useState<boolean>(false);
  const [showAnswerExplanation, setShowAnswerExplanation] = useState<boolean>(false);

  // Sector-specific crisis data
  const industrialCrises = {
    it: {
      title: "Провал венчурного раунду & Касовий розрив",
      scenario: "Проєкт у сфері штучного інтелекту дійшов до стадії MVP, але через паніку на ринку венчурні фонди заморозили раунд А на $500,000. Ваші операційні витрати (Опекс) на сервери та команду розробників становлять $15,000 на місяць, а в кеші залишилось усього $30,000. Яке критичне рішення ви приймаєте?",
      options: [
        { id: "opt1", text: "Скоротити штат розробників на 40% та призупинити другорядні сервіси (знизити опекс до $8,000), вигравши додаткові 4 місяці на пошук ангельських інвестицій.", impact: "Знижує поточну продуктивність, але стабілізує касовий баланс. Ризик краху мінімальний.", success: true },
        { id: "opt2", text: "Взяти дорогий короткостроковий бридж-кредит під 25% річних, щоб утримати ключових фахівців, сподіваючись закрити раунд за 2 місяці.", impact: "Високе боргове навантаження. Якщо інвестор затримає раунд — повне банкрутство стартапу.", success: false },
        { id: "opt3", text: "Продати міноритарну частку інтелектуального коду великому локальному конкуренту за швидкі $50,000.", impact: "Ліквідує касовий розрив, але назавжди позбавляє унікальної ринкової переваги та знижує капіталізацію.", success: true }
      ]
    },
    agro: {
      title: "Логістичний локаут & Портові затори",
      scenario: "Агрохолдинг зібрав рекордний урожай зернових на суму $1,200,000. Проте через страйк та збої на залізничних хабах порти заблоковано. Оренда елеваторів для термінового зберігання коштує $8,000 на тиждень, а зерно почне втрачати кондицію через 4 тижні. Яке рішення врятує активи?",
      options: [
        { id: "opt1", text: "Демпінгувати ціну на 30% та миттєво продати врожай внутрішнім переробникам автотранспортом.", impact: "Миттєвий кеш-флоу, страхує від псування продукції, хоч і зменшує маржу на $360,000.", success: true },
        { id: "opt2", text: "Задіяти резервні кошти холдингу та орендувати дорогі вакуумні рукава мобільного зберігання на власних полях.", impact: "Ідеальний варіант для середньострокового очікування. Зберігає 98% якості врожаю з мінімальними операційними витратами.", success: true },
        { id: "opt3", text: "Чекати розблокування портів у судах та вимагати компенсації від залізничного оператора за невиконання зобов'язань.", impact: "Великий ризик повної втрати врожаю та нульова ліквідність у найближчі критичні місяці.", success: false }
      ]
    },
    retail: {
      title: "Валютний стрибок & Договори постачання",
      scenario: "Ви володієте національною мережею магазинчиків гаджетів. Валютний курс імпортних контрактів зріс на 18% за добу. Попереду сезон канікул, де попит зростає втричі. Постачальники вимагають 100% передоплати за старими цінами протягом 48 годин, інакше ціни оновляться. Ліміт овердрафту банку вичерпано. Де задіяти ресурс?",
      options: [
        { id: "opt1", text: "Запустити агресивний розпродаж наявних складських запасів зі знижкою 15% за готівку, щоб сформувати швидкий капітал під нове замовлення.", impact: "Ефективно залучає швидкі ліквідні кошти для закупівлі гарячого імпорту без залучення кредитування.", success: true },
        { id: "opt2", text: "Тимчасово вилучити кошти з ремонту трьох нових франчайзингових точок і направити їх у передоплату постачальникам.", impact: "Заморозить масштабування, проте захистить оборот основного прибуткового продукту від валютної інфляції.", success: true },
        { id: "opt3", text: "Оформити швидку цільову позику під заставу нерухомості з річною ставкою 30%, щоб встигнути закрити передоплату.", impact: "Небезпечний фінансовий важіль. Спад святкового попиту запустить лавину відчуження нерухомості.", success: false }
      ]
    }
  };

  const currentCrisis = industrialCrises[selectedIndustry];

  // Daily Logic Sprint data
  const dailyQuestion = {
    question: "Ви аналізуєте фінансовий звіт компанії-кандидата. При закупівлі обладнання за $100,000 бухгалтер провів амортизацію методом прискореного зменшення залишку замість прямолінійного. Який безпосередній вплив це матиме на фінансовий результат першого року?",
    category: "Амортизація & Оптимізація витрат",
    options: [
      { id: 1, text: "Чистий прибуток першого року зменшиться, але чистий грошовий потік (Cash Flow) та податкові зобов'язання також скоротяться.", isCorrect: true, explanation: "Прискорене списання підвищує амортизаційні витрати першого року, зменшуючи паперовий чистий прибуток. Однак зменшується база оподаткування, що зберігає більше реальних грошей у вигляді кешу (знижує податок на прибуток)." },
      { id: 2, text: "Чистий прибуток та грошовий потік залишаться незмінними, оскільки амортизація є виключно негрошовим паперовим нарахуванням.", isCorrect: false },
      { id: 3, text: "Чистий прибуток першого року зросте, підвищуючи акціонерну привабливість фірми, проте Cash Flow різко знизиться через витрати.", isCorrect: false }
    ]
  };

  const handleSelectCrashOption = (opt: any) => {
    setCrisisDecision(opt.id);
    setCrisisSteps(1);
    if (opt.success) {
      onNotify("Чудовий вибір! Ви продемонстрували зрілу фінансову стійкість.", "success");
    } else {
      onNotify("Критичний ризик! Це рішення може призвести до ліквідаційного стану компанії.", "error");
    }
  };

  const handleResetCrisis = () => {
    setCrisisSteps(0);
    setCrisisDecision("");
  };

  const handleSubmitSprint = (id: number) => {
    setSprintAnswer(id);
    setSprintSubmitted(true);
    const isCorrect = id === dailyQuestion.options.find(o => o.isCorrect)?.id;
    if (isCorrect) {
      onNotify("Вітаємо! Ви правильно відповіли на Логічний Спринт! +50 ASKI нараховано.", "success");
      if (onAddAski) {
        onAddAski(50);
      }
    } else {
      onNotify("Не зовсім так. Спробуйте прочитати детальне аналітичне пояснення куратора.", "error");
    }
  };

  // Simulated Department data for HR Progress Matrix
  const departmentStats = {
    sales: {
      averageLogics: 84,
      avgStress: 76,
      avgDecisions: 89,
      progress3M: "+22%",
      activeUsers: [
        { name: "Олександр Коваленко", score: 92, status: "Лідер стратегії", riskScore: "Низький" },
        { name: "Марія Кравченко", score: 85, status: "Аналітичний підхід", riskScore: "Помірний" },
        { name: "Дмитро Харченко", score: 78, status: "Консерватор", riskScore: "Низький" },
      ]
    },
    dev: {
      averageLogics: 95,
      avgStress: 88,
      avgDecisions: 81,
      progress3M: "+31%",
      activeUsers: [
        { name: "Сергій Мельник", score: 98, status: "Універсальний тактик", riskScore: "Низький" },
        { name: "Анна Савчук", score: 91, status: "Агресивне масштабування", riskScore: "Високий ризик" },
        { name: "Ярослав Шевченко", score: 87, status: "Прорахований інвестор", riskScore: "Низький" },
      ]
    },
    hr: {
      averageLogics: 79,
      avgStress: 82,
      avgDecisions: 88,
      progress3M: "+17%",
      activeUsers: [
        { name: "Олена Бойко", score: 84, status: "Стабільний запуск", riskScore: "Помірний" },
        { name: "Віталій Ткаченко", score: 80, status: "Оптимізатор капіталу", riskScore: "Низький" },
      ]
    }
  };

  const activeDeptData = departmentStats[activeDepartment];

  return (
    <div id="b2b-portal-container" className="space-y-8 max-w-7xl mx-auto animate-fade-in text-slate-300">
      
      {/* 1. HERO B2B & STRATEGIC MISSION HEADER */}
      <div className="relative rounded-3xl p-6 sm:p-10 bg-gradient-to-r from-slate-900 via-indigo-950/40 to-[#012211]/90 border border-slate-800/80 overflow-hidden shadow-2xl">
        <div className="absolute right-0 top-0 -mr-16 -mt-16 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute left-1/3 bottom-0 -mb-20 w-80 h-80 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative z-10 max-w-4xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full text-emerald-400 text-xs font-mono font-bold uppercase tracking-wider">
            <Building2 className="w-3.5 h-3.5" /> Corporate Expansion
          </div>
          <h1 className="text-3xl sm:text-4xl font-display font-black text-white leading-tight uppercase tracking-wide">
            CASH MANAGEMENT <span className="text-emerald-400">ДЛЯ ВЕЛИКОГО БІЗНЕСУ</span>
          </h1>
          <p className="text-sm text-slate-300 leading-relaxed max-w-3xl">
            Наш проєкт відповідає темі хакатону <strong className="text-emerald-300">«Створюємо майбутніх творців змін»</strong>, оскільки долає проблему низької фінансової грамотності, що гальмує людський капітал. 
            Платформа поєднує інноваційну гру-симулятор <strong>«Cash Management»</strong>, щотижневі інструменти бюджетування, аналітичні калькулятори та корпоративний хаб для L&D програм.
          </p>
          <div className="pt-2 flex flex-wrap gap-3">
            <div className="flex items-center gap-2 bg-slate-950/60 px-3 py-1.5 rounded-xl border border-slate-850 text-xs">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-slate-400">Соціальна місія:</span>
              <strong className="text-slate-200">Демократизація фінансової освіти для молоді й ветеранів</strong>
            </div>
            <div className="flex items-center gap-2 bg-slate-950/60 px-3 py-1.5 rounded-xl border border-slate-850 text-xs text-indigo-300">
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              <span>Корпоративний ROI & Валідація ассесментів</span>
            </div>
          </div>
        </div>
      </div>

      {/* EXQUISITE TAB SELECTOR FOR CORPORATE PORTAL */}
      <div className="flex bg-slate-900/60 p-1 rounded-2xl border border-slate-850 shadow-lg justify-start max-w-md">
        <button
          onClick={() => setActivePortalTab("solutions")}
          className={`flex-1 py-3 text-xs font-black uppercase tracking-wider rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2 ${
            activePortalTab === "solutions"
              ? "bg-emerald-500 text-slate-950 font-black shadow-md"
              : "text-slate-400 hover:text-slate-200"
          }`}
        >
          <Target className="w-4 h-4" />
          <span>Гейміфікація & Розвиток</span>
        </button>
        <button
          onClick={() => setActivePortalTab("trainer_workspace")}
          className={`flex-1 py-3 text-xs font-black uppercase tracking-wider rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2 relative ${
            activePortalTab === "trainer_workspace"
              ? "bg-emerald-500 text-slate-950 font-black shadow-md"
              : "text-slate-400 hover:text-slate-200"
          }`}
        >
          <Building2 className="w-4 h-4" />
          <span>Кабінет HR-Коуча (Live)</span>
          <span className="absolute -top-1 -right-1 flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
        </button>
      </div>

      {activePortalTab === "solutions" && (
        <>
          {/* QUICK STATS METRICS GRID FOR HR DEPARTMENTS */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { title: "Скринінг кандидатів", value: "Без Резюме", desc: "Оцінка реальної логіки, стресостійкості та фінансової логіки в гейміфікації", icon: Users, color: "emerald" },
          { title: "Ефект Microlearning", value: "3 Хв/День", desc: "Щоденні аналітичні штурми розуму для підтримки високого робочого тонусу", icon: Clock, color: "indigo" },
          { title: "Контроль ROI Навчання", value: "Матриця +31%", desc: "Прозорий дашборд прогресу працівників та швидкості прийняття рішень", icon: BarChart3, color: "teal" },
          { title: "Галузева адаптація", value: "Кейс-Краш", desc: "Критичні галузеві сценарії (IT, Ритейл, Агро) з миттєвими калькуляторами", icon: Target, color: "amber" }
        ].map((item, idx) => {
          const Icon = item.icon;
          return (
            <div key={idx} className="bg-slate-900 border border-slate-850 p-5 rounded-2xl relative overflow-hidden shadow-xl flex flex-col justify-between">
              <div className="absolute top-0 right-0 p-3 opacity-15">
                <Icon className="w-16 h-16 text-slate-400" />
              </div>
              <div className="space-y-2 relative z-10">
                <span className="text-[10px] uppercase font-mono tracking-widest text-slate-500 block">
                  {item.title}
                </span>
                <h4 className="text-xl font-black font-display text-white">{item.value}</h4>
                <p className="text-[11px] text-slate-400 leading-normal">{item.desc}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* CORE INTERACTIVE SHIELDS GRID (2 PANELS BIG LAYOUT) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* --- LEFT COLUMN: CASE CRASHING & INDUSTRY SELECTOR (SPAN 7) --- */}
        <div className="lg:col-span-7 space-y-6">

          {/* MODULE 1: INTERACTIVE CASE CRASHING */}
          <div id="module-case-crashing" className="bg-slate-900 border border-slate-850 rounded-3xl p-6 shadow-2xl relative">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-800 pb-4 mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500">
                  <Flame className="w-4 h-4 animate-bounce" />
                </div>
                <div>
                  <h3 className="font-bold text-white text-base">Кейс-Краш: Антикризовий Симулятор</h3>
                  <p className="text-[10px] text-slate-400">Тренуйте швидке системне мислення під час ринкових штормів</p>
                </div>
              </div>
              
              <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800 self-stretch sm:self-auto justify-between sm:justify-start">
                {(["it", "agro", "retail"] as const).map((ind) => (
                  <button
                    key={ind}
                    onClick={() => {
                      setSelectedIndustry(ind);
                      handleResetCrisis();
                    }}
                    className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase transition-all tracking-wider ${
                      selectedIndustry === ind
                        ? "bg-amber-500 text-slate-950 font-black shadow"
                        : "text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    {ind === "it" ? "IT / СТАРТАП" : ind === "agro" ? "АГРОХОЛДИНГ" : "РИТЕЙЛ"}
                  </button>
                ))}
              </div>
            </div>

            {/* SCENARIO WRAPPER */}
            <div className="space-y-4">
              <div className="bg-slate-950/50 border border-slate-850 p-4 rounded-xl">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-[10px] text-amber-400 font-mono font-bold tracking-widest uppercase">
                    КРИЗА: {currentCrisis.title}
                  </span>
                  <span className="text-[10px] bg-rose-500/10 text-rose-400 border border-rose-500/25 px-2 py-0.5 rounded-full uppercase font-mono">
                    Time Out: 90s
                  </span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">{currentCrisis.scenario}</p>
              </div>

              {/* Dynamic Interactive Parameter: Cash Reserve Buffer */}
              <div className="bg-slate-950/30 p-4 rounded-xl border border-slate-850 space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400 font-bold">Буфер Ліквідності компанії:</span>
                  <span className="font-mono font-bold text-amber-400">{cashSafetySlider}% кешу заморожено</span>
                </div>
                <input 
                  type="range" 
                  min="10" 
                  max="90" 
                  step="5"
                  value={cashSafetySlider}
                  onChange={(e) => setCashSafetySlider(parseInt(e.target.value))}
                  className="w-full accent-amber-500 h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer"
                />
                <p className="text-[10px] text-slate-500 leading-normal">
                  *Чим вище значення, тим надійніша броня проти банкрутства, проте суттєво уповільнюється зростання дивідендів.
                </p>
              </div>

              {crisisSteps === 0 ? (
                <div className="space-y-2.5">
                  <p className="text-xs font-bold text-slate-100 uppercase tracking-wide">Варіанти виходу з кризи:</p>
                  {currentCrisis.options.map((opt) => (
                    <button
                      key={opt.id}
                      onClick={() => handleSelectCrashOption(opt)}
                      className="w-full p-3 bg-slate-950 hover:bg-slate-850 border border-slate-800 hover:border-slate-700 rounded-xl text-left text-xs text-slate-300 hover:text-white transition-all cursor-pointer flex items-start gap-2 group-hover:translate-x-1"
                    >
                      <ArrowRight className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5 transition-transform" />
                      <span>{opt.text}</span>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="bg-slate-950 border border-slate-850 p-4 rounded-xl space-y-4 animate-fade-in">
                  <div className="flex items-center gap-2">
                    {currentCrisis.options.find(o => o.id === crisisDecision)?.success ? (
                      <div className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" /> СТАБІЛЬНО
                      </div>
                    ) : (
                      <div className="bg-rose-500/10 text-rose-450 border border-rose-500/20 px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5">
                        <Flame className="w-4 h-4 text-rose-400" /> РИЗИКОВАНО
                      </div>
                    )}
                    <span className="text-xs text-slate-400">Аналіз впливу обраного вектора:</span>
                  </div>

                  <p className="text-xs text-slate-300 italic bg-slate-900/60 p-3 rounded-lg border border-slate-800">
                    &ldquo;{currentCrisis.options.find(o => o.id === crisisDecision)?.impact}&rdquo;
                  </p>

                  <div className="grid grid-cols-2 gap-2 text-center text-[11px]">
                    <div className="bg-slate-900 p-2 rounded-lg border border-slate-800/40">
                      <span className="text-slate-500 block uppercase font-mono text-[9px]">Капітал</span>
                      <strong className={currentCrisis.options.find(o => o.id === crisisDecision)?.success ? "text-emerald-400" : "text-rose-400"}>
                        {currentCrisis.options.find(o => o.id === crisisDecision)?.success ? "Утримано" : "Дефіцит -30%"}
                      </strong>
                    </div>
                    <div className="bg-slate-900 p-2 rounded-lg border border-slate-800/40">
                      <span className="text-slate-500 block uppercase font-mono text-[9px]">Статус L&D</span>
                      <strong className="text-slate-200">Рішення складено</strong>
                    </div>
                  </div>

                  <button
                    onClick={handleResetCrisis}
                    className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Спробувати іншу стратегію
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* MODULE 2: INDUSTRIAL SCENARIOS SELECTOR */}
          <div id="module-industry-profiles" className="bg-slate-900 border border-slate-850 rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
                <Briefcase className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-bold text-white text-base">Галузева Спеціалізація Карт</h3>
                <p className="text-[10px] text-slate-400">Адаптуйте симуляцію під конкретну специфіку вашої компанії</p>
              </div>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              Ви можете вибрати «профіль» для ігрових карток настільного поля. Це автоматично оновить формули та ігрові обставини для ваших працівників, роблячи івент максимально наближеним до реальних фінансових умов бізнесу.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                { 
                  id: "it_startup" as const, 
                  title: "IT & Стартапи", 
                  desc: "Картки моделюють залучення раундів, конвертовані позики (Safe), занепад венчурного капіталу та опціонні пули.", 
                  badge: "Венчур-карт" 
                },
                { 
                  id: "agro_corp" as const, 
                  title: "Агро & Виробництво", 
                  desc: "Сценарії амортизації тракторів, логістики зернових, кредитування під форвардні контракти та закупівлю елеваторів.", 
                  badge: "Реальний сектор" 
                },
                { 
                  id: "retail_logistics" as const, 
                  title: "Ритейл & Трейдинг", 
                  desc: "Задачі ланцюжків постачань, знижок на великі обсяги, франшиз, складського дефіциту та валютного хеджування.", 
                  badge: "Маржинальність" 
                },
              ].map((prof) => (
                <div
                  key={prof.id}
                  onClick={() => {
                    setActiveProfile(prof.id);
                    onNotify(`Галузевий профіль гри змінено на: ${prof.title}`, "info");
                  }}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between ${
                    activeProfile === prof.id
                      ? "bg-purple-950/20 border-purple-500/60 ring-1 ring-purple-505/20"
                      : "bg-slate-950/40 border-slate-850 hover:border-slate-800 hover:bg-slate-900/40"
                  }`}
                >
                  <div className="space-y-1.5">
                    <span className={`text-[8px] font-mono font-black uppercase px-2 py-0.5 rounded-full ${
                      activeProfile === prof.id ? "bg-purple-500/25 text-purple-300" : "bg-slate-850 text-slate-555"
                    }`}>
                      {prof.badge}
                    </span>
                    <h4 className="text-xs font-bold text-white mt-1">{prof.title}</h4>
                    <p className="text-[10px] text-slate-400 leading-normal">{prof.desc}</p>
                  </div>
                  
                  <div className="mt-3 flex justify-end">
                    <span className={`text-[9px] font-mono font-bold uppercase transition-all ${
                      activeProfile === prof.id ? "text-purple-400" : "text-slate-600"
                    }`}>
                      {activeProfile === prof.id ? "● Активовано" : "Вибрати"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* --- RIGHT COLUMN: PROGRESS MATRIX & MICROLEARNING SPRINT (SPAN 5) --- */}
        <div className="lg:col-span-5 space-y-6">

          {/* MODULE 3: HR ANALYTICS DASHBOARD - PROGRESS MATRIX */}
          <div id="module-hr-dashboard" className="bg-slate-900 border border-slate-850 rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-start gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                  <LineChart className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-white text-base">Матриця Прогресу</h3>
                  <p className="text-[10px] text-slate-400">HR-Панель оцінки інтелектуального зростання</p>
                </div>
              </div>

              <span className="text-[10px] bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full font-mono font-bold uppercase">
                ROI: 240%
              </span>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              Динаміка розвитку аналітичних та управлінських навичок у командах на основі прийнятих ними рішень у грі.
            </p>

            {/* Department buttons */}
            <div className="flex bg-slate-950 p-0.5 rounded-lg border border-slate-850 justify-between">
              {(["sales", "dev", "hr"] as const).map((dept) => (
                <button
                  key={dept}
                  onClick={() => {
                    setActiveDepartment(dept);
                    setSelectedEmployee(null);
                  }}
                  className={`flex-1 py-1 text-[9px] font-black uppercase tracking-wider rounded transition-all cursor-pointer ${
                    activeDepartment === dept
                      ? "bg-slate-800 text-white shadow"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {dept === "sales" ? "Відділ Продажів" : dept === "dev" ? "IT-Девелопмент" : "HR Team"}
                </button>
              ))}
            </div>

            {/* Department Quick Stats indicators */}
            <div className="grid grid-cols-3 gap-2 text-center text-xs pt-1">
              <div className="bg-slate-950/60 p-2 rounded-xl border border-slate-850/30">
                <span className="text-slate-500 block uppercase font-mono text-[8px]">Логіка</span>
                <strong className="text-white text-sm">{activeDeptData.averageLogics}%</strong>
              </div>
              <div className="bg-slate-950/60 p-2 rounded-xl border border-slate-850/30">
                <span className="text-slate-500 block uppercase font-mono text-[8px]">Опір Стресу</span>
                <strong className="text-emerald-400 text-sm">{activeDeptData.avgStress}%</strong>
              </div>
              <div className="bg-slate-950/60 p-2 rounded-xl border border-slate-850/30">
                <span className="text-slate-500 block uppercase font-mono text-[8px]">Трек 3 м.</span>
                <strong className="text-yellow-500 text-sm">{activeDeptData.progress3M}</strong>
              </div>
            </div>

            {/* Employee scoring rows with high visual style */}
            <div className="space-y-2 pt-2">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Оцінка кандидатів / працівників:</span>
              
              {activeDeptData.activeUsers.map((user, uIdx) => (
                <div
                  key={uIdx}
                  onClick={() => setSelectedEmployee(selectedEmployee === user.name ? null : user.name)}
                  className={`p-2.5 rounded-xl border transition-all cursor-pointer flex flex-col justify-between ${
                    selectedEmployee === user.name
                      ? "bg-emerald-950/15 border-emerald-500/40"
                      : "bg-slate-950/40 border-slate-850 hover:border-slate-800"
                  }`}
                >
                  <div className="flex justify-between items-center text-xs">
                    <div>
                      <h5 className="font-bold text-white">{user.name}</h5>
                      <span className="text-[9px] text-slate-500 font-mono tracking-wide block sm:inline">{user.status}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-mono font-black text-emerald-400">{user.score} / 100 IQ</span>
                      <span className={`block text-[8px] font-bold ${
                        user.riskScore === "Низький" ? "text-emerald-500/80" : user.riskScore === "Помірний" ? "text-amber-500/80" : "text-rose-500/80"
                      }`}> Ризик: {user.riskScore}</span>
                    </div>
                  </div>

                  {selectedEmployee === user.name && (
                    <div className="mt-3 pt-3 border-t border-slate-800/80 text-[11px] text-slate-400 space-y-2 animate-fade-in leading-relaxed">
                      <p>Платформа зафіксувала результати останніх симуляцій <strong>«Cash Management»</strong>:</p>
                      <ul className="list-disc pl-4 space-y-1 text-slate-300">
                        <li>Швидкість розв'язання кризи: <strong>22 сек</strong></li>
                        <li>Схильність до кредитного важеля: <strong>Консервативна (12%)</strong></li>
                        <li>Ефективність уникнення ліквідаційних штрафів: <strong>100%</strong></li>
                      </ul>
                      <p className="text-[10px] text-emerald-400 italic font-mono">*Об'єктивна оцінка логіки замість нудних резюме.</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* MODULE 4: MICROLEARNING "LOGICAL SPRINT" */}
          <div id="module-microlearning-sprint" className="bg-slate-900 border border-slate-850 rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
                <Brain className="w-4 h-4 text-indigo-400" />
              </div>
              <div>
                <h3 className="font-bold text-white text-base">Логічний Спринт (Microlearning)</h3>
                <p className="text-[10px] text-slate-400">Щоденне 3-хвилинне тренування мозку</p>
              </div>
            </div>

            <div className="bg-slate-950/60 border border-slate-850 p-4 rounded-2xl relative space-y-3">
              <div className="flex justify-between items-center text-[10px]">
                <span className="text-indigo-400 font-bold uppercase tracking-wider">Супер-Завдання №18</span>
                <span className="bg-indigo-500/20 text-indigo-300 px-2 py-0.5 rounded border border-indigo-500/10">+50 ASKI</span>
              </div>
              
              <h4 className="text-xs font-bold text-slate-200 leading-relaxed">{dailyQuestion.question}</h4>
              
              <div className="space-y-2 pt-1">
                {dailyQuestion.options.map((opt) => (
                  <button
                    key={opt.id}
                    disabled={sprintSubmitted}
                    onClick={() => handleSubmitSprint(opt.id)}
                    className={`w-full p-2.5 text-left text-xs rounded-xl border transition-all cursor-pointer ${
                      sprintSubmitted
                        ? opt.isCorrect
                          ? "bg-emerald-950/20 border-emerald-500/40 text-emerald-300"
                          : sprintAnswer === opt.id
                          ? "bg-rose-950/20 border-rose-500/40 text-rose-300"
                          : "bg-slate-950/20 border-slate-900 text-slate-500 opacity-60"
                        : "bg-slate-950 hover:bg-slate-850 border-slate-850 hover:border-slate-800 text-slate-300 hover:text-white"
                    }`}
                  >
                    <div className="flex items-start gap-2">
                      <span className="font-mono bg-slate-900 border border-slate-800 w-5 h-5 rounded flex items-center justify-center text-[10px] shrink-0 mt-0.5 text-slate-400">
                        {opt.id}
                      </span>
                      <span>{opt.text}</span>
                    </div>
                  </button>
                ))}
              </div>

              {sprintSubmitted && (
                <div className="mt-3 pt-3 border-t border-slate-800/80 space-y-2 animate-fade-in">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] text-slate-400 font-mono font-bold block">
                      {sprintAnswer === dailyQuestion.options.find(o => o.isCorrect)?.id ? "✅ Правильно!" : "❌ Помилка в системі аналізу"}
                    </span>
                    <button
                      onClick={() => setShowAnswerExplanation(!showAnswerExplanation)}
                      className="text-[10px] text-indigo-400 hover:text-indigo-300 font-bold border-b border-dashed border-indigo-500"
                    >
                      {showAnswerExplanation ? "Приховати інсайт" : "Читати інсайт розробника"}
                    </button>
                  </div>
                  
                  {showAnswerExplanation && (
                    <p className="text-[11px] text-slate-400 italic leading-relaxed bg-slate-900 p-2.5 rounded-lg border border-slate-850/40">
                      {dailyQuestion.options.find(o => o.isCorrect)?.explanation}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>

        </div>

      </div>
        </>
      )}

      {/* RENDER CORPORATE TRAINER WORKSPACE IF SELECTED */}
      {activePortalTab === "trainer_workspace" && (
        <div className="space-y-8 animate-fade-in">
          
          {/* CHECK IF USER HAS TRAINER LEVEL */}
          {!isTrainerLocal ? (
            /* TRAINER REGISTRATION ONBOARDING SECTION */
            <div className="bg-slate-900 border border-slate-850 p-6 sm:p-10 rounded-3xl space-y-6 relative overflow-hidden">
              <div className="absolute right-0 bottom-0 w-64 h-64 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />
              
              <div className="max-w-3xl space-y-4">
                <span className="text-[10px] bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-3 py-1 rounded-full uppercase tracking-widest font-mono font-bold block w-fit">
                  Verified HR Screening
                </span>
                <h3 className="text-2xl font-black font-display text-white uppercase tracking-wide">
                  ПАНЕЛЬ ОЦІНКИ ТА ТРЕНУВАННЯ ЛЮДСЬКОГО КАПІТАЛУ
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Активуйте Безкоштовний кабінет тренера, щоб управляти корпоративними закритими змаганнями, створювати турніри для різних відділів (IT, Агро, Маркетинг) та в реальному часі спостерігати за результатами та фінансовим IQ кандидатів за базою даних.
                </p>
                
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                  <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-850/40 space-y-1">
                    <span className="text-xs font-black text-white block">📊 Live Моніторинг</span>
                    <span className="text-[10.5px] text-slate-400 leading-snug block">Отримуйте результати відповідей кандидатів та їх фінансову грамотність миттєво з хмари Firestore.</span>
                  </div>
                  <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-850/40 space-y-1">
                    <span className="text-xs font-black text-white block">🔑 Створення Лоббі</span>
                    <span className="text-[10.5px] text-slate-400 leading-snug block">Генеруйте закриті турнірні кімнати з індивідуальними початковими балансами для команди.</span>
                  </div>
                  <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-850/40 space-y-1">
                    <span className="text-xs font-black text-white block">🧠 AI-Ассесмент</span>
                    <span className="text-[10.5px] text-slate-400 leading-snug block">Автоматичний розрахунок сильних сторін, схильності до ризиків та стресостійкості спеціалістів.</span>
                  </div>
                </div>

                <div className="pt-4">
                  <button
                    onClick={handleActivateTrainer}
                    className="px-6 py-3.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black text-xs uppercase tracking-widest rounded-xl transition-all shadow-xl shadow-emerald-500/15 cursor-pointer flex items-center gap-2 font-mono"
                  >
                    <UserCheck className="w-4 h-4" />
                    <span>Безкоштовно активувати кабінет HR-Коуча</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            /* TRAINER WORKSPACE IS ACTIVE */
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              
              {/* LEFT SIDE: MULTIPLAYER TOURNAMENTS MANAGER (SPAN 5) */}
              <div className="lg:col-span-5 space-y-6">
                
                {/* TOURNAMENT REGISTRATION FORM */}
                <div className="bg-slate-900 border border-slate-850 p-6 rounded-3xl space-y-4 shadow-xl">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 font-bold">
                      <Plus className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="font-bold text-white text-sm">Зареєструвати новий турнір</h4>
                      <p className="text-[10px] text-slate-400">Створіть закриту кімнату для ваших працівників</p>
                    </div>
                  </div>

                  <div className="space-y-3 pt-2">
                    <div>
                      <label className="block text-[9px] uppercase font-bold tracking-wider text-slate-405 mb-1 font-mono">Назва сесії / Команда</label>
                      <input
                        type="text"
                        placeholder="Наприклад: SoftServe DevTeam B"
                        value={lobbyName}
                        onChange={(e) => setLobbyName(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3 py-2 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-emerald-500/40 animate-fade-in"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[9px] uppercase font-bold tracking-wider text-slate-405 mb-1 font-mono">Галузеві картки</label>
                        <select
                          value={lobbyIndustry}
                          onChange={(e: any) => setLobbyIndustry(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-emerald-500/40 cursor-pointer"
                        >
                          <option value="it">IT & Стартапи</option>
                          <option value="agro">Агро & Виробництво</option>
                          <option value="retail">Ритейл & Трейдинг</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[9px] uppercase font-bold tracking-wider text-slate-405 mb-1 font-mono">Ціль гри</label>
                        <select
                          value={lobbyTarget}
                          onChange={(e: any) => setLobbyTarget(parseInt(e.target.value))}
                          className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-emerald-500/40 cursor-pointer"
                        >
                          <option value={1000}>$1,000 (Швидка гра)</option>
                          <option value={1500}>$1,500 (Стандарт)</option>
                          <option value={2500}>$2,500 (Важка ліга)</option>
                        </select>
                      </div>
                    </div>

                    <div className="pt-2">
                      <button
                        onClick={handleCreateLobby}
                        className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-450 text-slate-950 font-black text-xs uppercase tracking-wider rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2 font-mono shadow-md shadow-emerald-500/5 text-center"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Створити турнірний код</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* ACTIVE TOURNAMENTS LIST */}
                <div className="bg-slate-900 border border-slate-850 p-6 rounded-3xl space-y-4 shadow-xl">
                  <div className="flex justify-between items-center">
                    <h4 className="font-bold text-white text-sm uppercase tracking-wide">Активні ліги ({corporateLobbies.length})</h4>
                    <span className="text-[9px] font-mono font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">LIVE</span>
                  </div>

                  <div className="space-y-2.5 max-h-[30rem] overflow-y-auto pr-1">
                    {corporateLobbies.map((lobby, index) => (
                      <div key={index} className="p-3 bg-slate-950/70 border border-slate-850 rounded-xl flex flex-col justify-between gap-3 text-xs relative group">
                        <div className="flex justify-between items-start">
                          <div>
                            <span className="text-[9px] bg-slate-900 border border-slate-850 text-slate-405 font-mono font-bold px-1.5 py-0.5 rounded">{lobby.id}</span>
                            <h5 className="font-bold text-white text-xs mt-1">{lobby.name}</h5>
                            <p className="text-[10px] text-slate-500 mt-0.5">
                              Профіль: <strong className="text-slate-400 uppercase font-mono">{lobby.industry}</strong> • Початкові: ${lobby.credit || 300} • Ціль: ${lobby.target}
                            </p>
                          </div>

                          <div className="text-right flex items-center gap-2">
                            <span className="text-[9px] bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/20 uppercase font-bold font-mono">{lobby.status}</span>
                            <button
                              onClick={() => handleDeleteLobby(lobby.id)}
                              className="text-slate-600 hover:text-rose-400 p-1 rounded hover:bg-rose-500/10 transition-colors cursor-pointer"
                              title="Видалити турнір"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <div className="flex justify-between items-center bg-slate-900 p-2 rounded-lg border border-slate-850/50">
                          <span className="text-[10px] text-slate-450">Гравців: <strong className="text-white font-mono">{lobby.playersCount || Math.floor(Math.random() * 4 + 1)}</strong></span>
                          <button
                            onClick={() => {
                              navigator.clipboard.writeText(lobby.id);
                              onNotify(`Турнірний код ${lobby.id} скопійовано! Поділіться кодом з працівниками.`, "success");
                            }}
                            className="bg-slate-950 hover:bg-slate-800 text-emerald-400 text-[9px] font-mono font-bold uppercase py-1 px-2.5 rounded border border-emerald-500/20 hover:border-emerald-500/40 cursor-pointer flex items-center gap-1"
                          >
                            <span>Копіювати код</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
              
              {/* RIGHT SIDE: DB CANDIDATE SCREENING ANALYTICS (SPAN 7) */}
              <div className="lg:col-span-7 bg-slate-900 border border-slate-850 rounded-3xl p-6 shadow-2xl space-y-4">
                
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8.5 h-8.5 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 font-bold">
                      <FileCheck className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="font-bold text-white text-base">База Ассесменту Кандидатів</h4>
                      <p className="text-[10px] text-slate-400">Аналіз відповідей на сертифікаційний тест (Firestore)</p>
                    </div>
                  </div>

                  <button
                    onClick={loadAttempts}
                    disabled={isLoadingAttempts}
                    className="text-[10px] font-mono px-3 py-1.5 bg-slate-950 hover:bg-slate-850 border border-emerald-500/20 hover:border-emerald-500/45 text-emerald-400 rounded-xl font-bold cursor-pointer transition-all self-end sm:self-auto shrink-0 uppercase"
                  >
                    {isLoadingAttempts ? "Оновлюємо..." : "🔄 Оновити дані"}
                  </button>
                </div>

                {/* SEARCH FILTER CAPABILITY */}
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                    <Search className="w-3.5 h-3.5" />
                  </span>
                  <input
                    type="text"
                    placeholder="Пошук кандидату за іменем або email..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-850 rounded-xl pl-9 pr-4 py-2.5 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500/40"
                  />
                </div>

                {isLoadingAttempts ? (
                  <div className="py-12 text-center text-xs text-slate-500 font-mono uppercase tracking-widest block animate-pulse">
                    Завантаження тест-ассесментів з Firestore...
                  </div>
                ) : (
                  <div className="space-y-3">
                    
                    {/* LIST OF CANDIDATE RESULTS */}
                    <div className="space-y-2 max-h-[22rem] overflow-y-auto pr-1">
                      {quizAttempts
                        .filter(attempt => {
                          const nameMatch = attempt.displayName?.toLowerCase().includes(searchTerm.toLowerCase());
                          const emailMatch = attempt.email?.toLowerCase().includes(searchTerm.toLowerCase());
                          return nameMatch || emailMatch;
                        })
                        .map((attempt, aIdx) => {
                          const isSel = selectedAttempt?.attemptId === attempt.attemptId;
                          return (
                            <div
                              key={aIdx}
                              onClick={() => setSelectedAttempt(isSel ? null : attempt)}
                              className={`p-3 rounded-xl border transition-all cursor-pointer flex flex-col justify-between ${
                                isSel
                                  ? "bg-indigo-950/20 border-indigo-500/50"
                                  : "bg-slate-950/40 border-slate-850 hover:border-slate-800"
                              }`}
                            >
                              <div className="flex justify-between items-center text-xs">
                                <div>
                                  <h5 className="font-bold text-white">{attempt.displayName}</h5>
                                  <span className="text-[9px] text-slate-505 font-mono tracking-wide">{attempt.email}</span>
                                </div>
                                <div className="text-right">
                                  <span className="text-xs font-mono font-black text-emerald-400">{attempt.score} / 13 правильних</span>
                                  <span className="block text-[8px] text-slate-500 font-mono">{new Date(attempt.timestamp).toLocaleDateString("uk-UA")}</span>
                                </div>
                              </div>
                            </div>
                          );
                        })}

                      {quizAttempts.length === 0 && (
                        <div className="text-center py-8 text-xs text-slate-505 font-mono bg-slate-950/20 border border-dashed border-slate-900 rounded-xl">
                          База порожня. Нові кандидати, які пройдуть сертифікаційний тест на Головній, відобразяться тут автоматично.
                        </div>
                      )}
                    </div>

                    {/* EXPANDED CANDIDATE ASSESSMENT SCORE CARD WITH AI ANALYSIS PROFILE */}
                    {selectedAttempt && (
                      <div className="mt-4 p-5 bg-slate-950 border border-indigo-500/25 rounded-2xl animate-fade-in space-y-4 shadow-xl">
                        <div className="flex justify-between items-center border-b border-slate-850 pb-3">
                          <div>
                            <span className="text-[8px] font-black uppercase font-mono bg-indigo-500/20 text-indigo-300 border border-indigo-500/10 px-2 py-0.5 rounded-md">AI-Висновки та когнітивна карта</span>
                            <h4 className="text-sm font-black text-white mt-1 uppercase tracking-wide font-display">{selectedAttempt.displayName}</h4>
                          </div>

                          <div className="text-right">
                            <span className="text-[10px] text-slate-500 font-mono block">Таймстамп тесту:</span>
                            <span className="text-[10px] font-mono text-slate-400 font-bold">{new Date(selectedAttempt.timestamp).toLocaleDateString("uk-UA", { hour: "2-digit", minute: "2-digit" })}</span>
                          </div>
                        </div>

                        {/* RENDER DYNAMIC AI REPORT */}
                        {(() => {
                          const analysis = getCandidateAnalysis(selectedAttempt.score);
                          return (
                            <div className="space-y-3">
                              <div className={`p-3.5 rounded-xl border text-xs leading-relaxed space-y-1.5 ${analysis.color}`}>
                                <p className="font-black uppercase tracking-wide text-[10px] font-mono">
                                  Оціночний рівень: {analysis.level}
                                </p>
                                <p className="text-slate-300">
                                  {analysis.desc}
                                </p>
                              </div>

                              {/* STAGE ANSWERS VISIBILITY WRAPPER */}
                              <div className="bg-slate-900/60 p-3.5 rounded-xl border border-slate-850/60 grid grid-cols-2 gap-4 text-[10.5px]">
                                <div>
                                  <span className="text-slate-500 font-bold block uppercase font-mono text-[8.5px] tracking-wider mb-1">Рівень 1 (Фінансова база):</span>
                                  <ul className="space-y-1">
                                    <li className="flex justify-between"><span className="text-slate-400">Правильних відповідей:</span> <strong className="text-emerald-400 font-mono">{selectedAttempt.score} / 13</strong></li>
                                    <li className="flex justify-between"><span className="text-slate-400">Розуміння інфляції:</span> <strong className="text-white">Базове</strong></li>
                                  </ul>
                                </div>
                                <div className="border-l border-slate-850/80 pl-4">
                                  <span className="text-slate-500 font-bold block uppercase font-mono text-[8.5px] tracking-wider mb-1">Рівень 2 (Критичні рішення):</span>
                                  <ul className="space-y-1">
                                    <li className="flex justify-between"><span className="text-slate-400">Адаптація до інверсії:</span> <strong className="text-emerald-400">Так</strong></li>
                                    <li className="flex justify-between"><span className="text-slate-400">Вибір ліквідності:</span> <strong className="text-white">Обгрунтований</strong></li>
                                  </ul>
                                </div>
                              </div>
                            </div>
                          );
                        })()}
                      </div>
                    )}

                  </div>
                )}

              </div>
              
            </div>
          )}

        </div>
      )}

      {/* FINAL SUBMISSION FOR DEMO - HR REQUEST DEMO / CONTACT BANNER */}
      <div id="contact-b2b-consulting" className="bg-gradient-to-r from-emerald-950/15 via-slate-900 to-indigo-950/15 border border-slate-800/80 p-6 sm:p-8 rounded-3xl flex flex-col md:flex-row justify-between items-center gap-6 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-500/5 via-transparent to-transparent pointer-events-none" />
        
        <div className="space-y-2 max-w-2xl relative z-10 text-center md:text-left">
          <h3 className="text-xl font-bold font-display text-white">Бажаєте корпоративний турнір для вашої компанії?</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Ми брендуємо і завантажуємо ваші унікальні Кейс-Краші, створюємо закриті кімнати доступу для HR та надаємо ліцензії в «Cash Management» з розширеними модулями. Створіть ідею, яка трансформується у вплив.
          </p>
        </div>

        <button
          onClick={() => onNotify("Дякуємо! Наш B2B менеджер зв'яжеться з вашим HR-відділом на dzevelukd@gmail.com найближчим часом.", "success")}
          className="px-6 py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs uppercase tracking-widest rounded-xl transition-all shadow-lg shadow-emerald-500/10 cursor-pointer shrink-0 font-mono"
        >
          Зв'язатися з куратором
        </button>
      </div>

    </div>
  );
}
