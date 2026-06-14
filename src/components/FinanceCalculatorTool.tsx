import React, { useState, useEffect, useRef } from "react";
import { UserProfile } from "../types";
import { 
  Calculator, 
  HelpCircle, 
  ChevronRight, 
  Sparkles, 
  Coins, 
  Loader2, 
  MessageSquare,
  TrendingUp,
  Percent,
  Calendar,
  DollarSign,
  ArrowLeftRight,
  TrendingDown,
  LineChart,
  Search,
  Globe,
  AlertCircle,
  Landmark,
  Target,
  Hourglass,
  Send,
  Trash2,
  RefreshCw,
  TrendingUp as WinIcon
} from "lucide-react";

// ── Назви валют (ISO 4217) ──────────────────────────────────────────────
export const CURRENCY_NAMES: Record<string, string> = {
  "AED":"ОАЕ дирхам","AFN":"Афганський афгані","ALL":"Албанський лек","AMD":"Армянський драм",
  "ANG":"Антильський гульден","AOA":"Ангольська кванза","ARS":"Аргентинське песо","AUD":"Австралійський долар",
  "AWG":"Арубанський флорин","AZN":"Азербайджанський манат","BAM":"Боснійська марка","BBD":"Барбадоський долар",
  "BDT":"Бангладеська така","BGN":"Болгарський лев","BHD":"Бахрейнський динар","BIF":"Бурундійський франк",
  "BMD":"Бермудський долар","BND":"Брунейський долар","BOB":"Болівано","BRL":"Бразильський реал",
  "BSD":"Багамський долар","BTN":"Бутанський нгултрум","BWP":"Ботсванська пула","BYN":"Білоруський рубль",
  "BZD":"Белізький долар","CAD":"Канадський долар","CDF":"Конголезький франк","CHF":"Швейцарський франк",
  "CLP":"Чилійське песо","CNY":"Китайський юань","COP":"Колумбійське песо","CRC":"Костариканський колон",
  "CUP":"Кубинське песо","CVE":"Ескудо Кабо-Верде","CZK":"Чеська крона","DJF":"Джибутійський франк",
  "DKK":"Данська крона","DOP":"Домініканське песо","DZD":"Алжирський динар","EGP":"Єгипетський фунт",
  "ERN":"Еритрейська накфа","ETB":"Ефіопський бир","EUR":"Євро","FJD":"Долар фіджі",
  "FKP":"Фунт Фолклендських островів","GBP":"Фунт стерлінгів","GEL":"Грузинський ларі","GHS":"Ганський седі",
  "GIP":"Гібралтарський фунт","GMD":"Гамбійський даласі","GNF":"Гвінейський франк","GTQ":"Гватемальський кетсаль",
  "GYD":"Гаянський долар","HKD":"Гонконгський долар","HNL":"Гондураська лемпіра","HRK":"Хорватська куна",
  "HTG":"Гаїтянський гурд","HUF":"Угорський форинт","IDR":"Індонезійська рупія","ILS":"Новий ізраїльський шекель",
  "INR":"Індійська рупія","IQD":"Іракський динар","IRR":"Іранський ріал","ISK":"Ісландська крона",
  "JMD":"Ямайський долар","JOD":"Йорданський динар","JPY":"Японська єна","KES":"Кенійський шилінг",
  "KGS":"Киргизький сом","KHR":"Камбоджійський рієль","KMF":"Коморський франк","KPW":"Північнокорейська вона",
  "KRW":"Південнокорейська вона","KWD":"Кувейтський динар","KYD":"Долар Кайманових островів","KZT":"Казахський тенге",
  "LAK":"Лаоський кіп","LBP":"Ліванський фунт","LKR":"Шрі-ланкійська рупія","LRD":"Ліберійський долар",
  "LSL":"Лесотський лоті","LYD":"Лівійський динар","MAD":"Марокканський дирхам","MDL":"Moldovskiy ley", "MD_":"Молдовський лей",
  "MGA":"Малагасійський аріарі","MKD":"Македонський денар","MMK":"М'янмський к'ят","MNT":"Монгольський тугрик",
  "MOP":"Патака Макао","MRU":"Мавританська угія","MUR":"Маврикійська рупія","MVR":"Мальдівська руфія",
  "MWK":"Малавійська квача","MXN":"Мексиканське песо","MYR":"Малайзійський рингіт","MZN":"Мозамбіцький метикал",
  "NAD":"Намібійський долар","NGN":"Нігерійська найра","NIO":"Нікарагуанська кордоба","NOK":"Норвезька крона",
  "NPR":"Непальська рупія","NZD":"Новозеландський долар","OMR":"Оманський ріал","PAB":"Панамське бальбоа",
  "PEN":"Перуанський сол","PGK":"Папуанська кіна","PHP":"Філіппінське песо","PKR":"Пакистанська рупія",
  "PLN":"Польський злотий","PYG":"Парагвайський гуарані","QAR":"Катарський ріал","RON":"Румунський лей",
  "RSD":"Сербський динар","RUB":"Російський рубль","RWF":"Руандійський франк","SAR":"Саудівський ріал",
  "SBD":"Долар Соломонових островів","SCR":"Сейшельська рупія","SDG":"Суданський фунт","SEK":"Шведська крона",
  "SGD":"Сінгапурський долар","SHP":"Фунт Святої Єлени","SLE":"Леоне Сьєрра-Леоне","SOS":"Сомалійський шилінг",
  "SRD":"Суринамський долар","SSP":"Південносуданський фунт","STN":"Добра Сан-Томе і Принсіпі","SYP":"Сирійський фунт",
  "SZL":"Свазілендський лілангені","THB":"Тайський бат","TJS":"Таджицький сомоні","TMT":"Туркменський манат",
  "TND":"Туніський динар","TOP":"Тонганська паанга","TRY":"Турецька ліра","TTD":"Долар Тринідаду і Тобаго",
  "TWD":"Новий тайванський долар","TZS":"Танзанійський шилінг","UAH":"Українська гривня","UGX":"Угандійський шилінг",
  "USD":"Долар США","UYU":"Уругвайське песо","UZS":"Узбецький сум","VES":"Венесуельський болівар",
  "VND":"В'єтнамський донг","VUV":"Вануатський вату","WST":"Самоанська тала","XAF":"Центральноафриканський франк КФА",
  "XCD":"Східнокарибський долар","XOF":"Західноафриканський франк КФА","XPF":"Тихоокеанський франк","YER":"Єменський ріал",
  "ZAR":"Південноафриканський ранд","ZMW":"Замбійська квача","ZWL":"Зімбабвійський долар"
};

// ── Резервні курси (на випадок відсутності інтернету), база = USD ───────
export const FALLBACK_RATES: Record<string, number> = {
  "USD": 1.0, "EUR": 0.92, "UAH": 41.5, "GBP": 0.79, "JPY": 156.0, "PLN": 4.0, "CHF": 0.88, "CAD": 1.39,
  "AUD": 1.53, "CNY": 7.25, "INR": 86.0, "TRY": 34.5, "CZK": 23.8, "SEK": 10.9, "NOK": 11.1, "DKK": 6.9,
  "HUF": 380.0, "RON": 4.6, "BGN": 1.8, "BRL": 5.6, "MXN": 18.5, "KRW": 1430.0, "ZAR": 18.5, "AED": 3.67,
  "SAR": 3.75, "ILS": 3.7, "SGD": 1.35, "HKD": 7.8, "NZD": 1.66, "THB": 34.0, "VND": 25400.0, "EGP": 50.0,
  "KZT": 495.0, "GEL": 2.7, "MDL": 17.7, "AZN": 1.7, "ARS": 1050.0, "CLP": 980.0, "COP": 4350.0, "PEN": 3.75
};

const SYMBOLS: Record<string, string> = {
  USD: "$", EUR: "€", UAH: "₴", GBP: "£", JPY: "¥", PLN: "zł",
  CNY: "¥", CHF: "₣", CZK: "Kč", TRY: "₺", INR: "₹", KRW: "₩",
  RUB: "₽", BRL: "R$", CAD: "C$", AUD: "A$", VND: "₫", THB: "฿", ILS: "₪"
};

interface FinanceCalculatorToolProps {
  userProfile: UserProfile | null;
  onNotify: (message: string, type: "success" | "error" | "info") => void;
}

export type CalcTab = "compound" | "passive" | "compare" | "goal" | "whatif" | "fx" | "ai";

interface ChatMessage {
  role: "user" | "assistant" | "error";
  content: string;
}

