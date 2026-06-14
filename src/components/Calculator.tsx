import React, { useState, useEffect } from "react";
import { UserProfile } from "../types";
import { unlockAchievementDb } from "../firebase";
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
  AlertCircle
} from "lucide-react";

// ── Currency names mapping ──────────────────────────────────────────────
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
  "LSL":"Лесотський лоті","LYD":"Лівійський динар","MAD":"Марокканський дирхам","MDL":"Молдовський лей",
  "MGA":"Малагасійський аріарі","MKD":"Македонський денар","MMK":"М'янмський к'ят","MNT":"Монгольський тугрик",
  "MOP":"Патака Макао","MRU":"Мавританська угія","MUR":"Маврикійська рупія","MVR":"Мальдівська руфія",
  "MWK":"Малавійська квача","MXN":"Мексиканське песо","MYR":"Малайзійський рингіт","MZN":"Мозамбіцький метикал",
  "NAD":"Намібійський долар","NGN":"Нігерійська найра","NIO":"Нікарагуанська кордоба","NOK":"Норвезька крона",
  "NPR":"Непальська рупія","NZD":"Новозеландський долар","OMR":"Оманський ріал","PAB":"Панамське бальбоа",
  "PEN":"Перуанський сол","PGK":"Папуанська кіна","PHP":"Філіппінське песо","PKR":"Пакистанська рупія",
  "PLN":"Польський злотий","PYG":"Парагвайський гуарані","QAR":"Катарський ріал","RON":"Румунський лей",
  "RSD":"Сербський динар","RUB":"Російський рубль","RWF":"Руандійський франк","SAR":"Saudiskiy rial","SAD":"Саудівський ріал",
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

// ── Fallback exchange rates against USD ───────────────────────────────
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

interface CompoundCalculatorProps {
  userProfile: UserProfile | null;
  onProfileUpdated: (updates: Partial<UserProfile>) => void;
  onNotify: (message: string, type: "success" | "error" | "info") => void;
}