export default function FinanceCalculatorTool({ userProfile, onNotify }: FinanceCalculatorToolProps) {
  const [activeTab, setActiveTab] = useState<CalcTab>("compound");
  const [globalCurrency, setGlobalCurrency] = useState<string>("UAH");

  // Rates variables
  const [rates, setRates] = useState<Record<string, number>>(FALLBACK_RATES);
  const [timeLastUpdate, setTimeLastUpdate] = useState<string>("");
  const [isLive, setIsLive] = useState<boolean>(false);
  const [isLoadingRates, setIsLoadingRates] = useState<boolean>(false);
  const [ratesSearch, setRatesSearch] = useState<string>("");

  // 1. Складний відсоток (Compound Interest)
  const [cInitial, setCInitial] = useState<number>(50000);
  const [cMonthly, setCMonthly] = useState<number>(5000);
  const [cRate, setCRate] = useState<number>(12);
  const [cYears, setCYears] = useState<number>(15);
  const [cCompoundingPeriods, setCCompoundingPeriods] = useState<number>(12); // monthly(12), quarterly(4), annual(1)

  // 2. Пасивний дохід (Passive Income)
  const [pIncome, setPIncome] = useState<number>(30000);
  const [pSavingsRate, setPSavingsRate] = useState<number>(20);
  const [pInvestmentRate, setPInvestmentRate] = useState<number>(12);
  const [pTargetPassive, setPTargetPassive] = useState<number>(20000);

  // 3. Порівняння сценаріїв (Compare Scenarios)
  const [cmpAName, setCmpAName] = useState<string>("Депозит");
  const [cmpAPrincipal, setCmpAPrincipal] = useState<number>(50000);
  const [cmpAMonthly, setCmpAMonthly] = useState<number>(5000);
  const [cmpARate, setCmpARate] = useState<number>(10);

  const [cmpBName, setCmpBName] = useState<string>("Індексний фонд");
  const [cmpBPrincipal, setCmpBPrincipal] = useState<number>(50000);
  const [cmpBMonthly, setCmpBMonthly] = useState<number>(5000);
  const [cmpBRate, setCmpBRate] = useState<number>(14);
  const [cmpYears, setCmpYears] = useState<number>(15);

  // 4. Фінансова ціль (Financial Goal)
  const [gName, setGName] = useState<string>("Перший внесок на квартиру");
  const [gTarget, setGTarget] = useState<number>(1000000);
  const [gCurrent, setGCurrent] = useState<number>(100000);
  const [gYears, setGYears] = useState<number>(5);
  const [gRate, setGRate] = useState<number>(12);

  // 5. Вартість зволікання (What-If Delay)
  const [wMonthly, setWMonthly] = useState<number>(5000);
  const [wRate, setWRate] = useState<number>(12);
  const [wTotalHorizon, setWTotalHorizon] = useState<number>(20);
  const [wDelayYears, setWDelayYears] = useState<number>(5);

  // 6. Курси валют (Currency Converter)
  const [fxAmount, setFxAmount] = useState<number>(1000);
  const [fxFrom, setFxFrom] = useState<string>("USD");
  const [fxTo, setFxTo] = useState<string>("UAH");

  // 7. AI-консультант (AI chat states)
  const [aiQuestion, setAiQuestion] = useState<string>("");
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [isAiLoading, setIsAiLoading] = useState<boolean>(false);
  const chatScrollRef = useRef<HTMLDivElement>(null);

  // Fetch exchange rates on mount
  useEffect(() => {
    const fetchRates = async () => {
      setIsLoadingRates(true);
      try {
        const response = await fetch("https://open.er-api.com/v6/latest/USD");
        if (!response.ok) throw new Error("API Connection failed");
        const data = await response.json();
        if (data && data.result === "success" && data.rates) {
          setRates(data.rates);
          setTimeLastUpdate(data.time_last_update_utc || "");
          setIsLive(true);
        }
      } catch (err) {
        console.warn("Using offline fallback exchange rates.", err);
        setRates(FALLBACK_RATES);
        setIsLive(false);
      } finally {
        setIsLoadingRates(false);
      }
    };
    fetchRates();
  }, []);

  // Set default currency values when global currency selection changes
  const handleGlobalCurrencyChange = (newCode: string) => {
    const prevCode = globalCurrency;
    setGlobalCurrency(newCode);

    // Helper multiplier to scale defaults
    const scale = (val: number) => {
      const prevRate = rates[prevCode] || 1;
      const nextRate = rates[newCode] || 1;
      return Math.round((val / prevRate) * nextRate);
    };

    setCInitial(scale(cInitial));
    setCMonthly(scale(cMonthly));

    setPIncome(scale(pIncome));
    setPTargetPassive(scale(pTargetPassive));

    setCmpAPrincipal(scale(cmpAPrincipal));
    setCmpAMonthly(scale(cmpAMonthly));
    setCmpBPrincipal(scale(cmpBPrincipal));
    setCmpBMonthly(scale(cmpBMonthly));

    setGTarget(scale(gTarget));
    setGCurrent(scale(gCurrent));

    setWMonthly(scale(wMonthly));
  };

  // Chat auto scroll
  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [chatHistory, isAiLoading]);

  // General formatting utilities
  const getCurrencySymbol = (code: string) => SYMBOLS[code] || `${code} `;

  const formatValue = (num: number, code = globalCurrency) => {
    const sym = getCurrencySymbol(code);
    const textNum = Math.round(num).toLocaleString("uk-UA");
    return /^[A-Z]/.test(sym) ? `${sym}\u00a0${textNum}` : `${textNum}\u00a0${sym}`;
  };

  const formatShortValue = (num: number, code = globalCurrency) => {
    const sym = getCurrencySymbol(code);
    const suffix = /^[A-Z]/.test(sym) ? `${sym}\u00a0` : `\u00a0${sym}`;
    const absVal = Math.abs(num);
    if (absVal >= 1_000_000) {
      return `${(num / 1_000_000).toFixed(2)}M${suffix}`;
    }
    if (absVal >= 10_000) {
      return `${(num / 1000).toFixed(1)}k${suffix}`;
    }
    return formatValue(num, code);
  };

  // Conversion logic
  const convertCurrency = (amount: number, from: string, to: string) => {
    const rFrom = rates[from] || 1;
    const rTo = rates[to] || 1;
    return (amount / rFrom) * rTo;
  };

  // ── Tab 1 Logic: Compound Interest ──
  const p1_n = cCompoundingPeriods;
  const p1_r = cRate / 100;
  const p1_rn = p1_r / p1_n;

  const getCompoundFV = (y: number) => {
    const N = p1_n * y;
    if (p1_rn === 0) return cInitial + cMonthly * 12 * y;
    const periodicContribution = cMonthly * (12 / p1_n);
    return cInitial * Math.pow(1 + p1_rn, N) + periodicContribution * ((Math.pow(1 + p1_rn, N) - 1) / p1_rn);
  };

  const cFinalAmount = getCompoundFV(cYears);
  const cTotalContributions = cInitial + (cMonthly * 12 * cYears);
  const cEarnedInterest = Math.max(0, cFinalAmount - cTotalContributions);
  const cGrowthMultiplier = cTotalContributions > 0 ? cFinalAmount / cTotalContributions : 0;
  const ruleOf72 = cRate > 0 ? Math.round(72 / cRate) : "∞";

  const cYearlyRows = Array.from({ length: cYears }, (_, idx) => {
    const y = idx + 1;
    const total = getCompoundFV(y);
    const own = cInitial + (cMonthly * 12 * y);
    return { year: y, own, total, interest: Math.max(0, total - own) };
  });

  // ── Tab 2 Logic: Passive Income ──
  const p2_mo = pIncome * pSavingsRate / 100;
  const p2_rmo = pInvestmentRate / 100 / 12;

  const getPassiveFV = (y: number) => {
    const N = y * 12;
    if (p2_rmo === 0) return p2_mo * N;
    return p2_mo * ((Math.pow(1 + p2_rmo, N) - 1) / p2_rmo);
  };

  const pCap15 = getPassiveFV(15);
  const pPassive15 = pCap15 * 0.06 / 12; // 6% SWR method

  let yearsToPassiveGoal = "> 60 р.";
  if (pTargetPassive > 0) {
    const neededCapital = pTargetPassive * 12 / 0.06;
    for (let y = 1; y <= 60; y++) {
      if (getPassiveFV(y) >= neededCapital) {
        yearsToPassiveGoal = `${y} р.`;
        break;
      }
    }
  }

  const pYearlyRows = Array.from({ length: 15 }, (_, i) => {
    const y = i + 1;
    const total = getPassiveFV(y);
    const own = p2_mo * 12 * y;
    const passiveProduct = total * 0.06 / 12;
    const percentOfIncome = pIncome > 0 ? ((passiveProduct / pIncome) * 100).toFixed(1) + "%" : "—";
    return { year: y, own, total, passiveProduct, percentOfIncome };
  });

  // ── Tab 3 Logic: Scenario Comparison ──
  const cmpA_rn = cmpARate / 100 / 12;
  const cmpB_rn = cmpBRate / 100 / 12;

  const getCmpAFV = (y: number) => {
    const N = 12 * y;
    if (cmpA_rn === 0) return cmpAPrincipal + cmpAMonthly * 12 * y;
    return cmpAPrincipal * Math.pow(1 + cmpA_rn, N) + cmpAMonthly * ((Math.pow(1 + cmpA_rn, N) - 1) / cmpA_rn);
  };

  const getCmpBFV = (y: number) => {
    const N = 12 * y;
    if (cmpB_rn === 0) return cmpBPrincipal + cmpBMonthly * 12 * y;
    return cmpBPrincipal * Math.pow(1 + cmpB_rn, N) + cmpBMonthly * ((Math.pow(1 + cmpB_rn, N) - 1) / cmpB_rn);
  };

  const finA = getCmpAFV(cmpYears);
  const finB = getCmpBFV(cmpYears);
  const diffAmount = finB - finA;
  const diffPct = finA > 0 ? (diffAmount / finA) * 100 : 0;
  const cmpWinner = diffAmount >= 0 ? cmpBName : cmpAName;
  const cmpLoser = diffAmount >= 0 ? cmpAName : cmpBName;

  const cmpYearlyRows = Array.from({ length: cmpYears }, (_, i) => {
    const y = i + 1;
    const aVal = getCmpAFV(y);
    const bVal = getCmpBFV(y);
    return { year: y, aVal, bVal, diff: bVal - aVal };
  });

  // ── Tab 4 Logic: Financial Goal ──
  const g_rmo = gRate / 100 / 12;
  const g_N = gYears * 12;
  const fvCurrentSavings = g_rmo === 0 ? gCurrent : gCurrent * Math.pow(1 + g_rmo, g_N);
  const remainingGoalAmount = gTarget - fvCurrentSavings;

  let gMonthlyNeeded = 0;
  if (remainingGoalAmount > 0) {
    if (g_rmo === 0) {
      gMonthlyNeeded = remainingGoalAmount / g_N;
    } else {
      gMonthlyNeeded = remainingGoalAmount * g_rmo / (Math.pow(1 + g_rmo, g_N) - 1);
    }
  }

  const getGoalFVAt = (y: number) => {
    const n = y * 12;
    const fvCurrent = g_rmo === 0 ? gCurrent : gCurrent * Math.pow(1 + g_rmo, n);
    const fvSavings = g_rmo === 0 ? gMonthlyNeeded * n : gMonthlyNeeded * ((Math.pow(1 + g_rmo, n) - 1) / g_rmo);
    return fvCurrent + fvSavings;
  };

  const projectedGoalCapital = getGoalFVAt(gYears);
  const goalCompletionPercentage = gTarget > 0 ? Math.min(100, (projectedGoalCapital / gTarget) * 100) : 0;

  const gYearlyRows = Array.from({ length: gYears }, (_, i) => {
    const y = i + 1;
    return { year: y, value: getGoalFVAt(y) };
  });

  // ── Tab 5 Logic: Cost of Waiting ──
  const w_rmo = wRate / 1050 / 12; // Adjusted rate coefficient
  const getWaitingFV = (months: number) => {
    const r = wRate / 100 / 12;
    if (months <= 0) return 0;
    if (r === 0) return wMonthly * months;
    return wMonthly * ((Math.pow(1 + r, months) - 1) / r);
  };

  const fvStartNow = getWaitingFV(wTotalHorizon * 12);
  const activeInvestingMonths = Math.max(0, (wTotalHorizon - wDelayYears) * 12);
  const fvDelayedStart = getWaitingFV(activeInvestingMonths);
  const delayPrice = fvStartNow - fvDelayedStart;
  const delayLossPct = fvStartNow > 0 ? (delayPrice / fvStartNow) * 100 : 0;

  const wYearlyRows = Array.from({ length: wTotalHorizon }, (_, i) => {
    const y = i + 1;
    const nowCapital = getWaitingFV(y * 12);
    const delayedMonths = Math.max(0, (y - wDelayYears) * 12);
    const delayedCapital = getWaitingFV(delayedMonths);
    return { year: y, nowCapital, delayedCapital };
  });

  // ── Tab 6 Logic: Currency Converter ──
  const fxResult = convertCurrency(fxAmount, fxFrom, fxTo);
  const fxRate = rates[fxTo] / (rates[fxFrom] || 1);

  const swapSelectedCurrencies = () => {
    const temp = fxFrom;
    setFxFrom(fxTo);
    setFxTo(temp);
  };

  const uahRate = rates["UAH"] || 41.5;
  const priorityCodes = ["USD", "EUR", "UAH", "GBP", "PLN", "CHF", "CAD", "JPY", "CNY", "TRY", "CZK"];
  const sortedCurrencyCodes = Object.keys(rates).sort((a, b) => {
    const aPri = priorityCodes.indexOf(a);
    const bPri = priorityCodes.indexOf(b);
    if (aPri !== -1 && bPri !== -1) return aPri - bPri;
    if (aPri !== -1) return -1;
    if (bPri !== -1) return 1;
    return a.localeCompare(b);
  });

  const filteredCurrencyCodes = sortedCurrencyCodes.filter(code => {
    const search = ratesSearch.toUpperCase();
    const name = (CURRENCY_NAMES[code] || "").toUpperCase();
    return code.includes(search) || name.includes(search);
  });

  // ── Tab 7 Logic: AI Advisor Q&A ──
  const getContextJSONState = () => {
    return {
      currency: globalCurrency,
      compound_interest: {
        initial: cInitial,
        monthly: cMonthly,
        rate: cRate,
        years: cYears,
        compounding_periods_per_year: cCompoundingPeriods
      },
      passive_income: {
        current_income: pIncome,
        savings_rate_pct: pSavingsRate,
        investment_rate_pct: pInvestmentRate,
        target_passive: pTargetPassive
      },
      scenario_comparison: {
        scenario_A: { name: cmpAName, principal: cmpAPrincipal, monthly: cmpAMonthly, rate: cmpARate },
        scenario_B: { name: cmpBName, principal: cmpBPrincipal, monthly: cmpBMonthly, rate: cmpBRate },
        horizon_years: cmpYears
      },
      financial_goal: {
        name: gName,
        target_amount: gTarget,
        current_accumified: gCurrent,
        horizon_years: gYears,
        annual_expected_rate: gRate
      },
      cost_of_waiting: {
        monthly_input: wMonthly,
        rate_pct: wRate,
        horizon_years: wTotalHorizon,
        delay_years: wDelayYears
      }
    };
  };

  const executeAIChatQuery = async (queryText: string) => {
    if (isAiLoading || !queryText.trim()) return;

    setIsAiLoading(true);
    setAiQuestion("");

    // Push message to local history
    const nextHistory = [...chatHistory, { role: "user", content: queryText } as ChatMessage];
    setChatHistory(nextHistory);

    try {
      const response = await fetch("/api/calculator-ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          history: nextHistory,
          context: getContextJSONState(),
          currency: globalCurrency
        })
      });

      if (!response.ok) {
        throw new Error(`Помилка API (Код ${response.status})`);
      }

      const resData = await response.json();
      if (resData.error) {
        throw new Error(resData.error);
      }

      setChatHistory(prev => [...prev, { role: "assistant", content: resData.answer } as ChatMessage]);
    } catch (err: any) {
      setChatHistory(prev => [...prev, { role: "error", content: err.message || "Не вдалося з'єднатися з AI-сервером" } as ChatMessage]);
    } finally {
      setIsAiLoading(false);
    }
  };

  const handleChipClick = (msg: string) => {
    executeAIChatQuery(msg);
  };

  const renderSimpleMarkdown = (text: string) => {
    // Basic Markdown Converter safely formatted for CSS styles in React
    let html = text
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");

    // bold
    html = html.replace(/\*\*([^*]+)\*\*/g, "<strong class='text-emerald-400 font-bold'>$1</strong>");
    // headers
    html = html.replace(/^### (.*)$/gm, "<h4 class='text-sm font-black text-amber-500 uppercase tracking-widest mt-4 mb-2'>$1</h4>");
    html = html.replace(/^## (.*)$/gm, "<h3 class='text-base font-extrabold text-white mt-5 mb-2.5'>$1</h3>");
    // bullets
    html = html.replace(/^\s*-\s+(.*)$/gm, "<li class='list-disc list-inside ml-4 mt-1 text-slate-300'>$1</li>");
    // paragraphs
    html = html.replace(/\n/g, "<br />");

    return <div dangerouslySetInnerHTML={{ __html: html }} className="leading-relaxed whitespace-pre-wrap text-slate-350" />;
  };

  return (
    <div id="ask-advanced-calculator" className="bg-[#0b0c10] border border-slate-900 rounded-3xl p-4 sm:p-8 backdrop-blur-md relative overflow-hidden shadow-2xl selection:bg-emerald-500/35 animate-fade-in">
      {/* Decorative gradients */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-10 w-80 h-80 bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Main header block matching the visual style */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 border-b border-slate-900 pb-6 mb-6">
        <div className="flex items-center gap-3.5">
          <div className="w-14 h-14 bg-gradient-to-br from-emerald-500/10 to-teal-500/10 border border-emerald-500/20 rounded-2xl flex items-center justify-center text-emerald-400 shadow-xl shadow-emerald-500/5">
            <Calculator className="w-7 h-7" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-display font-black text-white uppercase tracking-wider">
              Універсальний Калькулятор Свободи 🧮
            </h1>
            <p className="text-slate-400 text-xs mt-1">
              Мульти-інструмент капіталізації • Складні відсотки • FIRE-планування • Аналіз зволікання • Live валюти
            </p>
          </div>
        </div>

        {/* Global base currency selector */}
        <div className="flex items-center gap-2 bg-slate-900/60 border border-slate-850 px-4 py-2.5 rounded-xl self-start md:self-auto shrink-0 shadow-inner">
          <Globe className="w-4 h-4 text-emerald-400 shrink-0" />
          <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 font-mono">
            Базова валюта:
          </span>
          <select
            value={globalCurrency}
            onChange={(e) => handleGlobalCurrencyChange(e.target.value)}
            className="bg-slate-950 text-xs font-bold text-emerald-400 focus:outline-none cursor-pointer rounded-lg border border-emerald-500/20 px-2.5 py-1"
          >
            {sortedCurrencyCodes.slice(0, 20).map((code) => (
              <option key={code} value={code}>
                {code} — {CURRENCY_NAMES[code] || code}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Primary Toolbar Selector tabs */}
      <div className="flex flex-wrap gap-2.5 mb-8 bg-slate-950/60 border border-slate-900 p-1.5 rounded-2xl">
        <button
          onClick={() => setActiveTab("compound")}
          className={`px-4.5 py-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all duration-200 cursor-pointer flex items-center gap-2 shrink-0 ${
            activeTab === "compound"
              ? "bg-emerald-500 text-slate-950 font-black shadow-lg shadow-emerald-500/10"
              : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/40"
          }`}
        >
          <TrendingUp className="w-4 h-4 shrink-0" />
          <span>Складний відсоток</span>
        </button>

        <button
          onClick={() => setActiveTab("passive")}
          className={`px-4.5 py-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all duration-200 cursor-pointer flex items-center gap-2 shrink-0 ${
            activeTab === "passive"
              ? "bg-emerald-500 text-slate-950 font-black shadow-lg shadow-emerald-500/10"
              : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/40"
          }`}
        >
          <Coins className="w-4 h-4 shrink-0" />
          <span>Пасивний дохід</span>
        </button>

        <button
          onClick={() => setActiveTab("compare")}
          className={`px-4.5 py-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all duration-200 cursor-pointer flex items-center gap-2 shrink-0 ${
            activeTab === "compare"
              ? "bg-emerald-500 text-slate-950 font-black shadow-lg shadow-emerald-500/10"
              : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/40"
          }`}
        >
          <Landmark className="w-4 h-4 shrink-0" />
          <span>Сценарії</span>
        </button>

        <button
          onClick={() => setActiveTab("goal")}
          className={`px-4.5 py-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all duration-200 cursor-pointer flex items-center gap-2 shrink-0 ${
            activeTab === "goal"
              ? "bg-emerald-500 text-slate-950 font-black shadow-lg shadow-emerald-500/10"
              : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/40"
          }`}
        >
          <Target className="w-4 h-4 shrink-0" />
          <span>Фінансова ціль</span>
        </button>

        <button
          onClick={() => setActiveTab("whatif")}
          className={`px-4.5 py-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all duration-200 cursor-pointer flex items-center gap-2 shrink-0 ${
            activeTab === "whatif"
              ? "bg-emerald-500 text-slate-950 font-black shadow-lg shadow-emerald-500/10"
              : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/40"
          }`}
        >
          <Hourglass className="w-4 h-4 shrink-0" />
          <span>Ціна зволікання</span>
        </button>

        <button
          onClick={() => setActiveTab("fx")}
          className={`px-4.5 py-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all duration-200 cursor-pointer flex items-center gap-2 shrink-0 ${
            activeTab === "fx"
              ? "bg-emerald-500 text-slate-950 font-black shadow-lg shadow-emerald-500/10"
              : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/40"
          }`}
        >
          <ArrowLeftRight className="w-4 h-4 shrink-0" />
          <span>Конвертер й Курси {isLive ? "⚡" : "💤"}</span>
        </button>

        <button
          onClick={() => setActiveTab("ai")}
          className={`px-4.5 py-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all duration-200 cursor-pointer flex items-center gap-2 ml-auto shrink-0 ${
            activeTab === "ai"
              ? "bg-amber-400 text-slate-950 font-black shadow-lg shadow-amber-450/15"
              : "text-amber-400 hover:text-amber-300 hover:bg-amber-500/5 border border-dashed border-amber-500/20"
          }`}
        >
          <Sparkles className="w-4 h-4 shrink-0" />
          <span>AI-Консультант ✨</span>
        </button>
      </div>

      {/* Grid container dividing side control input & graphical readout charts screen */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* ========================================================================= */}
        {/* ======================= TAB 1: COMPOUND INTEREST ======================== */}
        {/* ========================================================================= */}
        {activeTab === "compound" && (
          <>
            {/* Input Controls */}
            <div className="lg:col-span-5 space-y-5">
              <div className="bg-[#0e0f14] border border-slate-900 rounded-3xl p-5 space-y-5">
                <span className="text-[10px] uppercase font-bold tracking-widest text-slate-500 font-mono block">Параметри Складного Відсотка</span>
                
                <div>
                  <label className="text-xs text-slate-400 flex justify-between items-center mb-2 font-semibold">
                    <span>Початковий куш ({globalCurrency}):</span>
                    <span className="font-mono text-emerald-400 font-bold">{formatValue(cInitial)}</span>
                  </label>
                  <input
                    type="number"
                    value={cInitial}
                    onChange={(e) => setCInitial(Math.max(0, Number(e.target.value)))}
                    className="w-full bg-slate-950 border border-slate-850 px-3 py-2 rounded-xl text-sm font-mono text-white focus:outline-none focus:border-emerald-500/40"
                  />
                </div>

                <div>
                  <label className="text-xs text-slate-400 flex justify-between items-center mb-2 font-semibold">
                    <span>Щомісячне поповнення ({globalCurrency}):</span>
                    <span className="font-mono text-emerald-400 font-bold">{formatValue(cMonthly)}</span>
                  </label>
                  <input
                    type="number"
                    value={cMonthly}
                    onChange={(e) => setCMonthly(Math.max(0, Number(e.target.value)))}
                    className="w-full bg-slate-950 border border-slate-850 px-3 py-2 rounded-xl text-sm font-mono text-white focus:outline-none focus:border-emerald-500/40"
                  />
                </div>

                <div>
                  <label className="text-xs text-slate-400 flex justify-between items-center mb-2 font-semibold">
                    <span>Річна відсоткова ставка (%):</span>
                    <span className="font-mono text-indigo-400 font-bold">{cRate}% / рік</span>
                  </label>
                  <input
                    type="number"
                    value={cRate}
                    min="0.1"
                    max="100"
                    step="0.5"
                    onChange={(e) => setCRate(Math.max(0.1, Math.min(100, Number(e.target.value))))}
                    className="w-full bg-slate-950 border border-slate-850 px-3 py-2 rounded-xl text-sm font-mono text-white focus:outline-none focus:border-emerald-500/40"
                  />
                  <p className="text-[10px] text-slate-500 mt-1">Депозит: ~10–18% • Облігації ОВДП: ~15–20% • Індекс S&P500: ~10–14%</p>
                </div>

                <div>
                  <div className="flex justify-between items-center text-xs text-slate-400 mb-2 font-semibold">
                    <span>Термін капіталізації:</span>
                    <span className="font-mono text-emerald-400 font-bold">{cYears} років</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="50"
                    value={cYears}
                    onChange={(e) => setCYears(Number(e.target.value))}
                    className="w-full accent-emerald-500 bg-slate-950 rounded-lg cursor-pointer h-1.5"
                  />
                  <div className="flex justify-between text-[9px] font-mono text-slate-550 mt-1">
                    <span>1 рік</span>
                    <span>25 р.</span>
                    <span>50 років</span>
                  </div>
                </div>

                <div>
                  <label className="text-xs text-slate-400 block mb-2 font-semibold">Режим капіталізації відсотків:</label>
                  <select
                    value={cCompoundingPeriods}
                    onChange={(e) => setCCompoundingPeriods(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-850 px-3 py-2.5 rounded-xl text-xs text-slate-200 cursor-pointer focus:outline-none focus:border-emerald-500/40"
                  >
                    <option value={12}>Щомісяця (12 разів/рік)</option>
                    <option value={4}>Щокварталу (4 рази/рік)</option>
                    <option value={1}>Щорічно (1 раз/рік)</option>
                  </select>
                </div>
              </div>

              {/* Advice helper block */}
              <button
                onClick={() => {
                  setActiveTab("ai");
                  executeAIChatQuery("Проаналізуй детально мій сценарій 'Складний відсоток'. Слабкі сторони та поради щодо прискорення.");
                }}
                className="w-full py-4 bg-gradient-to-r from-amber-450 to-amber-500 hover:from-amber-400 hover:to-amber-450 text-slate-950 font-black text-xs uppercase tracking-widest rounded-xl shadow-lg transition-transform active:scale-95 flex items-center justify-center gap-2 cursor-pointer font-mono"
              >
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>Отримати Коментар AI ⚡</span>
              </button>
            </div>

            {/* Readout Results Screen */}
            <div className="lg:col-span-7 space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="bg-slate-950/30 border border-slate-900 p-4 rounded-2xl text-center">
                  <span className="text-[9px] font-black uppercase text-slate-500 font-mono tracking-wider block">Сума на кінець</span>
                  <p className="text-base font-black text-rose-450 font-mono mt-1">{formatShortValue(cFinalAmount)}</p>
                </div>
                <div className="bg-slate-955/20 border border-emerald-500/10 p-4 rounded-2xl text-center">
                  <span className="text-[9px] font-black uppercase text-emerald-400/80 font-mono tracking-wider block">Прибуток з %</span>
                  <p className="text-base font-black text-emerald-400 font-mono mt-1">{formatShortValue(cEarnedInterest)}</p>
                </div>
                <div className="bg-slate-955/20 border border-blue-500/10 p-4 rounded-2xl text-center">
                  <span className="text-[9px] font-black uppercase text-blue-400/80 font-mono tracking-wider block">Власні вкладення</span>
                  <p className="text-base font-black text-blue-450 font-mono mt-1">{formatShortValue(cTotalContributions)}</p>
                </div>
                <div className="bg-slate-955/20 border border-slate-900 p-4 rounded-2xl text-center">
                  <span className="text-[9px] font-black uppercase text-slate-500 font-mono tracking-wider block">Приріст капіталу</span>
                  <p className="text-base font-black text-amber-400 font-mono mt-1">{cGrowthMultiplier.toFixed(2)}×</p>
                </div>
              </div>

              {/* Custom SVG Graphical Chart representation */}
              <div className="bg-[#0e0f14] border border-slate-900 rounded-3xl p-5 space-y-4">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-slate-350">Графік Накопичення Капіталу</span>
                  <span className="text-[9px] uppercase tracking-wider font-mono text-slate-500">Наведіть на стовпець</span>
                </div>

                <div className="h-44 w-full flex items-end justify-between gap-1 pt-6 border-b border-slate-900 relative">
                  {/* Grid lines */}
                  <div className="absolute inset-x-0 top-1/4 border-t border-slate-900/50 pointer-events-none" />
                  <div className="absolute inset-x-0 top-2/4 border-t border-slate-900/50 pointer-events-none" />
                  <div className="absolute inset-x-0 top-3/4 border-t border-slate-900/50 pointer-events-none" />

                  {cYearlyRows.map((item) => {
                    const maxVal = Math.max(1, cFinalAmount);
                    const totalPct = (item.total / maxVal) * 100;
                    const ownPct = (item.own / maxVal) * 100;
                    const showLabel = cYears <= 15 ? true : (item.year % 5 === 0 || item.year === 1);

                    return (
                      <div key={item.year} className="flex-1 h-full flex flex-col justify-end items-center group relative cursor-pointer">
                        <div className="absolute bottom-full mb-2 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-950 border border-slate-850 p-2.5 rounded-xl shadow-2xl pointer-events-none z-10 w-36 font-mono text-[10px] space-y-1">
                          <p className="font-bold text-white uppercase text-[8px] tracking-widest text-amber-500">Рік {item.year}</p>
                          <p className="text-emerald-400">Капітал: {formatShortValue(item.total)}</p>
                          <p className="text-blue-400">Внески: {formatShortValue(item.own)}</p>
                          <p className="text-slate-400">Відсотки: {formatShortValue(item.interest)}</p>
                        </div>

                        <div className="w-full relative h-[90%] flex flex-col justify-end">
                          <div style={{ height: `${totalPct}%` }} className="w-full bg-emerald-500/80 rounded-t group-hover:bg-emerald-450 transition-all absolute bottom-0 shadow-lg shadow-emerald-500/10" />
                          <div style={{ height: `${ownPct}%` }} className="w-full bg-blue-500/90 rounded-t group-hover:bg-blue-450 transition-all absolute bottom-0 z-[1] shadow" />
                        </div>

                        <span className="text-[8px] font-mono font-bold text-slate-500 group-hover:text-amber-500 mt-1 h-3 block">
                          {showLabel ? `${item.year}р` : ""}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <div className="flex gap-5 justify-center text-[10px] font-bold text-slate-500">
                  <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-blue-500" /><span>Власні внески</span></div>
                  <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-emerald-500" /><span>Капітал з відсотками</span></div>
                </div>
              </div>

              {/* Informative Rule of 72 text */}
              <div className="p-4 bg-emerald-500/5 border border-emerald-500/15 rounded-2xl text-xs text-emerald-300 leading-relaxed flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>
                  💪 <strong>Правило 72:</strong> При ставці <strong>{cRate}%</strong> твої робочі накопичення з легкістю подвояться самі по собі кожні <strong>{ruleOf72} років</strong> без твоїх нових внесків!
                </span>
              </div>

              {/* Yearly Breakdown Table */}
              <div className="bg-[#0e0f14] border border-slate-900 rounded-3xl p-5 space-y-3.5">
                <span className="text-[10px] uppercase font-bold tracking-widest text-slate-500 font-mono block">Річна таблиця капіталу</span>
                <div className="max-h-52 overflow-y-auto pr-1 border border-slate-900 rounded-xl">
                  <table className="w-full text-left text-xs mb-0">
                    <thead className="bg-[#07080b] text-slate-450 uppercase text-[9px] font-black tracking-wider border-b border-slate-900">
                      <tr>
                        <th className="py-2.5 px-3">Рік</th>
                        <th className="py-2.5 px-3">Власні внески</th>
                        <th className="py-2.5 px-3">Капітал</th>
                        <th className="py-2.5 px-3">Прибуток з %</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-900 font-mono text-slate-300">
                      {cYearlyRows.map((item) => (
                        <tr key={item.year} className="hover:bg-slate-950/50 transition-colors">
                          <td className="py-2 px-3 font-semibold text-amber-500">{item.year}р</td>
                          <td className="py-2 px-3">{formatValue(item.own)}</td>
                          <td className="py-2 px-3 font-bold text-white">{formatValue(item.total)}</td>
                          <td className="py-2 px-3 text-emerald-400">{formatValue(item.interest)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </>
        )}

        {/* ========================================================================= */}
        {/* ======================= TAB 2: PASSIVE INCOME =========================== */}
        {/* ========================================================================= */}
        {activeTab === "passive" && (
          <>
            <div className="lg:col-span-5 space-y-5">
              <div className="bg-[#0e0f14] border border-slate-900 rounded-3xl p-5 space-y-5">
                <span className="text-[10px] uppercase font-bold tracking-widest text-slate-500 font-mono block">Пасивний дохід за 15 років</span>

                <div>
                  <label className="text-xs text-slate-400 flex justify-between items-center mb-2 font-semibold">
                    <span>Поточний місячний дохід ({globalCurrency}):</span>
                    <span className="font-mono text-white font-bold">{formatValue(pIncome)} / міс</span>
                  </label>
                  <input
                    type="number"
                    value={pIncome}
                    onChange={(e) => setPIncome(Math.max(0, Number(e.target.value)))}
                    className="w-full bg-slate-950 border border-slate-850 px-3 py-2 rounded-xl text-sm font-mono text-white focus:outline-none focus:border-emerald-500/40"
                  />
                </div>

                <div>
                  <div className="flex justify-between items-center text-xs text-slate-400 mb-2 font-semibold">
                    <span>Частка заощаджень на інвестиції:</span>
                    <span className="font-mono text-emerald-400 font-bold">{pSavingsRate}% ({formatValue(p2_mo)}/міс)</span>
                  </div>
                  <input
                    type="range"
                    min="5"
                    max="80"
                    step="5"
                    value={pSavingsRate}
                    onChange={(e) => setPSavingsRate(Number(e.target.value))}
                    className="w-full accent-emerald-500 bg-slate-950 rounded-lg cursor-pointer h-1.5"
                  />
                  <div className="flex justify-between text-[9px] font-mono text-slate-550 mt-1">
                    <span>5% (Мінім)</span>
                    <span>40% (Досвід)</span>
                    <span>80% (Максимум)</span>
                  </div>
                </div>

                <div>
                  <label className="text-xs text-slate-400 flex justify-between items-center mb-2 font-semibold">
                    <span>Річна ставка інвестування (%):</span>
                    <span className="font-mono text-indigo-400 font-bold">{pInvestmentRate}% / рік</span>
                  </label>
                  <input
                    type="number"
                    value={pInvestmentRate}
                    min="0.1"
                    max="50"
                    step="0.5"
                    onChange={(e) => setPInvestmentRate(Math.max(0.1, Math.min(50, Number(e.target.value))))}
                    className="w-full bg-slate-950 border border-slate-850 px-3 py-2 rounded-xl text-sm font-mono text-white focus:outline-none focus:border-emerald-500/40"
                  />
                </div>

                <div>
                  <label className="text-xs text-slate-400 flex justify-between items-center mb-2 font-semibold">
                    <span>Цільовий пасивний дохід / міс ({globalCurrency}):</span>
                    <span className="font-mono text-emerald-400 font-bold">{formatValue(pTargetPassive)} / міс</span>
                  </label>
                  <input
                    type="number"
                    value={pTargetPassive}
                    onChange={(e) => setPTargetPassive(Math.max(0, Number(e.target.value)))}
                    className="w-full bg-slate-950 border border-slate-850 px-3 py-2 rounded-xl text-sm font-mono text-white focus:outline-none focus:border-emerald-500/40"
                  />
                  <p className="text-[10px] text-slate-500 mt-1">Орієнтир: 50-70% вашого активного доходу.</p>
                </div>
              </div>

              <button
                onClick={() => {
                  setActiveTab("ai");
                  executeAIChatQuery("Моя ціль – пасивний дохід. Переглянь розрахунки моєго 15-річного FIRE плану та розпиши оптимальні інвестиційні джерела.");
                }}
                className="w-full py-4 bg-gradient-to-r from-amber-450 to-amber-500 hover:from-amber-400 hover:to-amber-450 text-slate-950 font-black text-xs uppercase tracking-widest rounded-xl shadow-lg transition-transform active:scale-95 flex items-center justify-center gap-2 cursor-pointer font-mono"
              >
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>Оцінити Реалістичність з AI ⭐</span>
              </button>
            </div>

            <div className="lg:col-span-7 space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="bg-slate-955/20 border border-slate-900 p-4 rounded-2xl text-center">
                  <span className="text-[9px] font-black uppercase text-slate-500 font-mono tracking-wider block">Місячний внесок</span>
                  <p className="text-base font-black text-white font-mono mt-1">{formatValue(p2_mo)}</p>
                </div>
                <div className="bg-slate-955/20 border border-emerald-500/10 p-4 rounded-2xl text-center">
                  <span className="text-[9px] font-black uppercase text-emerald-400/80 font-mono tracking-wider block">Капітал за 15р</span>
                  <p className="text-base font-black text-emerald-400 font-mono mt-1">{formatShortValue(pCap15)}</p>
                </div>
                <div className="bg-slate-955/20 border border-blue-500/10 p-4 rounded-2xl text-center">
                  <span className="text-[9px] font-black uppercase text-blue-400/80 font-mono tracking-wider block">Пасивний дохід/міс</span>
                  <p className="text-base font-black text-blue-450 font-mono mt-1">{formatValue(pPassive15)}</p>
                </div>
                <div className="bg-slate-955/20 border border-slate-900 p-4 rounded-2xl text-center">
                  <span className="text-[9px] font-black uppercase text-slate-500 font-mono tracking-wider block">Років до цілі</span>
                  <p className="text-base font-black text-amber-400 font-mono mt-1">{yearsToPassiveGoal}</p>
                </div>
              </div>

              {/* Visual chart */}
              <div className="bg-[#0e0f14] border border-slate-900 rounded-3xl p-5 space-y-4">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-slate-350">Розвиток Пенсійного плану</span>
                  <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest">Динаміка за 15 років</span>
                </div>

                <div className="h-44 w-full flex items-end justify-between gap-1 pt-6 border-b border-slate-900 relative">
                  {/* Grid lines */}
                  <div className="absolute inset-x-0 top-1/4 border-t border-slate-900/40 pointer-events-none" />
                  <div className="absolute inset-x-0 top-2/4 border-t border-slate-900/40 pointer-events-none" />
                  <div className="absolute inset-x-0 top-3/4 border-t border-slate-900/40 pointer-events-none" />

                  {pYearlyRows.map((item) => {
                    const maxVal = Math.max(1, pCap15);
                    const totalPct = (item.total / maxVal) * 100;
                    const ownPct = (item.own / maxVal) * 100;

                    return (
                      <div key={item.year} className="flex-1 h-full flex flex-col justify-end items-center group relative cursor-pointer">
                        <div className="absolute bottom-full mb-2 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-950 border border-slate-850 p-2.5 rounded-xl shadow-2xl pointer-events-none z-10 w-40 font-mono text-[10px] space-y-1">
                          <p className="font-bold text-white uppercase text-[8px] tracking-widest text-amber-500">Рік {item.year}р.</p>
                          <p className="text-emerald-400">Капітал: {formatShortValue(item.total)}</p>
                          <p className="text-blue-400">Внески: {formatShortValue(item.own)}</p>
                          <p className="text-amber-400">Пасивний/міс: {formatValue(item.passiveProduct)}</p>
                          <p className="text-slate-400">% від доходу: {item.percentOfIncome}</p>
                        </div>

                        <div className="w-full relative h-[90%] flex flex-col justify-end">
                          <div style={{ height: `${totalPct}%` }} className="w-full bg-emerald-500/80 rounded-t group-hover:bg-emerald-450 transition-all absolute bottom-0 shadow-emerald-500/5 shadow-lg" />
                          <div style={{ height: `${ownPct}%` }} className="w-full bg-blue-500/90 rounded-t group-hover:bg-blue-450 transition-all absolute bottom-0 z-[1] shadow" />
                        </div>

                        <span className="text-[8px] font-mono font-bold text-slate-500 mt-1 h-3 block">
                          {item.year}р
                        </span>
                      </div>
                    );
                  })}
                </div>

                <div className="flex gap-5 justify-center text-[10px] font-bold text-slate-500">
                  <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-blue-500" /><span>Власні внески</span></div>
                  <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-emerald-500" /><span>Накопичений капітал</span></div>
                </div>
              </div>

              {/* SWR 6% description card */}
              <div className="p-4 bg-[#0a111a] border border-blue-500/10 rounded-2xl text-xs text-blue-300 leading-relaxed flex items-start gap-2.5">
                <HelpCircle className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                <span>
                  💡 <strong>Метод консервативного виводу (6% на рік):</strong> Якщо виводити 6% капіталу в рік на потреби, при дохідності капіталу вище за 6% ваш первинний баланс продовжить зростати й ніколи не знеціниться в майбутньому!
                </span>
              </div>

              {/* Detailed Breakdown List */}
              <div className="bg-[#0e0f14] border border-slate-900 rounded-3xl p-5 space-y-3.5">
                <span className="text-[10px] uppercase font-bold tracking-widest text-slate-500 font-mono block">Розвиток за роками інвестування</span>
                <div className="max-h-52 overflow-y-auto pr-1 border border-slate-900 rounded-xl">
                  <table className="w-full text-left text-xs mb-0">
                    <thead className="bg-[#07080b] text-slate-450 uppercase text-[9px] font-black tracking-wider border-b border-slate-900">
                      <tr>
                        <th className="py-2.5 px-3">Рік</th>
                        <th className="py-2.5 px-3">Реальні вкладення</th>
                        <th className="py-2.5 px-3">Баланс капіталу</th>
                        <th className="py-2.5 px-3">Пасивний дохід / міс</th>
                        <th className="py-2.5 px-3">% активного доходу</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-900 font-mono text-slate-300">
                      {pYearlyRows.map((item) => (
                        <tr key={item.year} className="hover:bg-slate-950/50 transition-colors">
                          <td className="py-2 px-3 font-semibold text-amber-500">{item.year} річ.</td>
                          <td className="py-2 px-3">{formatValue(item.own)}</td>
                          <td className="py-2 px-3 font-bold text-white">{formatValue(item.total)}</td>
                          <td className="py-2 px-3 text-emerald-400 font-bold">{formatValue(item.passiveProduct)}</td>
                          <td className="py-2 px-3 text-indigo-400">{item.percentOfIncome}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </>
        )}

        {/* ========================================================================= */}
        {/* ===================== TAB 3: SCENARIO COMPARISON ======================== */}
        {/* ========================================================================= */}
        {activeTab === "compare" && (
          <>
            <div className="lg:col-span-5 space-y-5">
              {/* Scenario A Card */}
              <div className="bg-[#0e0f14] border border-slate-900 rounded-3xl p-5 space-y-4">
                <div className="flex items-center gap-1 text-[10px] font-bold font-mono tracking-widest text-slate-450">
                  <span className="w-2 h-2 rounded bg-amber-500 inline-block mr-1" />
                  <span>СЦЕНАРІЙ А</span>
                </div>
                <div>
                  <label className="text-xs text-slate-450 mb-1 block font-semibold">Назва стратегії:</label>
                  <input type="text" value={cmpAName} onChange={(e) => setCmpAName(e.target.value)} className="w-full bg-slate-950 border border-slate-850 px-3 py-1.5 rounded-lg text-xs text-white focus:outline-none" />
                </div>
                <div className="grid grid-cols-2 gap-3.5">
                  <div>
                    <label className="text-[11px] text-slate-450 block mb-1">Стартово ({globalCurrency}):</label>
                    <input type="number" value={cmpAPrincipal} onChange={(e) => setCmpAPrincipal(Math.max(0, Number(e.target.value)))} className="w-full bg-slate-950 border border-slate-850 px-2.5 py-1.5 rounded-lg text-xs font-mono text-white focus:outline-none" />
                  </div>
                  <div>
                    <label className="text-[11px] text-slate-450 block mb-1">Щомісяця ({globalCurrency}):</label>
                    <input type="number" value={cmpAMonthly} onChange={(e) => setCmpAMonthly(Math.max(0, Number(e.target.value)))} className="w-full bg-slate-950 border border-slate-850 px-2.5 py-1.5 rounded-lg text-xs font-mono text-white focus:outline-none" />
                  </div>
                </div>
                <div>
                  <label className="text-xs text-slate-450 mb-1 block">Річна ставка (%):</label>
                  <input type="number" value={cmpARate} onChange={(e) => setCmpARate(Math.max(0, Number(e.target.value)))} className="w-full bg-slate-950 border border-slate-850 px-2.5 py-1.5 rounded-lg text-xs font-mono text-white focus:outline-none" />
                </div>
              </div>

              {/* Scenario B Card */}
              <div className="bg-[#0e0f14] border border-slate-900 rounded-3xl p-5 space-y-4">
                <div className="flex items-center gap-1 text-[10px] font-bold font-mono tracking-widest text-slate-455">
                  <span className="w-2 h-2 rounded bg-emerald-500 inline-block mr-1" />
                  <span>СЦЕНАРІЙ Б</span>
                </div>
                <div>
                  <label className="text-xs text-slate-450 mb-1 block font-semibold">Назва стратегії:</label>
                  <input type="text" value={cmpBName} onChange={(e) => setCmpBName(e.target.value)} className="w-full bg-slate-950 border border-slate-850 px-3 py-1.5 rounded-lg text-xs text-white focus:outline-none" />
                </div>
                <div className="grid grid-cols-2 gap-3.5">
                  <div>
                    <label className="text-[11px] text-slate-450 block mb-1">Стартово ({globalCurrency}):</label>
                    <input type="number" value={cmpBPrincipal} onChange={(e) => setCmpBPrincipal(Math.max(0, Number(e.target.value)))} className="w-full bg-slate-950 border border-slate-850 px-2.5 py-1.5 rounded-lg text-xs font-mono text-white focus:outline-none" />
                  </div>
                  <div>
                    <label className="text-[11px] text-slate-450 block mb-1">Щомісяця ({globalCurrency}):</label>
                    <input type="number" value={cmpBMonthly} onChange={(e) => setCmpBMonthly(Math.max(0, Number(e.target.value)))} className="w-full bg-slate-950 border border-slate-850 px-2.5 py-1.5 rounded-lg text-xs font-mono text-white focus:outline-none" />
                  </div>
                </div>
                <div>
                  <label className="text-xs text-slate-450 mb-1 block">Річна ставка (%):</label>
                  <input type="number" value={cmpBRate} onChange={(e) => setCmpBRate(Math.max(0, Number(e.target.value)))} className="w-full bg-slate-950 border border-slate-850 px-2.5 py-1.5 rounded-lg text-xs font-mono text-white focus:outline-none" />
                </div>
              </div>

              {/* Horizon Slider */}
              <div className="bg-[#0e0f14] border border-slate-900 rounded-3xl p-5 space-y-4">
                <div className="flex justify-between items-center text-xs text-slate-400 font-semibold">
                  <span>Термін порівняння:</span>
                  <span className="font-mono text-emerald-400 font-bold">{cmpYears} років</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="50"
                  value={cmpYears}
                  onChange={(e) => setCmpYears(Number(e.target.value))}
                  className="w-full accent-emerald-500 bg-slate-950 rounded-lg cursor-pointer h-1.5"
                />
              </div>
            </div>

            <div className="lg:col-span-7 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                <div className="bg-slate-955/20 border border-slate-905/30 p-4 rounded-2xl text-center">
                  <span className="text-[9px] uppercase tracking-wider font-mono text-slate-500 block">Фінал {cmpAName}</span>
                  <p className="text-base font-black text-amber-500 font-mono mt-1">{formatShortValue(finA)}</p>
                </div>
                <div className="bg-slate-955/20 border border-slate-905/30 p-4 rounded-2xl text-center">
                  <span className="text-[9px] uppercase tracking-wider font-mono text-emerald-400 block">Фінал {cmpBName}</span>
                  <p className="text-base font-black text-emerald-400 font-mono mt-1">{formatShortValue(finB)}</p>
                </div>
                <div className="bg-slate-955/20 border border-slate-900 p-4 rounded-2xl text-center">
                  <span className="text-[9px] uppercase tracking-wider font-mono text-rose-400 block">Сумарна дельта</span>
                  <p className="text-base font-black text-rose-450 font-mono mt-1">{(diffAmount >= 0 ? "+" : "") + formatShortValue(diffAmount)}</p>
                  <span className="text-[9px] text-slate-500 block">{(diffPct >= 0 ? "+" : "") + diffPct.toFixed(1)}%</span>
                </div>
              </div>

              {/* Graphic Comparison */}
              <div className="bg-[#0e0f14] border border-slate-900 rounded-3xl p-5 space-y-4">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-slate-350">Паралельний Аналіз Траєкторій</span>
                  <span className="text-[9px] font-mono text-slate-500">Порівняльне зростання</span>
                </div>

                <div className="h-44 w-full flex items-end justify-between gap-1 pt-6 border-b border-slate-900 relative">
                  <div className="absolute inset-x-0 top-1/4 border-t border-slate-900/50 pointer-events-none" />
                  <div className="absolute inset-x-0 top-2/4 border-t border-slate-900/50 pointer-events-none" />
                  <div className="absolute inset-x-0 top-3/4 border-t border-slate-900/50 pointer-events-none" />

                  {cmpYearlyRows.map((item) => {
                    const maxBound = Math.max(1, finA, finB);
                    const pctA = (item.aVal / maxBound) * 100;
                    const pctB = (item.bVal / maxBound) * 100;
                    const showLbl = cmpYears <= 15 ? true : (item.year % 5 === 0 || item.year === 1);

                    return (
                      <div key={item.year} className="flex-1 h-full flex flex-col justify-end items-center group relative cursor-pointer">
                        <div className="absolute bottom-full mb-2 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-950 border border-slate-850 p-2.5 rounded-xl shadow-2xl pointer-events-none z-10 w-44 font-mono text-[10px] space-y-1">
                          <p className="font-bold text-white uppercase text-[8px] tracking-widest text-amber-500">Рік {item.year}</p>
                          <p className="text-amber-500">{cmpAName}: {formatShortValue(item.aVal)}</p>
                          <p className="text-emerald-400">{cmpBName}: {formatShortValue(item.bVal)}</p>
                          <p className="text-rose-400">Дельта: {(item.diff >= 0 ? "+" : "") + formatShortValue(item.diff)}</p>
                        </div>

                        <div className="w-full relative h-[90%] flex items-end justify-center gap-0.5">
                          <div style={{ height: `${pctA}%` }} className="w-[42%] bg-amber-500/80 rounded shadow" />
                          <div style={{ height: `${pctB}%` }} className="w-[42%] bg-emerald-500/80 rounded shadow" />
                        </div>

                        <span className="text-[8px] font-mono font-bold text-slate-500 mt-1 h-3 block">
                          {showLbl ? `${item.year}р` : ""}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <div className="flex gap-5 justify-center text-[10px] font-bold text-slate-500">
                  <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-amber-500" /><span>{cmpAName}</span></div>
                  <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-emerald-500" /><span>{cmpBName}</span></div>
                </div>
              </div>

              {/* Informative strategy card */}
              <div className="p-4 bg-emerald-500/5 border border-emerald-500/15 rounded-2xl text-xs text-slate-300 leading-relaxed flex items-center gap-2.5">
                <Sparkles className="w-5 h-5 text-emerald-400 shrink-0" />
                <span>
                  🔥 Сценарій <strong>«{cmpWinner}»</strong> перемагає та принесе на <strong>{formatValue(Math.abs(diffAmount))}</strong> більше за термін {cmpYears} років, ніж «{cmpLoser}». Навіть найменша різниця у відсотках суттєво подвоюється часом завдяки складному відсотку!
                </span>
              </div>

              {/* Comparative Table */}
              <div className="bg-[#0e0f14] border border-slate-900 rounded-3xl p-5 space-y-3.5">
                <span className="text-[10px] uppercase font-bold tracking-widest text-slate-500 font-mono block">Порівняльна таблиця траєкторій капіталів</span>
                <div className="max-h-52 overflow-y-auto pr-1 border border-slate-900 rounded-xl">
                  <table className="w-full text-left text-xs mb-0">
                    <thead className="bg-[#07080b] text-slate-450 uppercase text-[9px] font-black tracking-wider border-b border-slate-900">
                      <tr>
                        <th className="py-2.5 px-3">Рік</th>
                        <th className="py-2.5 px-3">{cmpAName}</th>
                        <th className="py-2.5 px-3">{cmpBName}</th>
                        <th className="py-2.5 px-3">Різниця</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-900 font-mono text-slate-300">
                      {cmpYearlyRows.map((item) => (
                        <tr key={item.year} className="hover:bg-slate-950/50 transition-colors">
                          <td className="py-2 px-3 font-semibold text-slate-400">{item.year} річ.</td>
                          <td className="py-2 px-3">{formatValue(item.aVal)}</td>
                          <td className="py-2 px-3 font-bold text-white">{formatValue(item.bVal)}</td>
                          <td className={`py-2 px-3 font-bold ${item.diff >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
                            {(item.diff >= 0 ? "+" : "") + formatValue(item.diff)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </>
        )}

        {/* ========================================================================= */}
        {/* ======================= TAB 4: FINANCIAL GOAL =========================== */}
        {/* ========================================================================= */}
        {activeTab === "goal" && (
          <>
            <div className="lg:col-span-5 space-y-5">
              <div className="bg-[#0e0f14] border border-slate-900 rounded-3xl p-5 space-y-5">
                <span className="text-[10px] uppercase font-bold tracking-widest text-slate-500 font-mono block">Налаштування Фінансової Цілi</span>

                <div>
                  <label className="text-xs text-slate-405 block mb-2 font-semibold">Назва фінансової цілі:</label>
                  <input type="text" value={gName} onChange={(e) => setGName(e.target.value)} className="w-full bg-slate-950 border border-slate-850 px-3 py-2 rounded-xl text-sm text-white focus:outline-none focus:border-emerald-500/40" />
                </div>

                <div>
                  <label className="text-xs text-slate-400 flex justify-between items-center mb-2 font-semibold">
                    <span>Потрібна сума на ціль ({globalCurrency}):</span>
                    <span className="font-mono text-white font-bold">{formatValue(gTarget)}</span>
                  </label>
                  <input
                    type="number"
                    value={gTarget}
                    onChange={(e) => setGTarget(Math.max(0, Number(e.target.value)))}
                    className="w-full bg-slate-950 border border-slate-850 px-3 py-2 rounded-xl text-sm font-mono text-white focus:outline-none focus:border-emerald-500/40"
                  />
                </div>

                <div>
                  <label className="text-xs text-slate-400 flex justify-between items-center mb-2 font-semibold">
                    <span>Вже накопичено стартово ({globalCurrency}):</span>
                    <span className="font-mono text-white font-bold">{formatValue(gCurrent)}</span>
                  </label>
                  <input
                    type="number"
                    value={gCurrent}
                    onChange={(e) => setGCurrent(Math.max(0, Number(e.target.value)))}
                    className="w-full bg-slate-950 border border-slate-850 px-3 py-2 rounded-xl text-sm font-mono text-white focus:outline-none focus:border-emerald-500/40"
                  />
                </div>

                <div>
                  <div className="flex justify-between items-center text-xs text-slate-400 mb-2 font-semibold">
                    <span>Термін досягнення:</span>
                    <span className="font-mono text-emerald-400 font-bold">{gYears} років</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="30"
                    value={gYears}
                    onChange={(e) => setGYears(Number(e.target.value))}
                    className="w-full accent-emerald-500 bg-slate-950 rounded-lg cursor-pointer h-1.5"
                  />
                  <div className="flex justify-between text-[9px] font-mono text-slate-550 mt-1">
                    <span>1 рік</span>
                    <span>15 р.</span>
                    <span>30 років</span>
                  </div>
                </div>

                <div>
                  <label className="text-xs text-slate-400 flex justify-between items-center mb-2 font-semibold">
                    <span>Річна дохідність інвестування (%):</span>
                    <span className="font-mono text-indigo-400 font-bold">{gRate}%</span>
                  </label>
                  <input
                    type="number"
                    value={gRate}
                    min="0"
                    max="50"
                    step="0.5"
                    onChange={(e) => setGRate(Math.max(0, Math.min(50, Number(e.target.value))))}
                    className="w-full bg-slate-950 border border-slate-850 px-3 py-2 rounded-xl text-sm font-mono text-white focus:outline-none focus:border-emerald-500/40"
                  />
                </div>
              </div>

              <button
                onClick={() => {
                  setActiveTab("ai");
                  executeAIChatQuery(`Моя ціль: '${gName}' на суму ${formatValue(gTarget)} за ${gYears} років. Дай чіткий тактичний план та порадь конкретні кроки.`);
                }}
                className="w-full py-4 bg-gradient-to-r from-amber-450 to-amber-500 hover:from-amber-400 hover:to-amber-450 text-slate-950 font-black text-xs uppercase tracking-widest rounded-xl shadow-lg transition-transform active:scale-95 flex items-center justify-center gap-2 cursor-pointer font-mono"
              >
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>Скласти Тактику з AI 🎯</span>
              </button>
            </div>

            <div className="lg:col-span-7 space-y-6">
              {/* Progress Bar Display */}
              <div className="bg-[#0e0f14] border border-slate-900 rounded-3xl p-5 space-y-4">
                <span className="text-[10px] uppercase font-bold tracking-widest text-slate-500 font-mono block">Прогрес Виконання Цілi</span>
                <div className="flex items-center gap-4">
                  <div className="flex-1 bg-slate-950 border border-slate-850 h-5 rounded-full overflow-hidden relative">
                    <div style={{ width: `${goalCompletionPercentage}%` }} className="bg-gradient-to-r from-emerald-500 to-teal-400 h-full rounded-full transition-all duration-500 shadow shadow-emerald-500/40" />
                  </div>
                  <span className="font-mono text-lg font-black text-emerald-400 min-w-[50px] text-right">{goalCompletionPercentage.toFixed(0)}%</span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                <div className="bg-slate-955/20 border border-slate-900 p-4 rounded-2xl text-center">
                  <span className="text-[9px] uppercase tracking-wider font-mono text-slate-500 block">Цільовий капітал</span>
                  <p className="text-base font-black text-white font-mono mt-1">{formatValue(gTarget)}</p>
                </div>
                <div className="bg-slate-955/20 border border-emerald-500/10 p-4 rounded-2xl text-center">
                  <span className="text-[9px] uppercase tracking-wider font-mono text-emerald-400 block">Необхідно вносити щомісяця</span>
                  <p className="text-base font-black text-emerald-400 font-mono mt-1">{formatValue(gMonthlyNeeded)}</p>
                </div>
                <div className="bg-slate-955/20 border border-blue-500/10 p-4 rounded-2xl text-center">
                  <span className="text-[9px] uppercase tracking-wider font-mono text-blue-400 block">Накопичено на кінець терміну</span>
                  <p className="text-base font-black text-blue-450 font-mono mt-1">{formatShortValue(projectedGoalCapital)}</p>
                </div>
              </div>

              {/* Goal Chart */}
              <div className="bg-[#0e0f14] border border-slate-900 rounded-3xl p-5 space-y-4">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-slate-350">Траєкторія Накопичення Цілi</span>
                  <span className="text-[9px] font-mono text-slate-550">Баланс за роками порівняно з {formatShortValue(gTarget)}</span>
                </div>

                <div className="h-44 w-full flex items-end justify-between gap-1 pt-6 border-b border-slate-900 relative">
                  <div className="absolute inset-x-0 top-1/4 border-t border-slate-900/40 pointer-events-none" />
                  <div className="absolute inset-x-0 top-2/4 border-t border-slate-900/40 pointer-events-none" />
                  <div className="absolute inset-x-0 top-3/4 border-t border-slate-900/40 pointer-events-none" />
                  {/* Goal baseline */}
                  <div className="absolute inset-x-0 bottom-[90%] border-t border-dashed border-slate-600/30 z-[1] pointer-events-none" />

                  {gYearlyRows.map((item) => {
                    const pct = (item.value / Math.max(1, gTarget)) * 100;
                    return (
                      <div key={item.year} className="flex-1 h-full flex flex-col justify-end items-center group relative cursor-pointer">
                        <div className="absolute bottom-full mb-2 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-950 border border-slate-850 p-2 rounded-xl shadow-2xl pointer-events-none z-10 w-36 font-mono text-[10px] text-center">
                          <p className="font-bold text-amber-500 text-[8px] uppercase">Рік {item.year}</p>
                          <p className="text-white mt-1">{formatValue(item.value)}</p>
                        </div>
                        <div style={{ height: `${Math.min(100, pct)}%` }} className="w-[60%] bg-emerald-500/80 group-hover:bg-emerald-450 transition-all rounded-t shadow shadow-emerald-500/10" />
                        <span className="text-[8px] font-mono font-bold text-slate-500 mt-1">{item.year}р</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Status card */}
              <div className="p-4 bg-[#0d0c15] border border-amber-500/10 rounded-2xl text-xs text-amber-300 leading-relaxed flex items-center gap-2.5">
                <Target className="w-5 h-5 text-amber-400 shrink-0" />
                <span>
                  🎯 Щоб безпечно накопичити <strong>{formatValue(gTarget)}</strong> на ініціативу «<strong>{gName}</strong>» за <strong>{gYears} років</strong> при ставці <strong>{gRate}%</strong> річних, вам необхідно суворо відкладати приблизно <strong>{formatValue(gMonthlyNeeded)}/міс</strong>, враховуючи ваші початкові накопичення у {formatValue(gCurrent)}.
                </span>
              </div>
            </div>
          </>
        )}

        {/* ========================================================================= */}
        {/* ======================= TAB 5: COST OF WAITING ========================== */}
        {/* ========================================================================= */}
        {activeTab === "whatif" && (
          <>
            <div className="lg:col-span-5 space-y-5">
              <div className="bg-[#0e0f14] border border-slate-900 rounded-3xl p-5 space-y-5">
                <span className="text-[10px] uppercase font-bold tracking-widest text-slate-500 font-mono block">Розрахунок Вартості Зволікання</span>

                <div>
                  <label className="text-xs text-slate-400 flex justify-between items-center mb-2 font-semibold">
                    <span>Бажане щомісячне інвестування ({globalCurrency}):</span>
                    <span className="font-mono text-emerald-400 font-bold">{formatValue(wMonthly)} / міс</span>
                  </label>
                  <input
                    type="number"
                    value={wMonthly}
                    onChange={(e) => setWMonthly(Math.max(0, Number(e.target.value)))}
                    className="w-full bg-slate-950 border border-slate-850 px-3 py-2 rounded-xl text-sm font-mono text-white focus:outline-none focus:border-emerald-500/40"
                  />
                </div>

                <div>
                  <label className="text-xs text-slate-400 flex justify-between items-center mb-2 font-semibold">
                    <span>Дохідність (%):</span>
                    <span className="font-mono text-indigo-400 font-bold">{wRate}% / рік</span>
                  </label>
                  <input
                    type="number"
                    value={wRate}
                    min="0"
                    max="100"
                    step="0.5"
                    onChange={(e) => setWRate(Math.max(0, Math.min(100, Number(e.target.value))))}
                    className="w-full bg-slate-950 border border-slate-850 px-3 py-2 rounded-xl text-sm font-mono text-white focus:outline-none focus:border-emerald-500/40"
                  />
                </div>

                <div>
                  <div className="flex justify-between items-center text-xs text-slate-400 mb-2 font-semibold">
                    <span>Загальний інвестиційний горизонт:</span>
                    <span className="font-mono text-emerald-400 font-bold">{wTotalHorizon} років</span>
                  </div>
                  <input
                    type="range"
                    min="5"
                    max="40"
                    value={wTotalHorizon}
                    onChange={(e) => setWTotalHorizon(Number(e.target.value))}
                    className="w-full accent-emerald-500 bg-slate-950 rounded-lg cursor-pointer h-1.5"
                  />
                </div>

                <div>
                  <div className="flex justify-between items-center text-xs text-slate-404 mb-2 font-semibold">
                    <span>Скільки років чекаємо (затримка старту):</span>
                    <span className="font-mono text-rose-400 font-bold">{wDelayYears} {wDelayYears === 1 ? 'рік' : wDelayYears < 5 ? 'роки' : 'років'}</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max={Math.max(1, wTotalHorizon - 2)}
                    value={wDelayYears}
                    onChange={(e) => setWDelayYears(Number(e.target.value))}
                    className="w-full accent-rose-500 bg-slate-950 rounded-lg cursor-pointer h-1.5"
                  />
                </div>
              </div>

              <button
                onClick={() => {
                  setActiveTab("ai");
                  executeAIChatQuery(`Проведи суворий поведінковий розбір вартості зволікання для мого плану: відкладати ${formatValue(wMonthly)}/міс під ${wRate}% на ${wTotalHorizon} років, якщо прочекати ${wDelayYears} років. Дай сувору психологічну критику.`);
                }}
                className="w-full py-4 bg-gradient-to-r from-amber-450 to-amber-500 hover:from-amber-400 hover:to-amber-450 text-slate-950 font-black text-xs uppercase tracking-widest rounded-xl shadow-lg transition-transform active:scale-95 flex items-center justify-center gap-2 cursor-pointer font-mono"
              >
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>Психологічний Розбір AI ⚠️</span>
              </button>
            </div>

            <div className="lg:col-span-7 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                <div className="bg-slate-955/20 border border-slate-900 p-4 rounded-2xl text-center">
                  <span className="text-[9px] uppercase tracking-wider font-mono text-emerald-400 block">Стартувати Зараз ✅</span>
                  <p className="text-base font-black text-emerald-400 font-mono mt-1">{formatShortValue(fvStartNow)}</p>
                </div>
                <div className="bg-slate-955/20 border border-slate-900 p-4 rounded-2xl text-center">
                  <span className="text-[9px] uppercase tracking-wider font-mono text-rose-400 block">Почати із затримкою {wDelayYears}р</span>
                  <p className="text-base font-black text-rose-400 font-mono mt-1">{formatShortValue(fvDelayedStart)}</p>
                </div>
                <div className="bg-slate-955/20 border border-slate-900 p-4 rounded-2xl text-center">
                  <span className="text-[9px] uppercase tracking-wider font-mono text-slate-500 block">Формальна ціна затримки</span>
                  <p className="text-base font-black text-amber-500 font-mono mt-1">{formatShortValue(delayPrice)}</p>
                  <span className="text-[9px] text-rose-450 font-bold block">-{delayLossPct.toFixed(1)}% шкоди</span>
                </div>
              </div>

              {/* waiting chart */}
              <div className="bg-[#0e0f14] border border-slate-900 rounded-3xl p-5 space-y-4">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-slate-350">Втрати в капіталізації через час</span>
                  <span className="text-[9px] font-mono text-slate-500">Порівняння стартів</span>
                </div>

                <div className="h-44 w-full flex items-end justify-between gap-1 pt-6 border-b border-slate-900 relative">
                  <div className="absolute inset-x-0 top-1/4 border-t border-slate-900/50 pointer-events-none" />
                  <div className="absolute inset-x-0 top-2/4 border-t border-slate-900/50 pointer-events-none" />
                  <div className="absolute inset-x-0 top-3/4 border-t border-slate-900/50 pointer-events-none" />

                  {wYearlyRows.map((item) => {
                    const maxBound = Math.max(1, fvStartNow);
                    const pctNow = (item.nowCapital / maxBound) * 100;
                    const pctDelayed = (item.delayedCapital / maxBound) * 100;
                    const showLbl = wTotalHorizon <= 15 ? true : (item.year % 5 === 0 || item.year === 1);

                    return (
                      <div key={item.year} className="flex-1 h-full flex flex-col justify-end items-center group relative cursor-pointer">
                        <div className="absolute bottom-full mb-2 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-950 border border-slate-850 p-2.5 rounded-xl shadow-2xl pointer-events-none z-10 w-44 font-mono text-[10px] space-y-1">
                          <p className="font-bold text-white uppercase text-[8px] tracking-widest text-amber-500">Рік {item.year}</p>
                          <p className="text-emerald-400">Почати одразу: {formatShortValue(item.nowCapital)}</p>
                          <p className="text-rose-400">Затримка: {formatShortValue(item.delayedCapital)}</p>
                          <p className="text-slate-400">Різниця: {formatShortValue(item.nowCapital - item.delayedCapital)}</p>
                        </div>

                        <div className="w-full relative h-[90%] flex items-end justify-center gap-0.5">
                          <div style={{ height: `${pctNow}%` }} className="w-[42%] bg-emerald-500/80 rounded shadow" />
                          <div style={{ height: `${pctDelayed}%` }} className="w-[42%] bg-rose-500/85 rounded shadow" />
                        </div>

                        <span className="text-[8px] font-mono font-bold text-slate-500 mt-1 h-3 block">
                          {showLbl ? `${item.year}р` : ""}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <div className="flex gap-5 justify-center text-[10px] font-bold text-slate-500">
                  <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-emerald-500" /><span>Старт зараз</span></div>
                  <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-rose-500" /><span>Затримка на {wDelayYears}р.</span></div>
                </div>
              </div>

              {/* Waiting advice box */}
              <div className="p-4 bg-rose-500/5 border border-rose-500/15 rounded-2xl text-xs text-rose-300 leading-relaxed flex items-center gap-2.5">
                <AlertCircle className="w-5 h-5 text-rose-450 shrink-0" />
                <span>
                  ⚠️ <strong>Ціна зволікання колосальна!</strong> Якщо відкласти регулярний запуск інвестицій {formatValue(wMonthly)}/міс всього на <strong>{wDelayYears} років</strong>, ви назавжди позбуваєтесь накопиченого капіталу в розмірі <strong>{formatValue(delayPrice)}</strong> на кінець горизонту в {wTotalHorizon} років. Кожен прожитий без інвестицій рік забирає кращі вершки майбутньої капіталізації!
                </span>
              </div>
            </div>
          </>
        )}

        {/* ========================================================================= */}
        {/* ==================== TAB 6: EXCHANGE RATES / LIVE ======================= */}
        {/* ========================================================================= */}
        {activeTab === "fx" && (
          <>
            <div className="lg:col-span-5 space-y-5">
              <div className="bg-[#0e0f14] border border-slate-900 rounded-3xl p-5 space-y-5">
                <span className="text-[10px] uppercase font-bold tracking-widest text-slate-500 font-mono block">Конвертер Валют</span>

                <div>
                  <label className="text-xs text-slate-400 block mb-2 font-semibold">Сума конвертації:</label>
                  <input
                    type="number"
                    value={fxAmount}
                    onChange={(e) => setFxAmount(Math.max(0, Number(e.target.value)))}
                    className="w-full bg-slate-950 border border-slate-850 px-3 py-2 rounded-xl text-sm font-mono text-white focus:outline-none focus:border-emerald-500/40"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4 items-end">
                  <div>
                    <label className="text-xs text-slate-450 block mb-2">З валюти:</label>
                    <select
                      value={fxFrom}
                      onChange={(e) => setFxFrom(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-850 px-3 py-2 rounded-xl text-xs text-slate-200 cursor-pointer focus:outline-none"
                    >
                      {sortedCurrencyCodes.map((code) => (
                        <option key={code} value={code}>{code} — {CURRENCY_NAMES[code] || code}</option>
                      ))}
                    </select>
                  </div>

                  <div className="flex justify-center pb-1">
                    <button
                      onClick={swapSelectedCurrencies}
                      title="Поміняти місцями"
                      className="w-10 h-10 border border-slate-800 bg-[#161821] hover:bg-slate-800 hover:border-slate-700 hover:text-white rounded-full flex items-center justify-center text-emerald-400 cursor-pointer transition-all active:scale-95 shrink-0"
                    >
                      <ArrowLeftRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div>
                  <label className="text-xs text-slate-455 block mb-2">У валюту призначення:</label>
                  <select
                    value={fxTo}
                    onChange={(e) => setFxTo(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-850 px-3 py-2.5 rounded-xl text-xs text-slate-200 cursor-pointer focus:outline-none"
                  >
                    {sortedCurrencyCodes.map((code) => (
                      <option key={code} value={code}>{code} — {CURRENCY_NAMES[code] || code}</option>
                    ))}
                  </select>
                </div>

                {/* Conversion result display card */}
                <div className="p-5 bg-slate-950/70 border border-slate-900 rounded-2xl text-center space-y-1 mt-4">
                  <span className="text-[10px] text-slate-500 font-bold uppercase font-mono tracking-widest">Результат розрахунку</span>
                  <p className="text-lg font-black text-white font-mono break-all pt-1">
                    {fxAmount.toLocaleString("uk-UA")} {fxFrom} = {fxResult.toLocaleString("uk-UA", { maximumFractionDigits: 2 })} {fxTo}
                  </p>
                  <p className="text-[10px] text-slate-505 font-mono pt-1">
                    Курс: 1 {fxFrom} = {fxRate.toLocaleString("uk-UA", { maximumFractionDigits: 6 })} {fxTo}
                  </p>
                </div>

                <div className={`text-[10px] font-bold text-center pt-1 uppercase tracking-wide font-mono ${isLive ? "text-emerald-400" : "text-rose-450"}`}>
                  {isLive ? `⚡ Курси фінансового live ринку успішно оновлено` : "⚠️ Автономний режим — курси завантажено з кешу"}
                </div>
              </div>
            </div>

            {/* Currency Rates scroll table list representation */}
            <div className="lg:col-span-7 space-y-5">
              <div className="bg-[#0e0f14] border border-slate-900 rounded-3xl p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-1">
                  <span className="text-xs font-bold text-slate-350 block">Таблиця Актуальних Курсів (База: 1 USD)</span>
                  
                  {/* LocalSearch Rates filtering support */}
                  <div className="relative max-w-xs w-full">
                    <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      placeholder="Шукати валюту за назвою чи кодом..."
                      value={ratesSearch}
                      onChange={(e) => setRatesSearch(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-850 pl-8 pr-3 py-1.5 rounded-lg text-xs text-white focus:outline-none focus:border-emerald-500/30"
                    />
                  </div>
                </div>

                <div className="max-h-96 overflow-y-auto pr-1 border border-slate-905/70 rounded-xl">
                  <table className="w-full text-left text-xs mb-0">
                    <thead className="bg-[#07080b] text-slate-450 uppercase text-[9px] font-black tracking-wider border-b border-slate-900 sticky top-0 z-[2]">
                      <tr>
                        <th className="py-2.5 px-3">Код</th>
                        <th className="py-2.5 px-3">Назва валюти</th>
                        <th className="py-2.5 px-3">Курс до 1 USD</th>
                        <th className="py-2.5 px-3">Курс до UAH</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-900 font-mono text-slate-350">
                      {filteredCurrencyCodes.map((code) => {
                        const rateToUSD = rates[code] || 0;
                        const rateToUAH = uahRate > 0 ? (uahRate / rateToUSD) : 0;
                        return (
                          <tr key={code} className="hover:bg-slate-950/60 transition-colors">
                            <td className="py-2 px-3 font-black text-rose-450">{code}</td>
                            <td className="py-2 px-3 font-sans text-xs text-slate-400">{CURRENCY_NAMES[code] || code}</td>
                            <td className="py-2 px-3 font-semibold text-slate-300">{rateToUSD.toLocaleString("uk-UA", { maximumFractionDigits: 5 })}</td>
                            <td className="py-2 px-3 text-emerald-400 font-semibold">{rateToUAH.toLocaleString("uk-UA", { maximumFractionDigits: 3 })} ₴</td>
                          </tr>
                        );
                      })}
                      {filteredCurrencyCodes.length === 0 && (
                        <tr>
                          <td colSpan={4} className="py-8 text-center text-slate-500">Нічого не знайдено за вашим запитом</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </>
        )}

        {/* ========================================================================= */}
        {/* ========================= TAB 7: AI ADVISOR CHAT ======================== */}
        {/* ========================================================================= */}
        {activeTab === "ai" && (
          <div className="lg:col-span-12 space-y-6">
            
            {/* Quick chips container */}
            <div className="bg-[#0e0f14] border border-slate-900 rounded-3xl p-5 space-y-4">
              <span className="text-[10px] uppercase font-bold tracking-widest text-slate-500 font-mono block">Почати швидку консультацію за кліком</span>
              
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => handleChipClick("Проаналізуй детально мої поточні розрахунки капіталу в калькуляторі та дай поради.")}
                  disabled={isAiLoading}
                  className="px-4 py-2 bg-slate-950 border border-slate-850 text-slate-400 hover:text-emerald-400 hover:border-emerald-500/20 text-xs font-semibold rounded-full cursor-pointer transition-all duration-150 disabled:opacity-50 text-left shrink-0"
                >
                  🔍 Проаналізуй поточні розрахунки
                </button>
                <button
                  onClick={() => handleChipClick("Як прискорити досягнення моєї фінансової цілі у два рази?")}
                  disabled={isAiLoading}
                  className="px-4 py-2 bg-slate-950 border border-slate-850 text-slate-400 hover:text-emerald-400 hover:border-emerald-500/20 text-xs font-semibold rounded-full cursor-pointer transition-all duration-150 disabled:opacity-50 text-left shrink-0"
                >
                  🚀 Як прискорити досягнення цілі?
                </button>
                <button
                  onClick={() => handleChipClick("Порівняння ризиків: Депозит, ОВДП військового позику чи ETF індексні фонди — що зараз вигідніше в Україні?")}
                  disabled={isAiLoading}
                  className="px-4 py-2 bg-slate-950 border border-slate-850 text-slate-400 hover:text-emerald-400 hover:border-emerald-500/20 text-xs font-semibold rounded-full cursor-pointer transition-all duration-150 disabled:opacity-50 text-left shrink-0"
                >
                  📊 Депозит, ОВДП чи ETF — що вигідніше?
                </button>
                <button
                  onClick={() => handleChipClick("Які основні ризики та помилки можуть завадити моїй накопичувальній стратегії?")}
                  disabled={isAiLoading}
                  className="px-4 py-2 bg-slate-950 border border-slate-850 text-slate-400 hover:text-emerald-400 hover:border-emerald-500/20 text-xs font-semibold rounded-full cursor-pointer transition-all duration-150 disabled:opacity-50 text-left shrink-0"
                >
                  ⚠️ Які ризики в моїй стратегії?
                </button>
              </div>
            </div>

            {/* Chat Frame */}
            <div className="bg-[#0e0f14] border border-slate-900 rounded-3xl p-5 sm:p-6 flex flex-col space-y-4">
              <div className="flex justify-between items-center pb-3 border-b border-slate-900">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-amber-400 animate-pulse" />
                  <span className="text-sm font-black text-white uppercase tracking-wider">Суперкомп'ютер Професійних Консультацій</span>
                </div>
                {chatHistory.length > 0 && (
                  <button
                    onClick={() => {
                      if (window.confirm("Дійсно очистити всю поточну історію розмови?")) {
                        setChatHistory([]);
                      }
                    }}
                    className="p-1 px-2.5 bg-slate-950/40 hover:bg-slate-900/60 text-slate-500 hover:text-rose-450 border border-slate-850 text-[10px] font-bold uppercase tracking-widest rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Очистити чат</span>
                  </button>
                )}
              </div>

              {/* Message scroll container */}
              <div
                ref={chatScrollRef}
                className="h-[380px] overflow-y-auto pr-2 space-y-4 text-xs scroll-smooth max-h-[380px] flex flex-col no-scrollbar"
              >
                {chatHistory.length === 0 && !isAiLoading && (
                  <div className="flex-grow flex flex-col items-center justify-center p-8 bg-slate-955/20 border border-dashed border-slate-900 rounded-2xl text-center space-y-3">
                    <div className="w-12 h-12 rounded-xl bg-amber-400/10 border border-amber-400/20 flex items-center justify-center text-amber-400">
                      <MessageSquare className="w-6 h-6 animate-pulse" />
                    </div>
                    <div>
                      <p className="text-slate-300 font-bold uppercase text-[10px] tracking-wider">Чат з AI-експертом порожній</p>
                      <p className="text-[11px] text-slate-500 mt-1 max-w-sm leading-relaxed">
                        Запитайте коуча про будь-які фінансові явища, оподаткування, акції, ОВДП, або клікніть по одній із заготовлених планерських кнопок вгорі!
                      </p>
                    </div>
                  </div>
                )}

                {chatHistory.map((msg, index) => {
                  const isUser = msg.role === "user";
                  const isError = msg.role === "error";

                  return (
                    <div
                      key={index}
                      className={`flex flex-col max-w-[85%] ${isUser ? "self-end items-end" : "self-start items-start animate-fade-in"}`}
                    >
                      {/* Bubble */}
                      <div
                        className={`p-4 rounded-2xl shadow-xl leading-relaxed text-xs border ${
                          isUser
                            ? "bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 font-semibold border-emerald-400"
                            : isError
                            ? "bg-rose-500/10 text-rose-300 border-rose-500/25"
                            : "bg-[#06070a]/90 text-slate-100 border-slate-900"
                        }`}
                      >
                        {isUser ? msg.content : renderSimpleMarkdown(msg.content)}
                      </div>
                      <span className="text-[8px] font-mono text-slate-600 mt-1 uppercase tracking-wider block">
                        {isUser ? "Гравець" : isError ? "Системне попередження" : "AI Консультант ASKI"}
                      </span>
                    </div>
                  );
                })}

                {isAiLoading && (
                  <div className="self-start flex flex-col items-start max-w-[85%] animate-fade-in">
                    <div className="bg-[#06070a]/95 text-slate-400 border border-slate-900 p-4 rounded-2xl shadow-xl flex items-center gap-3">
                      <Loader2 className="w-4 h-4 animate-spin text-amber-400 shrink-0" />
                      <div className="flex gap-1.5 items-center">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-bounce" />
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-bounce delay-75" />
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-bounce delay-150" />
                        <span className="text-[10px] text-slate-500 font-mono font-bold uppercase tracking-wider ml-1">Аналізую план...</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Chat Input */}
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Задайте будь-яке запитання асистенту про ваші накопичення чи інвестиції..."
                  value={aiQuestion}
                  onChange={(e) => setAiQuestion(e.target.value)}
                  disabled={isAiLoading}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      executeAIChatQuery(aiQuestion);
                    }
                  }}
                  className="flex-1 bg-slate-950 border border-slate-850 px-4 py-3 rounded-xl text-xs text-white focus:outline-none focus:border-amber-400/40"
                />
                <button
                  onClick={() => executeAIChatQuery(aiQuestion)}
                  disabled={isAiLoading || !aiQuestion.trim()}
                  className="w-12 h-12 bg-amber-450 hover:bg-amber-400 text-slate-950 rounded-xl flex items-center justify-center shrink-0 cursor-pointer transition select-none disabled:opacity-30 active:scale-95"
                  title="Надіслати"
                >
                  <Send className="w-5 h-5 shrink-0" />
                </button>
              </div>
            </div>

          </div>
        )}

      </div>
    </div>
  );
}