export default function CompoundCalculator({ userProfile, onProfileUpdated, onNotify }: CompoundCalculatorProps) {
  // Navigation tabs
  const [activeTab, setActiveTab] = useState<"compound" | "passive" | "fx">("compound");

  // Global base currency selection
  const [globalCurrency, setGlobalCurrency] = useState<string>("UAH");

  // Live Exchange Rates management
  const [rates, setRates] = useState<Record<string, number>>(FALLBACK_RATES);
  const [timeLastUpdate, setTimeLastUpdate] = useState<string>("");
  const [isLive, setIsLive] = useState<boolean>(false);
  const [isLoadingRates, setIsLoadingRates] = useState<boolean>(false);

  // Search filter for rates table
  const [ratesSearch, setRatesSearch] = useState<string>("");

  // ── Tab 1: Compound interest parameters ─────────────────────────────────
  const [cInitial, setCInitial] = useState<number>(50000);
  const [cMonthly, setCMonthly] = useState<number>(5000);
  const [cRate, setCRate] = useState<number>(12);
  const [cYears, setCYears] = useState<number>(15);
  const [cCompoundingPeriods, setCCompoundingPeriods] = useState<number>(12); // compounding frequency: 12 (monthly), 4 (quarterly), 1 (annually)

  // ── Tab 2: Passive Income parameters ────────────────────────────────────
  const [pIncome, setPIncome] = useState<number>(30000);
  const [pSavingsRate, setPSavingsRate] = useState<number>(20);
  const [pInvestmentRate, setPInvestmentRate] = useState<number>(12);
  const [pTargetPassive, setPTargetPassive] = useState<number>(20000);

  // ── Tab 3: Currency converter local parameters ──────────────────────────
  const [fxAmount, setFxAmount] = useState<number>(1000);
  const [fxFrom, setFxFrom] = useState<string>("USD");
  const [fxTo, setFxTo] = useState<string>("UAH");

  // AI loading / response statuses
  const [isAiLoading, setIsAiLoading] = useState<boolean>(false);
  const [aiMentorReply, setAiMentorReply] = useState<string | null>(null);

  // Fetch live exchange rates on mount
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
        } else {
          throw new Error("Invalid response format");
        }
      } catch (err) {
        console.warn("Could not load fresh live exchange rates, falling back to cached baseline.", err);
        setRates(FALLBACK_RATES);
        setIsLive(false);
      } finally {
        setIsLoadingRates(false);
      }
    };
    fetchRates();
  }, []);

  // Format Helper
  const getCurrencySymbol = (code: string) => SYMBOLS[code] || code + " ";

  const formatValue = (val: number, currencyCode = globalCurrency) => {
    const sym = getCurrencySymbol(currencyCode);
    const formattedNum = Math.round(val).toLocaleString("uk-UA");
    return /^[A-Za-z]/.test(sym) ? `${sym} ${formattedNum}` : `${formattedNum} ${sym}`;
  };

  const formatShortValue = (val: number, currencyCode = globalCurrency) => {
    const sym = getCurrencySymbol(currencyCode);
    const suffix = /^[A-Za-z]/.test(sym) ? `${sym} ` : ` ${sym}`;
    if (Math.abs(val) >= 1_000_000) {
      return (val / 1_000_000).toFixed(2) + "M" + suffix;
    } else if (Math.abs(val) >= 10_000) {
      return (val / 1000).toFixed(1) + "k" + suffix;
    }
    return formatValue(val, currencyCode);
  };

  // Convert values across global base currencies dynamically
  // RATES has base USD. valueInUSD = value / rateFromUSD
  const convertFromGlobalBase = (valInGlobalBase: number, targetCurrency: string) => {
    const rateGlobal = rates[globalCurrency] || 1;
    const rateTarget = rates[targetCurrency] || 1;
    return (valInGlobalBase / rateGlobal) * rateTarget;
  };

  // Convert raw amount between arbitrary currencies
  const convertCurrency = (amount: number, from: string, to: string) => {
    const rFrom = rates[from] || 1;
    const rTo = rates[to] || 1;
    return (amount / rFrom) * rTo;
  };

  // ── Tab 1 Math: Compound Interest ───────────────────────────────────────
  // A = P(1 + r/n)^(nt) + PMT * [((1 + r/n)^(nt) - 1) / (r/n)]
  const p1_P = cInitial;
  const p1_PMT = cMonthly;
  const p1_r = cRate / 100;
  const p1_n = cCompoundingPeriods;
  const p1_rn = p1_r / p1_n;

  const getCompoundFV = (y: number) => {
    const N = p1_n * y;
    if (p1_rn === 0) {
      return p1_P + p1_PMT * 12 * y;
    }
    // Lump sum compounding + Annuity compounding of monthly contributions.
    // If n=12 (monthly compounding), periodic contribution is cMonthly.
    // Otherwise, we scale contribution to match the compounding period.
    const periodicPmt = p1_PMT * (12 / p1_n);
    return p1_P * Math.pow(1 + p1_rn, N) + periodicPmt * ((Math.pow(1 + p1_rn, N) - 1) / p1_rn);
  };

  const cFinalAmount = getCompoundFV(cYears);
  const cTotalContributions = cInitial + (cMonthly * 12 * cYears);
  const cEarnedInterest = Math.max(0, cFinalAmount - cTotalContributions);
  const cGrowthMultiplier = cTotalContributions > 0 ? cFinalAmount / cTotalContributions : 0;
  const ruleOf72 = cRate > 0 ? Math.round(72 / cRate) : "∞";

  // Tab 1 Year-by-Year list
  const cYearlyRows = Array.from({ length: cYears }, (_, idx) => {
    const y = idx + 1;
    const cap = getCompoundFV(y);
    const contributions = cInitial + (cMonthly * 12 * y);
    return {
      year: y,
      own: contributions,
      total: cap,
      interest: Math.max(0, cap - contributions)
    };
  });

  // ── Tab 2 Math: Passive Income Plan ─────────────────────────────────────
  const p2_mo = pIncome * pSavingsRate / 100;
  const p2_rmo = pInvestmentRate / 100 / 12;

  const getPassiveFV = (y: number) => {
    const N = y * 12;
    if (p2_rmo === 0) return p2_mo * N;
    return p2_mo * ((Math.pow(1 + p2_rmo, N) - 1) / p2_rmo);
  };

  const pCap15 = getPassiveFV(15);
  // Conservative safe withdrawal at 6% annually (6% / 12 per month)
  const pPassive15 = pCap15 * 0.06 / 12;

  // Years to target passive income
  let yearsToPassiveGoal: string = "> 50 р.";
  if (pTargetPassive > 0) {
    const neededCapital = pTargetPassive * 12 / 0.06;
    for (let y = 1; y <= 60; y++) {
      if (getPassiveFV(y) >= neededCapital) {
        yearsToPassiveGoal = `${y} р.`;
        break;
      }
    }
  }

  // Tab 2 Year-by-Year list (15 years forced)
  const pYearlyRows = Array.from({ length: 15 }, (_, idx) => {
    const y = idx + 1;
    const cap = getPassiveFV(y);
    const contributions = p2_mo * 12 * y;
    const pas = cap * 0.06 / 12;
    const pct = pIncome > 0 ? (pas / pIncome * 100).toFixed(1) + "%" : "—";
    return {
      year: y,
      own: contributions,
      total: cap,
      passiveProduct: pas,
      percentOfIncome: pct
    };
  });

  // ── Tab 3 Calculations: Currency Converter ─────────────────────────────
  const hasFXValues = rates[fxFrom] && rates[fxTo];
  const fxResult = hasFXValues ? convertCurrency(fxAmount, fxFrom, fxTo) : 0;
  const fxRate = hasFXValues ? rates[fxTo] / rates[fxFrom] : 0;

  const handleSwapFX = () => {
    const prevFrom = fxFrom;
    setFxFrom(fxTo);
    setFxTo(prevFrom);
  };

  // Sorted list of currency keys (UAH, USD, EUR prioritized at top)
  const priorityCodes = ["USD", "EUR", "UAH", "GBP", "PLN", "CHF", "CAD", "JPY", "CNY", "TRY", "CZK"];
  const sortedCurrencyCodes = Object.keys(rates).sort((a, b) => {
    const aPri = priorityCodes.indexOf(a);
    const bPri = priorityCodes.indexOf(b);
    if (aPri !== -1 && bPri !== -1) return aPri - bPri;
    if (aPri !== -1) return -1;
    if (bPri !== -1) return 1;
    return a.localeCompare(b);
  });

  // Ask Ira AI Coach handler
  const handleAskIra = async () => {
    setIsAiLoading(true);
    setAiMentorReply(null);

    setTimeout(async () => {
      let customResponse = "";
      if (activeTab === "compound") {
        const capitalMultiplier = (cFinalAmount / Math.max(1, cTotalContributions)).toFixed(1);
        customResponse = `Вітаю! Розглянемо твій план складного відсотка в базовій валюті (${globalCurrency}). `;
        customResponse += `За ${cYears} років твої заощадження збільшаться у ${capitalMultiplier} разів! `;
        customResponse += `Початковий капітал ${formatValue(cInitial)} та щомісячні внески ${formatValue(cMonthly)} під ${cRate}% річних принесуть тобі чистого пасивного доходу від відсотків у розмірі ${formatValue(cEarnedInterest)}. `;
        if (cRate >= 15) {
          customResponse += `Ця відсоткова ставка (${cRate}%) є надзвичайно прибутковою. В реальному житті це рівень ризикових облігацій, акцій або успішного бізнесу. Пам'ятай про диверсифікацію партнерств!`;
        } else {
          customResponse += `Стабільна довгострокова ставка у ${cRate}% забезпечує якісне органічне зростання, чудово підходить для консервативних ETF та облігацій.`;
        }
      } else {
        customResponse = `Аналізую ваш пенсійний / пасивний план на 15 років. `;
        customResponse += `При місячному доході ${formatValue(pIncome)} ви налаштовані відкладати ${pSavingsRate}% (${formatValue(p2_mo)}/міс) під ${pInvestmentRate}% річних. `;
        customResponse += `Це дозволить утворити капітал у розмірі ${formatValue(pCap15)} через 15 років, що гарантовано вироблятиме пасивний дохід у розмірі ${formatValue(pPassive15)} щомісяця. `;
        
        if (pPassive15 >= pTargetPassive) {
          customResponse += `Вітаємо! Ваш прогнозований пасивний дохід повністю перекриває ціль у ${formatValue(pTargetPassive)}. Ви виходите з 'щурячих перегонів' на Свободу! ✨`;
        } else {
          const gap = pTargetPassive - pPassive15;
          customResponse += `Цього недостатньо до вашої цілі у ${formatValue(pTargetPassive)} на місяць (не вистачає ${formatValue(gap)}). Спробуйте підвищити рівень заощаджень на 5-10% або збільшити річну дохідність інвестицій!`;
        }
      }

      setAiMentorReply(customResponse);
      onNotify("Фінансовий коуч Ira Anzhelika сформувала персональні рекомендації!", "success");

      // Give achievement if first time using
      if (userProfile) {
        const achId = "investor";
        if (!userProfile.achievements?.includes(achId)) {
          if (userProfile.uid === "guest-player-1") {
            onProfileUpdated({
              balanceASKI: userProfile.balanceASKI + 150,
              achievements: [...(userProfile.achievements || []), achId]
            });
            onNotify("Вітаємо! Ви отримали досягнення: 'Фінансовий Аналітик' (+150 ASKI)!", "success");
          } else {
            const achResult = await unlockAchievementDb(userProfile.uid, achId, 150);
            if (achResult.success) {
              onProfileUpdated({
                balanceASKI: achResult.finalBalance,
                achievements: [...(userProfile.achievements || []), achId]
              });
              onNotify("Вітаємо! Ви отримали досягнення: 'Фінансовий Аналітик' (+150 ASKI)!", "success");
            }
          }
        }
      }
      setIsAiLoading(false);
    }, 900);
  };

  return (
    <div id="calculator-section" className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 backdrop-blur-md relative overflow-hidden shadow-2xl">
      <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-10 w-60 h-60 bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Title Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-5 mb-6">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl flex items-center justify-center text-emerald-400">
            <Calculator className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-display font-black text-white uppercase tracking-wide">
              Універсальний Фінансовий Калькулятор ASKI
            </h2>
            <p className="text-slate-400 text-xs mt-0.5">
              Складний відсоток • Пасивний дохід • Live-конвертації 130+ світових валют
            </p>
          </div>
        </div>

        {/* Global base currency selector */}
        <div className="flex items-center gap-2.5 bg-slate-950/80 px-4 py-2.5 rounded-xl border border-slate-850 self-start md:self-auto">
          <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 font-mono flex items-center gap-1">
            <Globe className="w-3.5 h-3.5 text-emerald-400" /> Валюта калькулятора:
          </span>
          <select
            value={globalCurrency}
            onChange={(e) => setGlobalCurrency(e.target.value)}
            className="bg-slate-900 text-xs font-bold text-emerald-400 focus:outline-none cursor-pointer rounded border border-emerald-500/20 px-1 py-0.5"
          >
            {sortedCurrencyCodes.slice(0, 15).map((code) => (
              <option key={code} value={code}>
                {code} ({CURRENCY_NAMES[code] || code})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Tabs navigation */}
      <div className="flex flex-wrap gap-2.5 mb-6">
        <button
          onClick={() => setActiveTab("compound")}
          className={`px-5 py-3 rounded-full text-xs font-black uppercase tracking-wider transition-all duration-200 cursor-pointer flex items-center gap-2 ${
            activeTab === "compound"
              ? "bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/10"
              : "bg-slate-950 border border-slate-850 text-slate-400 hover:text-slate-200 hover:border-slate-800"
          }`}
        >
          <TrendingUp className="w-4 h-4" />
          <span>Складний відсоток</span>
        </button>
        <button
          onClick={() => {
            setActiveTab("passive");
            // Set default conversion equivalents corresponding inside passive calculator
            setPIncome(Math.round(convertFromGlobalBase(30000, globalCurrency)));
            setPTargetPassive(Math.round(convertFromGlobalBase(20000, globalCurrency)));
          }}
          className={`px-5 py-3 rounded-full text-xs font-black uppercase tracking-wider transition-all duration-200 cursor-pointer flex items-center gap-2 ${
            activeTab === "passive"
              ? "bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/10"
              : "bg-slate-950 border border-slate-850 text-slate-400 hover:text-slate-200 hover:border-slate-800"
          }`}
        >
          <Coins className="w-4 h-4" />
          <span>Пасивний дохід / 15р</span>
        </button>
        <button
          onClick={() => setActiveTab("fx")}
          className={`px-5 py-3 rounded-full text-xs font-black uppercase tracking-wider transition-all duration-200 cursor-pointer flex items-center gap-2 ${
            activeTab === "fx"
              ? "bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/10"
              : "bg-slate-950 border border-slate-850 text-slate-400 hover:text-slate-200 hover:border-slate-800"
          }`}
        >
          <ArrowLeftRight className="w-4 h-4" />
          <span>Курси валют ({isLive ? "LIVE" : "КЕШ"})</span>
        </button>
      </div>

      {/* Content wrapper */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* ======================= TAB 1: COMPOUND INTEREST ======================= */}
        {activeTab === "compound" && (
          <>
            {/* Input fields */}
            <div className="lg:col-span-5 space-y-4">
              <div className="bg-slate-950/40 border border-slate-900 rounded-2xl p-5 space-y-4">
                <span className="text-[10px] uppercase font-bold tracking-wider text-slate-450 block font-mono">Параметри розрахунків</span>
                
                {/* 1. Initial Amount */}
                <div>
                  <label className="text-xs text-slate-400 flex items-center justify-between mb-1.5 font-bold">
                    <span>Початковий внесок (<strong className="text-emerald-400 font-mono">{globalCurrency}</strong>)</span>
                    <span className="font-mono text-emerald-400 bg-emerald-500/5 px-2 py-0.5 rounded border border-emerald-500/15">
                      {formatValue(cInitial)}
                    </span>
                  </label>
                  <input
                    type="number"
                    value={cInitial}
                    onChange={(e) => setCInitial(Math.max(0, Number(e.target.value)))}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100 font-mono focus:outline-none focus:border-emerald-500/40"
                  />
                </div>

                {/* 2. Monthly Additions */}
                <div>
                  <label className="text-xs text-slate-400 flex items-center justify-between mb-1.5 font-bold">
                    <span>Щомісячне поповнення (<strong className="text-emerald-400 font-mono">{globalCurrency}</strong>)</span>
                    <span className="font-mono text-emerald-405">{formatValue(cMonthly)}</span>
                  </label>
                  <input
                    type="number"
                    value={cMonthly}
                    onChange={(e) => setCMonthly(Math.max(0, Number(e.target.value)))}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100 font-mono focus:outline-none focus:border-emerald-500/40"
                  />
                </div>

                {/* 3. Interest rate */}
                <div>
                  <label className="text-xs text-slate-400 flex items-center justify-between mb-1.5 font-bold">
                    <span>Річна ставка (%)</span>
                    <span className="font-mono text-indigo-400">{cRate}% / рік</span>
                  </label>
                  <input
                    type="number"
                    value={cRate}
                    min="0.1"
                    max="100"
                    step="0.5"
                    onChange={(e) => setCRate(Math.max(0.1, Math.min(100, Number(e.target.value))))}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100 font-mono focus:outline-none focus:border-emerald-500/40"
                  />
                  <p className="text-[10px] text-slate-500 mt-1 leading-snug">
                    Орієнтири: ОВДП/депозити (10-18%), Індекс S&P500 (~10-14%), Активні капітали (20-30%+)
                  </p>
                </div>

                {/* 4. Years slider */}
                <div>
                  <div className="flex justify-between items-center text-xs text-slate-400 mb-1.5 font-bold">
                    <span>Термін накопичення</span>
                    <span className="font-mono text-emerald-400">{cYears} років</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="50"
                    value={cYears}
                    onChange={(e) => setCYears(Number(e.target.value))}
                    className="w-full accent-emerald-500 bg-slate-900 rounded-lg cursor-pointer h-1.5"
                  />
                  <div className="flex justify-between text-[10px] font-mono text-slate-500 mt-1">
                    <span>1 р.</span>
                    <span>25 р.</span>
                    <span>50 років</span>
                  </div>
                </div>

                {/* 5. Compound Frequency selector */}
                <div>
                  <label className="text-xs text-slate-400 block mb-1.5 font-bold">Нарахування відсотків</label>
                  <select
                    value={cCompoundingPeriods}
                    onChange={(e) => setCCompoundingPeriods(Number(e.target.value))}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-100 focus:outline-none cursor-pointer"
                  >
                    <option value={12}>Щомісяця (12 разів/рік)</option>
                    <option value={4}>Щокварталу (4 рази/рік)</option>
                    <option value={1}>Щорічно (1 раз/рік)</option>
                  </select>
                </div>

              </div>

              {/* Ask Ira coach trigger button */}
              <button
                onClick={handleAskIra}
                disabled={isAiLoading}
                className="w-full py-4 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black text-xs uppercase tracking-widest rounded-xl hover:shadow-xl transition-all shadow-emerald-500/10 cursor-pointer flex items-center justify-center gap-2 duration-300 disabled:opacity-50"
              >
                {isAiLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-slate-950" />
                    Аналізуємо фінансову стратегію...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Сформувати AI-Аналіз Портфеля</span>
                  </>
                )}
              </button>
            </div>

            {/* Results charts & metrics */}
            <div className="lg:col-span-7 space-y-6">
              
              {/* Metrics block */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-slate-950/40 border border-slate-850 p-3.5 rounded-xl text-center space-y-1">
                  <span className="text-[10px] uppercase text-slate-500 font-bold font-mono">Сума на кінець</span>
                  <p className="text-sm sm:text-base font-black text-white font-mono">{formatShortValue(cFinalAmount)}</p>
                </div>
                <div className="bg-slate-950/40 border border-emerald-500/20 p-3.5 rounded-xl text-center space-y-1">
                  <span className="text-[10px] uppercase text-emerald-400 font-bold font-mono">Нараховано %</span>
                  <p className="text-sm sm:text-base font-black text-emerald-400 font-mono">{formatShortValue(cEarnedInterest)}</p>
                </div>
                <div className="bg-slate-950/40 border border-blue-500/20 p-3.5 rounded-xl text-center space-y-1">
                  <span className="text-[10px] uppercase text-blue-400 font-bold font-mono">Власні внески</span>
                  <p className="text-sm sm:text-base font-black text-blue-400 font-mono">{formatShortValue(cTotalContributions)}</p>
                </div>
                <div className="bg-slate-950/40 border border-slate-850 p-3.5 rounded-xl text-center space-y-1">
                  <span className="text-[10px] uppercase text-slate-500 font-bold font-mono">Мультиплікатор</span>
                  <p className="text-sm sm:text-base font-black text-amber-400 font-mono">{cGrowthMultiplier.toFixed(2)}×</p>
                </div>
              </div>

              {/* Interactive SVG compound chart */}
              <div className="bg-slate-950/40 border border-slate-900 rounded-2xl p-5 relative space-y-4">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-slate-300">Діаграма капіталізації за роками</span>
                  <span className="text-[10px] text-slate-500">Наведіть для перегляду</span>
                </div>

                {/* SVG Visual Bars */}
                <div className="h-48 w-full flex items-end justify-between gap-1 pt-6 px-1.5 relative border-b border-slate-800">
                  {/* Horizontal Guideline lines */}
                  <div className="absolute inset-x-0 top-1/4 border-t border-slate-800/45 pointer-events-none" />
                  <div className="absolute inset-x-0 top-2/4 border-t border-slate-800/40 pointer-events-none" />
                  <div className="absolute inset-x-0 top-3/4 border-t border-slate-800/40 pointer-events-none" />

                  {cYearlyRows.map((item) => {
                    const maxVal = Math.max(1, cFinalAmount);
                    const totalPct = (item.total / maxVal) * 100;
                    const ownPct = (item.own / maxVal) * 100;

                    // Show labels sparingly to prevent narrow overlaps
                    const showLbl = cYears <= 15 ? true : (item.year % 5 === 0 || item.year === 1);

                    return (
                      <div key={item.year} className="flex-1 flex flex-col justify-end items-center h-full group relative cursor-pointer">
                        
                        {/* Tooltip on Hover */}
                        <div className="absolute bottom-full mb-1.5 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-950 border border-slate-800 p-2.5 rounded-xl shadow-2xl pointer-events-none z-10 w-32 font-mono text-left space-y-0.5 text-[10px]">
                          <p className="font-bold text-white uppercase text-[8px] tracking-wide">Рік {item.year}</p>
                          <p className="text-emerald-400">Капітал: {formatShortValue(item.total)}</p>
                          <p className="text-blue-400">Внески: {formatShortValue(item.own)}</p>
                          <p className="text-slate-400">Відсотки: {formatShortValue(item.interest)}</p>
                        </div>

                        {/* Bar Segment */}
                        <div className="w-full relative h-[90%] flex flex-col justify-end">
                          {/* Pure interest earned green portion */}
                          <div
                            style={{ height: `${totalPct}%` }}
                            className="w-full bg-emerald-500/80 group-hover:bg-emerald-400 rounded-t-sm transition-all duration-300 absolute bottom-0 shadow shadow-emerald-500/50"
                          />
                          {/* Own contribution underlay blue portion */}
                          <div
                            style={{ height: `${ownPct}%` }}
                            className="w-full bg-blue-500/90 group-hover:bg-blue-400 rounded-t-sm transition-all duration-300 absolute bottom-0 z-[1] shadow"
                          />
                        </div>

                        {/* Axis Year Label */}
                        <span className="text-[8px] font-mono font-bold text-slate-500 group-hover:text-amber-400 mt-1 h-3 block select-none">
                          {showLbl ? `${item.year}р` : ""}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <div className="flex justify-center items-center gap-6 text-[10px] font-bold tracking-wide text-slate-400 select-none pt-1">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded bg-blue-500" />
                    <span>Власні внески</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded bg-emerald-500" />
                    <span>Дохід від накопичених відсотків</span>
                  </div>
                </div>
              </div>

              {/* Informative Rule of 72 card */}
              <div className="p-4 bg-emerald-500/5 border border-emerald-500/15 rounded-2xl text-[11.5px] leading-relaxed text-emerald-300 flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>
                  🧠 <strong>Правило 72:</strong> Нараховуючи річну ставку в <strong>{cRate}%</strong>, ваш накопичувальний робочий капітал подвоїться без вашої допомоги всього лише за <strong>{ruleOf72} р.</strong>
                </span>
              </div>

              {/* Yearly breakdown data table representation */}
              <div className="bg-slate-950/40 border border-slate-900 rounded-2xl p-5 space-y-3">
                <span className="text-[10px] uppercase font-bold tracking-wider text-slate-455 block font-mono">Таблиця річного розвитку капіталізації</span>
                <div className="max-h-52 overflow-y-auto pr-1 border border-slate-850/60 rounded-xl">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-900 text-slate-400 uppercase text-[9px] font-black tracking-wider border-b border-slate-850">
                      <tr>
                        <th className="py-2 px-3">Рік</th>
                        <th className="py-2 px-3">Власні кошти</th>
                        <th className="py-2 px-3">Баланс з %</th>
                        <th className="py-2 px-3">Нараховані відсотки</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-850 font-mono text-slate-300">
                      {cYearlyRows.map((item) => (
                        <tr key={item.year} className="hover:bg-slate-900/60 transition-colors">
                          <td className="py-2 px-3 font-bold text-amber-500">{item.year} р.</td>
                          <td className="py-2 px-3">{formatValue(item.own)}</td>
                          <td className="py-2 px-3 text-white font-bold">{formatValue(item.total)}</td>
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

        {/* ======================= TAB 2: PASSIVE INCOME ======================= */}
        {activeTab === "passive" && (
          <>
            {/* Input fields */}
            <div className="lg:col-span-5 space-y-4">
              <div className="bg-slate-950/40 border border-slate-900 rounded-2xl p-5 space-y-4">
                <span className="text-[10px] uppercase font-bold tracking-wider text-slate-455 block font-mono">Параметри свободи</span>

                {/* 1. Monthly income */}
                <div>
                  <label className="text-xs text-slate-400 flex items-center justify-between mb-1.5 font-bold">
                    <span>Поточний місячний дохід (<strong className="text-emerald-400 font-mono">{globalCurrency}</strong>)</span>
                    <span className="font-mono text-white">{formatValue(pIncome)} / міс</span>
                  </label>
                  <input
                    type="number"
                    value={pIncome}
                    onChange={(e) => setPIncome(Math.max(0, Number(e.target.value)))}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100 font-mono focus:outline-none focus:border-emerald-500/40"
                  />
                </div>

                {/* 2. Savings rate Slider */}
                <div>
                  <div className="flex justify-between items-center text-xs text-slate-400 mb-1.5 font-bold">
                    <span>Частка заощаджень на інвестиції</span>
                    <span className="font-mono text-emerald-400 font-bold">{pSavingsRate}% ({formatValue(p2_mo)}/міс)</span>
                  </div>
                  <input
                    type="range"
                    min="5"
                    max="80"
                    step="5"
                    value={pSavingsRate}
                    onChange={(e) => setPSavingsRate(Number(e.target.value))}
                    className="w-full accent-emerald-500 bg-slate-900 rounded-lg cursor-pointer h-1.5"
                  />
                  <div className="flex justify-between text-[10px] font-mono text-slate-500 mt-1">
                    <span>5% (Мінімум)</span>
                    <span>40% (Зрілий)</span>
                    <span>80% (Макс)</span>
                  </div>
                </div>

                {/* 3. Expected Annual Investment Rate */}
                <div>
                  <label className="text-xs text-slate-400 flex items-center justify-between mb-1.5 font-bold">
                    <span>Річна ставка інвестування (%)</span>
                    <span className="font-mono text-indigo-400">{pInvestmentRate}% / рік</span>
                  </label>
                  <input
                    type="number"
                    value={pInvestmentRate}
                    min="0.1"
                    max="50"
                    step="0.5"
                    onChange={(e) => setPInvestmentRate(Math.max(0.1, Math.min(50, Number(e.target.value))))}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100 font-mono focus:outline-none focus:border-emerald-500/40"
                  />
                </div>

                {/* 4. Target Monthly Passive Income */}
                <div>
                  <label className="text-xs text-slate-400 flex items-center justify-between mb-1.5 font-bold">
                    <span>Цільовий пасивний дохід / міс (<strong className="text-emerald-400 font-mono">{globalCurrency}</strong>)</span>
                    <span className="font-mono text-emerald-400 font-bold">{formatValue(pTargetPassive)} / міс</span>
                  </label>
                  <input
                    type="number"
                    value={pTargetPassive}
                    onChange={(e) => setPTargetPassive(Math.max(0, Number(e.target.value)))}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100 font-mono focus:outline-none focus:border-emerald-500/40"
                  />
                  <p className="text-[10px] text-slate-505 mt-1.5 leading-snug">
                    Рекомендація: цільтеся на рівень 60-100% вашого активного доходу для повної автономії та безпеки.
                  </p>
                </div>

              </div>

              {/* Ask Ira Coach button */}
              <button
                onClick={handleAskIra}
                disabled={isAiLoading}
                className="w-full py-4 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black text-xs uppercase tracking-widest rounded-xl hover:shadow-xl transition-all shadow-emerald-500/10 cursor-pointer flex items-center justify-center gap-2 duration-300 disabled:opacity-50"
              >
                {isAiLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-slate-950" />
                    Розраховуємо пенсійні криві...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Сформувати AI-Аналіз Свободи</span>
                  </>
                )}
              </button>
            </div>

            {/* Results charts & metrics */}
            <div className="lg:col-span-7 space-y-6">
              
              {/* Metrics block */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-slate-950/40 border border-slate-850 p-3.5 rounded-xl text-center space-y-0.5">
                  <span className="text-[10px] uppercase text-slate-500 font-bold font-mono block">Місячний внесок</span>
                  <p className="text-xs sm:text-sm font-black text-white font-mono">{formatValue(p2_mo)}</p>
                </div>
                <div className="bg-slate-950/40 border border-blue-500/20 p-3.5 rounded-xl text-center space-y-0.5">
                  <span className="text-[10px] uppercase text-blue-400 font-bold font-mono block">Капітал за 15р</span>
                  <p className="text-xs sm:text-sm font-black text-blue-400 font-mono">{formatShortValue(pCap15)}</p>
                </div>
                <div className="bg-slate-950/40 border border-emerald-500/20 p-3.5 rounded-xl text-center space-y-0.5">
                  <span className="text-[10px] uppercase text-emerald-400 font-bold font-mono block">Пасивний / міс</span>
                  <p className="text-xs sm:text-sm font-black text-emerald-400 font-mono">{formatValue(pPassive15)}</p>
                  <span className="text-[8.5px] text-slate-500 block">вивід 6%/рік</span>
                </div>
                <div className="bg-slate-950/40 border border-slate-850 p-3.5 rounded-xl text-center space-y-0.5">
                  <span className="text-[10px] uppercase text-slate-500 font-bold font-mono block">До цілі років</span>
                  <p className="text-xs sm:text-sm font-black text-amber-400 font-mono">{yearsToPassiveGoal}</p>
                </div>
              </div>

              {/* SVG Charts with double y-axis logic representation */}
              <div className="bg-slate-950/40 border border-slate-900 rounded-2xl p-5 space-y-4">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-slate-300">Капітал (стовпці) проти пасивного доходу (крива)</span>
                  <span className="text-[10px] text-slate-500">Моделювання на 15 років</span>
                </div>

                <div className="h-44 w-full flex items-end justify-between gap-1 pt-6 px-1.5 relative border-b border-slate-800">
                  <div className="absolute inset-x-0 top-1/4 border-t border-slate-800/40 pointer-events-none" />
                  <div className="absolute inset-x-0 top-2/4 border-t border-slate-800/40 pointer-events-none" />
                  <div className="absolute inset-x-0 top-3/4 border-t border-slate-800/40 pointer-events-none" />

                  {pYearlyRows.map((item, idx) => {
                    const maxVal = Math.max(1, pCap15);
                    const capPct = (item.total / maxVal) * 100;
                    const ownPct = (item.own / maxVal) * 100;

                    return (
                      <div key={item.year} className="flex-1 flex flex-col justify-end items-center h-full group relative cursor-pointer">
                        
                        {/* Tooltip */}
                        <div className="absolute bottom-full mb-1.5 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-950 border border-slate-800 p-2.5 rounded-xl shadow-2xl pointer-events-none z-10 w-36 font-mono text-left space-y-0.5 text-[10px]">
                          <p className="font-bold text-white uppercase text-[8px] tracking-wide">Рік {item.year}</p>
                          <p className="text-emerald-400">Капітал: {formatShortValue(item.total)}</p>
                          <p className="text-blue-300">Пасивний: {formatValue(item.passiveProduct)}/міс</p>
                        </div>

                        {/* Stacking columns */}
                        <div className="w-full relative h-[90%] flex flex-col justify-end">
                          <div
                            style={{ height: `${capPct}%` }}
                            className="w-full bg-emerald-500/70 group-hover:bg-emerald-400 rounded-t-sm transition-all duration-300 absolute bottom-0 shadow shadow-emerald-500/20"
                          />
                          <div
                            style={{ height: `${ownPct}%` }}
                            className="w-full bg-slate-700/80 rounded-t-sm absolute bottom-0 z-[1]"
                          />
                        </div>

                        {/* Axis Year */}
                        <span className="text-[8px] font-mono font-bold text-slate-550 group-hover:text-amber-400 mt-1 h-3 block select-none">
                          {item.year}р
                        </span>
                      </div>
                    );
                  })}
                </div>

                <div className="flex justify-center items-center gap-6 text-[10px] font-bold tracking-wide text-slate-400 select-none pt-1">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded bg-slate-700" />
                    <span>Власні внески</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded bg-emerald-500" />
                    <span>Прогнозований капітал</span>
                  </div>
                </div>

              </div>

              {/* Informative Safe withdrawal box */}
              <div className="p-4 bg-blue-500/5 border border-blue-500/15 rounded-2xl text-[11.5px] leading-relaxed text-blue-300 flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                <span>
                  📌 <strong>Безпечний зйом 6% річних:</strong> знімаючи щомісяця 1/12 від річних 6%, ваш базовий накопичений капітал продовжить стрімко обганяти інфляцію та рости в довгостроковому горизонті (при ставці інвестицій від 8% і більше).
                </span>
              </div>

              {/* Tab 2 Table */}
              <div className="bg-slate-950/40 border border-slate-900 rounded-2xl p-5 space-y-3">
                <span className="text-[10px] uppercase font-bold tracking-wider text-slate-455 block font-mono">Прогрес розвитку пасивного капіталу</span>
                <div className="max-h-52 overflow-y-auto pr-1 border border-slate-850/60 rounded-xl">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-900 text-slate-400 uppercase text-[9px] font-black tracking-wider border-b border-slate-850">
                      <tr>
                        <th className="py-2 px-3">Рік</th>
                        <th className="py-2 px-3">Власні внески</th>
                        <th className="py-2 px-3">Капітал</th>
                        <th className="py-2 px-3">Пасивний / міс</th>
                        <th className="py-2 px-3">% витрат</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-850 font-mono text-slate-300">
                      {pYearlyRows.map((item) => (
                        <tr key={item.year} className="hover:bg-slate-900/60 transition-colors">
                          <td className="py-2 px-3 font-bold text-amber-500">{item.year} р.</td>
                          <td className="py-2 px-3">{formatValue(item.own)}</td>
                          <td className="py-2 px-3 text-white font-bold">{formatValue(item.total)}</td>
                          <td className="py-2 px-3 text-emerald-400 font-bold">{formatValue(item.passiveProduct)}</td>
                          <td className="py-2 px-3 text-slate-400">{item.percentOfIncome}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          </>
        )}

        {/* ======================= TAB 3: EXCHANGE RATES & CONVERTER ======================= */}
        {activeTab === "fx" && (
          <div className="lg:col-span-12 grid grid-cols-1 md:grid-cols-12 gap-6 items-start animate-fade-in">
            
            {/* Currency conversion module */}
            <div className="md:col-span-5 bg-slate-950/40 border border-slate-900 rounded-2xl p-5 space-y-4">
              <span className="text-[10px] uppercase font-bold tracking-wider text-slate-455 block font-mono">Конвертор валют</span>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] text-slate-400 block mb-1 font-bold">Сума конвертації</label>
                  <input
                    type="number"
                    value={fxAmount}
                    onChange={(e) => setFxAmount(Math.max(0, Number(e.target.value)))}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-100 font-mono focus:outline-none focus:border-emerald-500/40"
                  />
                </div>

                <div>
                  <label className="text-[10px] text-slate-400 block mb-1 font-bold">З валюти</label>
                  <select
                    value={fxFrom}
                    onChange={(e) => setFxFrom(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none cursor-pointer"
                  >
                    {sortedCurrencyCodes.map((code) => (
                      <option key={code} value={code}>
                        {code} — {CURRENCY_NAMES[code] || code}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Conversion direction interchange button */}
              <div className="flex justify-center py-1">
                <button
                  onClick={handleSwapFX}
                  className="w-10 h-10 rounded-full border border-slate-800 hover:border-emerald-500/45 hover:bg-emerald-500/10 text-emerald-400 flex items-center justify-center transition-all cursor-pointer rotate-90 sm:rotate-0"
                  title="Поміняти валюти місцями"
                >
                  <ArrowLeftRight className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4">
                <div>
                  <label className="text-[10px] text-slate-400 block mb-1 font-bold">У валюту призначення</label>
                  <select
                    value={fxTo}
                    onChange={(e) => setFxTo(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none cursor-pointer"
                  >
                    {sortedCurrencyCodes.map((code) => (
                      <option key={code} value={code}>
                        {code} — {CURRENCY_NAMES[code] || code}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Converted Output Display box */}
              <div className="py-4 border-t border-slate-850 text-center space-y-1 pt-6">
                <p className="text-[10.5px] text-slate-500 font-bold uppercase tracking-wider font-mono">Результат розрахунку</p>
                <div className="text-xl sm:text-2xl font-black text-amber-400 font-sans tracking-wide">
                  {fxAmount.toLocaleString("uk-UA")} {fxFrom} = {fxResult.toLocaleString("uk-UA", { maximumFractionDigits: 2 })} {fxTo}
                </div>
                <div className="text-xs text-slate-400 font-mono mt-1">
                  Прямий курс: 1 {fxFrom} = {fxRate.toLocaleString("uk-UA", { maximumFractionDigits: 6 })} {fxTo}
                </div>
              </div>

              {/* Exchanger local synchronization notes status */}
              <div className="text-[10.5px] text-center border-t border-slate-850 pt-3 flex flex-col items-center justify-center gap-1">
                {isLoadingRates ? (
                  <span className="text-slate-500 animate-pulse font-bold">Синхронізація банківських систем...</span>
                ) : isLive ? (
                  <span className="text-emerald-400 font-bold flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                    Курси в реальному часі (джерело Open Exchange)
                  </span>
                ) : (
                  <span className="text-amber-500 font-bold">
                    ⚠️ Пристрій офлайн: Завантажено резервні збережені курси
                  </span>
                )}
                <span className="text-[9px] text-slate-500 font-mono">
                  {timeLastUpdate ? `Останнє оновлення сервера: ${timeLastUpdate}` : ""}
                </span>
              </div>

            </div>

            {/* Currency list search directory */}
            <div className="md:col-span-7 bg-slate-950/40 border border-slate-900 rounded-2xl p-5 space-y-4">
              <div className="flex justify-between items-center flex-wrap gap-2">
                <span className="text-[10px] uppercase font-bold tracking-wider text-slate-455 block font-mono">Таблиця світових курсів (базова валюта: USD)</span>
                <span className="text-[10px] text-slate-500 bg-slate-900 px-2.5 py-0.5 rounded border border-slate-850 font-mono">Всього валют: {sortedCurrencyCodes.length}</span>
              </div>

              {/* Small inline search filter input */}
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500 pointer-events-none">
                  <Search className="w-3.5 h-3.5" />
                </span>
                <input
                  type="text"
                  placeholder="Введіть код або назву валюти (напр., PLN, злотий)..."
                  value={ratesSearch}
                  onChange={(e) => setRatesSearch(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-100 focus:outline-none focus:border-indigo-500/40"
                />
              </div>

              {/* Data list view */}
              <div className="max-h-[22rem] overflow-y-auto pr-1 border border-slate-850/60 rounded-xl">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-900 text-slate-450 uppercase text-[9px] font-black tracking-wider border-b border-slate-850 select-none sticky top-0">
                    <tr>
                      <th className="py-2 px-3">Код</th>
                      <th className="py-2 px-3">Валюта</th>
                      <th className="py-2 px-2">За 1 USD</th>
                      <th className="py-2 px-2">За 1 UAH</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-850 font-mono text-slate-300">
                    {(() => {
                      const query = ratesSearch.toUpperCase();
                      const uahUSDValue = rates["UAH"] || 41.5;
                      const results = sortedCurrencyCodes.filter((code) => {
                        const name = CURRENCY_NAMES[code] || "";
                        return code.includes(query) || name.toUpperCase().includes(query);
                      });

                      if (results.length === 0) {
                        return (
                          <tr>
                            <td colSpan={4} className="py-8 text-center text-slate-500 select-none uppercase font-bold text-[10px]">
                              Жодної валюти не знайдено за вашим критерієм пошуку
                            </td>
                          </tr>
                        );
                      }

                      return results.map((code) => {
                        const rateToUSD = rates[code] || 1;
                        // Rate of code unit relative to 1 UAH = (rateToUSD_of_code / rateToUSD_of_uah)
                        const rateToUAH = uahUSDValue > 0 ? (rateToUSD / uahUSDValue) : 0;

                        return (
                          <tr
                            key={code}
                            onClick={() => {
                              setFxTo(code);
                              onNotify(`Встановлено валюту призначення: ${code}`, "info");
                            }}
                            className="hover:bg-slate-900/60 transition-all cursor-pointer"
                          >
                            <td className="py-2.5 px-3 font-bold text-amber-500 uppercase">{code}</td>
                            <td className="py-2.5 px-3 font-sans text-xs text-slate-400 truncate max-w-[130px]">{CURRENCY_NAMES[code] || code}</td>
                            <td className="py-2.5 px-2 text-white">{rateToUSD.toLocaleString("uk-UA", { maximumFractionDigits: 5 })}</td>
                            <td className="py-2.5 px-2 text-emerald-400">{rateToUAH.toLocaleString("uk-UA", { maximumFractionDigits: 5 })}</td>
                          </tr>
                        );
                      });
                    })()}
                  </tbody>
                </table>
              </div>

            </div>

          </div>
        )}

      </div>

      {/* AI Coach Feedbacks Recommendation panel popup */}
      {aiMentorReply && (
        <div className="mt-8 bg-emerald-500/5 border border-emerald-500/15 p-5 rounded-2xl flex gap-4 animate-fade-in relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rotate-45 rounded-full pointer-events-none" />
          
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0">
            <MessageSquare className="w-5 h-5 text-emerald-400" />
          </div>
          
          <div className="space-y-1">
            <span className="text-[10px] bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 px-2 py-0.5 rounded-md uppercase tracking-wider font-mono font-bold">
              ВІДГУК ІРИ АНЖЕЛІКИ (AI Фінансовий Коуч)
            </span>
            <p className="text-slate-200 text-xs leading-relaxed font-sans mt-1">
              {aiMentorReply}
            </p>
          </div>
        </div>
      )}

    </div>
  );
}
