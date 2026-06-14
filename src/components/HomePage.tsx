import React, { useState } from "react";
import { DinosaurLogo } from "./DinosaurLogo";
import { DinosaurWallpaper } from "./DinosaurWallpaper";
import { UserProfile, Player, ProfessionType } from "../types";
import { loginWithEmail, registerWithEmail, loginWithGoogle } from "../firebase";
import { PROFESSIONS } from "../data";
import { 
  Key, 
  Sparkles,
  ShieldCheck,
  BookOpen,
  TrendingUp,
  FileText,
  Award,
  Gamepad2,
  X,
  Coins,
  ChevronRight,
  User,
  Briefcase,
  Building2,
  Users
} from "lucide-react";

interface HomePageProps {
  userProfile: UserProfile | null;
  currentLocalPlayer: Player;
  onProfileUpdated: (profile: UserProfile | null) => void;
  onPlayerStateChanged: (player: Player) => void;
  onNotify: (message: string, type: "success" | "error" | "info") => void;
  setActiveTab: (tab: any) => void;
  isGameUnlocked: boolean;
  onUnlockGame: () => void;
}

// --- TWO-STAGE SURVEY / CERTIFICATE QUESTIONS ---
const STAGE1_QUESTIONS = [
  {
    id: 1,
    q: "Що таке інфляція?",
    options: [
      "а) Зростання ВВП країни",
      "б) Зниження купівельної спроможності грошей",
      "в) Підвищення відсоткових ставок",
      "г) Збільшення державного бюджету"
    ],
    correct: 1 // б
  },
  {
    id: 2,
    q: "Що таке «подушка безпеки»?",
    options: [
      "а) Страховий поліс на майно",
      "б) Кредитний ліміт на картці",
      "в) Резерв на 3–6 місяців витрат",
      "г) Пенсійний накопичувальний рахунок"
    ],
    correct: 2 // в
  },
  {
    id: 3,
    q: "Як працює складний відсоток?",
    options: [
      "а) Відсотки нараховуються лише на початкову суму",
      "б) Відсотки виплачуються тільки в кінці терміну",
      "в) Відсотки нараховуються і на суму вкладу, і на накопичені відсотки",
      "г) Це штраф за прострочений платіж"
    ],
    correct: 2 // в
  },
  {
    id: 4,
    q: "Що таке диверсифікація?",
    options: [
      "а) Вкладання всіх коштів в один надійний актив",
      "б) Розподіл коштів між різними активами для зниження ризику",
      "в) Щомісячне поповнення депозиту",
      "г) Продаж активів при падінні ринку"
    ],
    correct: 1 // б
  },
  {
    id: 5,
    q: "Що означає правило 50/30/20?",
    options: [
      "а) 50% — заощадження, 30% — їза, 20% — розваги",
      "б) 50% — кредити, 30% — пенсія, 20% — відпочинок",
      "в) 50% — базові потреби, 30% — бажання, 20% — заощадження",
      "г) 50% — житло, 30% — транспорт, 20% — інше"
    ],
    correct: 2 // в
  },
  {
    id: 6,
    q: "Що таке кредитна історія?",
    options: [
      "а) Список усіх ваших банківських карток",
      "б) Оцінка платоспроможності на основі минулих зобов'язань",
      "в) Щомісячний дохід позичальника",
      "г) Розмір поточного боргу"
    ],
    correct: 1 // б
  },
  {
    id: 7,
    q: "Що таке ETF?",
    options: [
      "а) Вид банківського депозиту з фіксованою ставкою",
      "б) Державна програма пенсійного страхування",
      "в) Кредит під заставу цінних паперів",
      "г) Біржовий фонд, що відслідковує індекс або кошик активів"
    ],
    correct: 3 // г
  },
  {
    id: 8,
    q: "Яка різниця між дебетовою та кредитною карткою?",
    options: [
      "а) Дебетова має більший ліміт",
      "б) Кредитна прив'язана до депозиту",
      "в) Дебетова — власні кошти, кредитна — гроші банку з поверненням",
      "г) Різниці немає, лише різні назви"
    ],
    correct: 2 // в
  },
  {
    id: 9,
    q: "Що таке ліквідність активу?",
    options: [
      "а) Дохідність активу за рік",
      "б) Ризик втрати вартості активу",
      "в) Здатність швидко перетворити актив на готівку без суттєвих втрат",
      "г) Вартість активу на момент купівлі"
    ],
    correct: 2 // в
  },
  {
    id: 10,
    q: "Що таке облігація?",
    options: [
      "а) Частка у власності компанії",
      "б) Боргові цінні папери з фіксованим відсотком",
      "в) Страховий контракт",
      "г) Ф'ючерсний контракт на товар"
    ],
    correct: 1 // б
  },
  {
    id: 11,
    q: "Чому варто починати інвестувати якомога раніше?",
    options: [
      "а) Молодим доступніші пільги від держави",
      "б) Ранні інвестори платять менше податків",
      "в) Через складний відсоток — довший горизонт дає більший ефект",
      "г) Ринок завжди зростає в перші роки"
    ],
    correct: 2 // в
  },
  {
    id: 12,
    q: "Що таке пасивний дохід?",
    options: [
      "а) Дохід від понаднормової роботи",
      "б) Зарплата на другій роботі",
      "в) Дохід без активної участі — оренда, дивіденди, відсотки",
      "г) Соціальна допомога від держави"
    ],
    correct: 2 // в
  },
  {
    id: 13,
    q: "Що таке ребалансування портфеля?",
    options: [
      "а) Продаж усіх активів при збитках",
      "б) Купівля нових активів на всі вільні кошти",
      "в) Зміна брокера для кращих умов",
      "г) Приведення часток активів до цільового розподілу"
    ],
    correct: 3 // г
  }
];

const STAGE2_QUESTIONS = [
  {
    id: 1,
    q: "Що відбувається з реальною вартістю грошей на депозиті, якщо відсоткова ставка нижча за інфляцію?",
    options: [
      "а) Реальна вартість зростає",
      "б) Реальна вартість не змінюється",
      "в) Реальна вартість зменшується",
      "г) Банк компенсує різницю автоматично"
    ],
    correct: 2
  },
  {
    id: 2,
    q: "Інвестор вклав 10 000 грн під 10% річних із щорічною капіталізацією. Яка сума буде через 2 роки?",
    options: [
      "а) 11 000 грн",
      "б) 12 000 грн",
      "в) 12 100 грн",
      "г) 11 500 грн"
    ],
    correct: 2
  },
  {
    id: 3,
    q: "Що таке «ведмежий ринок» (bear market)?",
    options: [
      "а) Ринок із зростанням індексів понад 20%",
      "б) Ринок із падінням цін активів на 20% і більше від піку",
      "в) Ринок із підвищеною волатильністю без чіткого тренду",
      "г) Ринок, де торгують сировинними товарами"
    ],
    correct: 1
  },
  {
    id: 4,
    q: "Який показник найточніше відображає реальну вартість кредиту для позичальника?",
    options: [
      "а) Номінальна відсоткова ставка",
      "б) Щомісячний платіж",
      "в) Ефективна річна відсоткова ставка (APR)",
      "г) Розмір першого внеску"
    ],
    correct: 2
  },
  {
    id: 5,
    q: "Що таке хеджування?",
    options: [
      "а) Стратегія максимізації прибутку через ризиковані активи",
      "б) Захист від фінансових ризиків за допомогою протилежних позицій",
      "в) Продаж активів при падінні ринку",
      "г) Розподіл коштів між різними країнами"
    ],
    correct: 1
  },
  {
    id: 6,
    q: "Що означає показник P/E (Price-to-Earnings) для акції?",
    options: [
      "а) Відношення дивіденду до ціни акції",
      "б) Відношення ціни акції до річного прибутку компанії на акцію",
      "в) Відношення активів компанії до її боргів",
      "г) Відсоток зростання акції за рік"
    ],
    correct: 1
  },
  {
    id: 7,
    q: "Яка стратегія інвестування передбачає регулярне вкладення фіксованої суми незалежно від ціни активу?",
    options: [
      "а) Тайминг ринку (market timing)",
      "б) Усереднення вартості (DCA — dollar-cost averaging)",
      "в) Моментум-інвестування",
      "г) Вартісне інвестування (value investing)"
    ],
    correct: 1
  },
  {
    id: 8,
    q: "Що таке дюрація облігації?",
    options: [
      "а) Термін до погашення облігації",
      "б) Купонна ставка облігації",
      "в) Середньозважений час отримання грошових потоків за облігацією",
      "г) Різниця між номіналом і ринковою ціною"
    ],
    correct: 2
  },
  {
    id: 9,
    q: "Яка з ситуацій є прикладом морального ризику (moral hazard)?",
    options: [
      "а) Інвестор купує акції без аналізу",
      "б) Банк видає ризиковані кредити, знаючи, що держава його врятує",
      "в) Компанія не платить дивіденди акціонерам",
      "г) Клієнт відкриває депозит у кількох банках"
    ],
    correct: 1
  },
  {
    id: 10,
    q: "Що таке інверсія кривої дохідності і що вона може сигналізувати?",
    options: [
      "а) Зростання короткострокових ставок вище довгострокових — ознака можливої рецесії",
      "б) Зниження всіх ставок одночасно — ознака дефляції",
      "в) Вирівнювання ставок по всіх термінах — ознака стабільності",
      "г) Зростання довгострокових ставок — ознака прискорення інфляції"
    ],
    correct: 0
  },
  {
    id: 11,
    q: "Що таке левередж (фінансовий важіль) в інвестуванні?",
    options: [
      "а) Стратегія зниження ризику через диверсифікацію",
      "б) Використання позикових коштів для збільшення потенційного прибутку і ризику",
      "в) Автоматичне реінвестування дивідендів",
      "г) Розподіл портфеля між акціями та облігаціями"
    ],
    correct: 1
  },
  {
    id: 12,
    q: "Що таке арбітраж?",
    options: [
      "а) Купівля активів на піку для швидкого перепродажу",
      "б) Отримання безризикового прибутку за рахунок різниці цін на один актив на різних ринках",
      "в) Стратегія інвестування в недооцінені компанії",
      "г) Продаж акцій перед оголошенням дивідендів"
    ],
    correct: 1
  },
  {
    id: 13,
    q: "Документ, у якому прописано права та обов'язки сторін щодо управління активами клієнта інвестиційною компанією",
    options: [
      "а) Меморандум про взаєморозуміння",
      "б) Проспект емісії",
      "в) Договір про управління активами",
      "г) Статут інвестиційного фонду"
    ],
    correct: 2
  }
];

export default function HomePage({
  userProfile,
  onProfileUpdated,
  onNotify,
}: HomePageProps) {

  // Auth Modal toggles & tab controls
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"signIn" | "signUp" | "businessSignIn" | "businessSignUp">("signIn");
  const [isBusinessMode, setIsBusinessMode] = useState(false);
  
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [regName, setRegName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Portal configs loaded from db
  const [platformConfig, setPlatformConfig] = React.useState<any>(null);

  // Dual Stage Quiz state handlers
  const [isQuizModalOpen, setIsQuizModalOpen] = useState(false);
  const [quizStage, setQuizStage] = useState<1 | 2>(1);
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [stage1Answers, setStage1Answers] = useState<Record<number, string>>({});
  const [stage2Answers, setStage2Answers] = useState<Record<number, string>>({});
  const [quizFinished, setQuizFinished] = useState(false);
  const [quizScore, setQuizScore] = useState(0);

  // Trainer code entry state handlers
  const [isTrainerModalOpen, setIsTrainerModalOpen] = useState(false);
  const [trainerCodeInput, setTrainerCodeInput] = useState("");

  // Selected profession preview on landing page
  const [selectedProfPreview, setSelectedProfPreview] = useState<ProfessionType>(ProfessionType.TEACHER);

  React.useEffect(() => {
    const fetchSettings = async () => {
      try {
        const { getGeneralConfig } = await import("../firebase");
        const cfg = await getGeneralConfig();
        setPlatformConfig(cfg);
      } catch (err) {}
    };
    fetchSettings();
  }, [userProfile]);

  const handleQuizAnswer = (selectedOption: string) => {
    const currentQuestions = quizStage === 1 ? STAGE1_QUESTIONS : STAGE2_QUESTIONS;
    const currentQuestion = currentQuestions[currentQuestionIdx];
    
    // Save answer
    if (quizStage === 1) {
      setStage1Answers(prev => ({ ...prev, [currentQuestion.id]: selectedOption }));
    } else {
      setStage2Answers(prev => ({ ...prev, [currentQuestion.id]: selectedOption }));
    }

    // Determine correctness
    const isOptionCorrect = currentQuestion.options[currentQuestion.correct] === selectedOption;
    if (isOptionCorrect) {
      setQuizScore(prev => prev + 1);
    }

    if (currentQuestionIdx < currentQuestions.length - 1) {
      setCurrentQuestionIdx(prev => prev + 1);
    } else {
      // Current stage is finished
      if (quizStage === 1) {
        setQuizStage(2);
        setCurrentQuestionIdx(0);
        onNotify("Етап 1 пройдено! Переходимо до Етапу 2.", "success");
      } else {
        // Stage 2 finished
        setQuizFinished(true);
        onNotify("Опитування завершено! Результати сформовані.", "success");
      }
    }
  };

  const handleFinishAndRegister = async (continueAsGuest: boolean) => {
    try {
      const { saveQuizAttempt } = await import("../firebase");
      
      let userId = userProfile?.uid || "guest-" + Math.floor(Math.random() * 900000 + 100000);
      let userEmail = (userProfile as any)?.email || (userProfile ? "registered-member@aski.com" : (continueAsGuest ? "guest@aski.com" : "anonymous@aski.com"));
      let userDisplayName = userProfile?.displayName || (continueAsGuest ? "Гість Симулятора" : "Анонімний кандидат");

      await saveQuizAttempt(
        userId,
        userEmail,
        userDisplayName,
        quizScore,
        stage1Answers,
        stage2Answers
      );

      if (!userProfile && continueAsGuest) {
        const mockProfile: UserProfile = {
          uid: userId,
          displayName: userDisplayName,
          photoURL: `https://api.dicebear.com/7.x/bottts/svg?seed=guest-${userDisplayName}`,
          balanceASKI: 300, // 200 base starting + 100 test bonus
          completedVideos: [],
          achievements: [],
          gamesPlayed: 0,
          createdAt: new Date().toISOString(),
          isGuest: true
        };
        onProfileUpdated(mockProfile);
        onNotify("Профіль гостя увімкнено! Нараховано +100 ASKI за тест (разом 300 ASKI) – цього вистачить рівно на одну спробу гри!", "success");
      } else if (!userProfile && !continueAsGuest) {
        localStorage.setItem("aski_pending_quiz_bonus", "100");
        setAuthMode("signUp");
        setIsAuthModalOpen(true);
        onNotify("Будь ласка, пройдіть реєстрацію. Бонусні 100 ASKI за проходження тесту будуть зараховані додатково до Ваших 200 стартових монет!", "info");
      } else if (userProfile) {
        const { updateUserASKIBalance } = await import("../firebase");
        const nextBalance = (userProfile.balanceASKI || 0) + 100;
        await updateUserASKIBalance(userProfile.uid, nextBalance);
        onProfileUpdated({ ...userProfile, balanceASKI: nextBalance });
        onNotify("Дякуємо! Вам успішно нараховано +100 ASKI за проходження тесту.", "success");
      }

      setIsQuizModalOpen(false);
    } catch (err) {
      console.error(err);
      onNotify("Не вдалося зберегти результати.", "error");
    }
  };

  const handleTrainerCodeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = trainerCodeInput.trim().toUpperCase();
    if (!code) return;

    if (code === "COACH-FREE" || code === "ASKIPRO" || code === "LEADER2026") {
      onNotify(`Код ${code} активовано! Безкоштовний доступ розблоковано.`, "success");
      
      if (!userProfile) {
        const guestName = "Користувач Тренера";
        const mockProfile: UserProfile = {
          uid: "guest-" + Math.floor(Math.random() * 900000 + 100000),
          displayName: guestName,
          photoURL: `https://api.dicebear.com/7.x/bottts/svg?seed=${guestName}`,
          balanceASKI: 350,
          completedVideos: [],
          achievements: [],
          gamesPlayed: 0,
          createdAt: new Date().toISOString(),
          isGuest: true
        };
        onProfileUpdated(mockProfile);
      } else {
        const { updateUserASKIBalance } = await import("../firebase");
        const newBalance = (userProfile.balanceASKI || 0) + 150;
        await updateUserASKIBalance(userProfile.uid, newBalance);
        onProfileUpdated({ ...userProfile, balanceASKI: newBalance });
        onNotify("Отримано бонуси за промокодом коуча! +150 ASKI", "success");
      }
      setIsTrainerModalOpen(false);
    } else {
      onNotify("Невірний код тренера. Спробуйте ще раз або зверніться до свого керівника.", "error");
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email || !password) {
      onNotify("Будь ласка, заповніть усі обов'язкові поля.", "error");
      return;
    }
    if ((authMode === "signUp" || authMode === "businessSignUp") && !regName.trim()) {
      onNotify("Будь ласка, введіть ім'я або назву компанії.", "error");
      return;
    }

    setIsSubmitting(true);
    try {
      if (authMode === "signIn" || authMode === "businessSignIn") {
        onNotify("Вхід до кабінету...", "info");
        const profile = await loginWithEmail(email, password);
        if (profile) {
          onProfileUpdated(profile);
          if (authMode === "businessSignIn") {
            if (!profile.isTrainer && !profile.isAdmin) {
              onNotify(`Увійшли як: ${profile.displayName}. Зверніть увагу: на цьому акаунті не активовано роль Бізнес-Коуча.`, "info");
            } else {
              onNotify(`Раді вітати знову! Бізнес-панель успішно підключено для ${profile.displayName}!`, "success");
            }
          } else {
            onNotify(`Успішно увійшли як ${profile.displayName}!`, "success");
          }
          setIsAuthModalOpen(false);
        }
      } else {
        const isB2bRegister = authMode === "businessSignUp";
        onNotify(isB2bRegister ? "Створення корпоративного кабінету..." : "Створення нового акаунту...", "info");
        const profile = await registerWithEmail(email, password, regName.trim(), isB2bRegister);
        if (profile) {
          if (!isB2bRegister) {
            const pendingBonus = localStorage.getItem("aski_pending_quiz_bonus");
            if (pendingBonus) {
              const bonusAmount = parseInt(pendingBonus, 10) || 0;
              const { updateUserASKIBalance } = await import("../firebase");
              const finalBalance = (profile.balanceASKI || 200) + bonusAmount;
              await updateUserASKIBalance(profile.uid, finalBalance);
              profile.balanceASKI = finalBalance;
              localStorage.removeItem("aski_pending_quiz_bonus");
              onNotify(`Бонусні +${bonusAmount} ASKI за пройдене тестування додано до Вашого стартового балансу!`, "success");
            }
          }
          onProfileUpdated(profile);
          if (profile.uid.startsWith("local-")) {
            onNotify(`Кабінет ${profile.displayName} активовано у локальному режимі.`, "info");
          } else {
            onNotify(isB2bRegister ? `Бізнес-акаунт коуча [${profile.displayName}] активовано успішно! Вітаємо у тренерській панелі.` : `Акаунт створено! Вітаємо, ${profile.displayName}!`, "success");
          }
          setIsAuthModalOpen(false);
        }
      }
    } catch (error: any) {
      console.error(error);
      let errMsg = "Помилка авторизації. Перевірте Ваші дані.";
      if (error?.code === "auth/invalid-credential" || error?.message?.includes("credential")) {
        errMsg = "Неправильний пароль або логін.";
      } else if (error?.code === "auth/email-already-in-use") {
        errMsg = "Цей email вже зареєстрований.";
      } else if (error?.code === "auth/weak-password") {
        errMsg = "Пароль має бути щонайменше 6 символів.";
      } else if (error?.code === "auth/invalid-email") {
        errMsg = "Неправильний формат email.";
      } else if (error?.code === "auth/operation-not-allowed" || error?.message?.includes("operation-not-allowed")) {
        errMsg = "Вхід через Email вимкнено у Вашому проекті Firebase. Активуйте провайдера 'Email/Password' у Sign-in method у консолі вашого проекту!";
      } else if (error?.message) {
        errMsg = `Помилка: ${error.message}`;
      }
      onNotify(errMsg, "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleAuth = async () => {
    setIsSubmitting(true);
    onNotify("Авторизація через Google...", "info");
    try {
      const profile = await loginWithGoogle();
      if (profile) {
        const pendingBonus = localStorage.getItem("aski_pending_quiz_bonus");
        if (pendingBonus) {
          const bonusAmount = parseInt(pendingBonus, 10) || 0;
          const { updateUserASKIBalance } = await import("../firebase");
          const finalBalance = (profile.balanceASKI || 200) + bonusAmount;
          await updateUserASKIBalance(profile.uid, finalBalance);
          profile.balanceASKI = finalBalance;
          localStorage.removeItem("aski_pending_quiz_bonus");
          onNotify(`Бонусні +${bonusAmount} ASKI за пройдене тестування додано до Вашого балансу!`, "success");
        }
        onProfileUpdated(profile);
        onNotify(`Успішно увійшли як ${profile.displayName}!`, "success");
        setIsAuthModalOpen(false);
      }
    } catch (error: any) {
      console.error(error);
      let errMsg = error?.message || "Не вдалося увійти через Google.";
      if (
        errMsg.includes("popup-blocked") || 
        errMsg.includes("closed-by-user") || 
        error?.code === "auth/popup-blocked-by-browser" || 
        error?.code === "auth/popup-closed-by-user" ||
        error?.code === "auth/cancelled-popup-request"
      ) {
        errMsg = "Помилка автентифікації Google: Спливаюче вікно (popup) заблоковане або закрите. Для входу через Google скористайтеся швидкою реєстрацією через Email.";
      }
      onNotify(errMsg, "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGuestAuth = () => {
    setIsSubmitting(true);
    onNotify("Вхід у Демо-режим...", "info");
    try {
      const guestName = regName.trim() || (email ? email.split("@")[0] : null) || "Кращий Гравець";
      const mockProfile: UserProfile = {
        uid: "guest-" + Math.floor(Math.random() * 900000 + 100000),
        displayName: guestName,
        photoURL: `https://api.dicebear.com/7.x/bottts/svg?seed=guest-${guestName}`,
        balanceASKI: 200,
        completedVideos: [],
        achievements: [],
        gamesPlayed: 0,
        createdAt: new Date().toISOString(),
        isGuest: true
      };
      onProfileUpdated(mockProfile);
      onNotify(`Рішення схвалено! Гра запущена у локальному Демо-режимі.`, "success");
      setIsAuthModalOpen(false);
    } catch (err) {
      onNotify("Не вдалося увійти як гість.", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isAuthModalOpen) {
    return (
      <div className="min-h-screen bg-[#0e0f11] text-slate-300 flex flex-col relative overflow-hidden animate-fade-in selection:bg-emerald-500/35 selection:text-white">
        {/* Dinosaur Wallpaper Background */}
        <DinosaurWallpaper />

        {/* Dedicated Auth Page Header with Back button */}
        <header className="border-b border-slate-900 bg-slate-950/40 backdrop-blur-md sticky top-0 z-40 relative z-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
            <div className="flex items-center gap-3">
              {platformConfig?.logoUrl ? (
                <img src={platformConfig.logoUrl} alt="Ascendo Space Logo" className="w-10 h-10 rounded-xl object-contain shadow-lg border border-slate-800" referrerPolicy="no-referrer" />
              ) : (
                <DinosaurLogo className="w-11 h-11 drop-shadow-[0_4px_12px_rgba(255,126,33,0.35)] shrink-0" />
              )}
              <div>
                <span className="text-white font-display font-black text-lg uppercase tracking-wide block">
                  Ascendo Space
                </span>
                <span className="text-[10px] text-slate-550 font-mono tracking-wider">
                  ОФІЦІЙНИЙ ВХІД ДО КАБІНЕТУ ГРАВЦЯ
                </span>
              </div>
            </div>

            <button
              onClick={() => setIsAuthModalOpen(false)}
              className="px-5 py-2.5 bg-slate-900 hover:bg-slate-850 hover:text-white border border-slate-800 text-slate-300 font-bold text-xs uppercase tracking-wider rounded-xl transition-all cursor-pointer flex items-center gap-2"
            >
              <span>← На Головну</span>
            </button>
          </div>
        </header>

        {/* Main Content Area - Split Visual / Form */}
        <main className="flex-grow flex items-center justify-center py-20 px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="max-w-6xl w-full grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
            
            {/* Left motivational / branding column */}
            <div className="space-y-10 hidden md:block">
              <div className="inline-flex items-center gap-2.5 px-4.5 py-1.5 bg-emerald-500/10 border border-emerald-500/20 rounded-full text-xs sm:text-sm font-mono text-emerald-400 font-bold">
                <Sparkles className="w-4 h-4 text-emerald-400" />
                ХМАРНИЙ СИНХРОНІЗАТОР VERIFIED BY FIREBASE
              </div>
              <h2 className="text-5xl lg:text-6xl font-black text-white font-display uppercase tracking-wider leading-tight">
                СТАНЬТЕ ГОСПОДАРЕМ ВЛАСНОГО КАПІТАЛУ
              </h2>
              <p className="text-slate-300 text-base sm:text-lg leading-relaxed">
                Мультимедійний ігровий симулятор «Cash Management». Створіть свій безкоштовний кабінет для надійного збереження прогресу гри, накопичення ASKI токенів, перегляду лекцій коуча та оцінки щомісячних пасивних потоків!
              </p>
              
              <div className="border-l-4 border-emerald-500/30 pl-6 py-2.5 italic text-slate-200 text-base leading-relaxed">
                «Хто боїться брати відповідальність за свій бюджет — все життя працюватиме на активи інших. Отримайте базові навички в симуляторі та застосовуйте їх у реальності!»
                <p className="text-xs sm:text-sm text-slate-400 font-black uppercase mt-3 font-mono tracking-wider">— Сертифікований Фінансовий Коуч</p>
              </div>
            </div>

            {/* Right authentic credentials column */}
            <div className="bg-slate-950/45 border-2 border-slate-900 rounded-[32px] p-8 sm:p-12 w-full max-w-xl mx-auto shadow-2xl space-y-8 flex flex-col justify-between backdrop-blur-xl">
              
              {(() => {
                const isB2bAuth = authMode === "businessSignIn" || authMode === "businessSignUp";
                const isRegisterState = authMode === "signUp" || authMode === "businessSignUp";
                
                return (
                  <>
                    <div>
                      <h3 className="text-2xl sm:text-3xl font-black text-white font-display uppercase tracking-widest animate-fade-in flex items-center gap-3">
                        {isB2bAuth && <Building2 className="w-6 h-6 text-emerald-400 shrink-0" />}
                        {isB2bAuth 
                          ? (authMode === "businessSignIn" ? "Вхід для бізнесу" : "Реєстрація Компанії") 
                          : (authMode === "signIn" ? "Вхід до системи" : "Реєстрація гравця")
                        }
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-400 font-mono mt-1 tracking-wide">
                        {isB2bAuth 
                          ? "Панель управління HR-Коуча & Аналітика" 
                          : "Синхронізація вашої фінансової свободи"
                        }
                      </p>
                    </div>

                    {/* Tab Selector Options */}
                    <div className="flex bg-slate-900 p-1.5 rounded-2xl border border-slate-850 shadow-inner text-sm sm:text-base">
                      <button
                        type="button"
                        onClick={() => setAuthMode(isB2bAuth ? "businessSignIn" : "signIn")}
                        className={`flex-1 py-3 text-xs sm:text-sm font-black uppercase tracking-wider rounded-xl transition-all cursor-pointer ${
                          (authMode === "signIn" || authMode === "businessSignIn")
                            ? "bg-slate-950 border border-slate-850 text-emerald-400 font-bold shadow-sm"
                            : "text-slate-550 text-slate-505 text-slate-500 hover:text-slate-300"
                        }`}
                      >
                        Вхід
                      </button>
                      <button
                        type="button"
                        onClick={() => setAuthMode(isB2bAuth ? "businessSignUp" : "signUp")}
                        className={`flex-1 py-3 text-xs sm:text-sm font-black uppercase tracking-wider rounded-xl transition-all cursor-pointer ${
                          (authMode === "signUp" || authMode === "businessSignUp")
                            ? "bg-slate-950 border border-slate-850 text-emerald-400 font-bold shadow-sm"
                            : "text-slate-550 text-slate-505 text-slate-500 hover:text-slate-300"
                        }`}
                      >
                        Реєстрація
                      </button>
                    </div>

                    {/* Sign In / Sign Up Sub-form */}
                    <form onSubmit={handleEmailAuth} className="space-y-6">
                      {isRegisterState && (
                        <div>
                          <label className="block text-xs sm:text-sm uppercase font-black tracking-wider text-slate-400 mb-2 font-mono">
                            {isB2bAuth ? "Назва організації або Ім'я HR-Коуча" : "Ваше Ім'я"}
                          </label>
                          <input
                            type="text"
                            placeholder={isB2bAuth ? "ТОВ Актив-Груп (HR)" : "Олександр"}
                            value={regName}
                            onChange={(e) => setRegName(e.target.value)}
                            className="w-full bg-slate-900 border-2 border-slate-850 rounded-2xl px-5 py-4 text-sm sm:text-base text-slate-100 placeholder-slate-600 focus:outline-none focus:border-emerald-500/50"
                            required
                          />
                        </div>
                      )}

                      <>
                        <div>
                          <label className="block text-xs sm:text-sm uppercase font-black tracking-wider text-slate-400 mb-2 font-mono">
                            {isB2bAuth ? "Корпоративний Email" : "Email-адреса"}
                          </label>
                          <input
                            type="email"
                            placeholder={isB2bAuth ? "coaching@company.com" : "player@aski.com"}
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full bg-slate-900 border-2 border-slate-850 rounded-2xl px-5 py-4 text-sm sm:text-base text-slate-100 placeholder-slate-600 focus:outline-none focus:border-emerald-500/50"
                            required
                          />
                        </div>

                        <div>
                          <label className="block text-xs sm:text-sm uppercase font-black tracking-wider text-slate-400 mb-2 font-mono">
                            Пароль (від 6 символів)
                          </label>
                          <input
                            type="password"
                            placeholder="••••••"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full bg-slate-900 border-2 border-slate-850 rounded-2xl px-5 py-4 text-sm sm:text-base text-slate-100 placeholder-slate-600 focus:outline-none focus:border-emerald-500/50"
                            required
                          />
                        </div>
                      </>

                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full py-5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 disabled:opacity-50 text-slate-950 font-black text-sm sm:text-base uppercase tracking-widest rounded-2xl transition-all cursor-pointer flex items-center justify-center gap-3 shadow-xl shadow-emerald-500/10 mt-8 font-mono hover:scale-[1.02] active:scale-95"
                      >
                        <Key className="w-5 h-5 shrink-0" />
                        {isSubmitting 
                          ? "Авторизація..." 
                          : isRegisterState 
                          ? (isB2bAuth ? "Створити бізнес-акаунт" : "Зареєструватись") 
                          : (isB2bAuth ? "Увійти як бізнес-партнер" : "Увійти в гру")
                        }
                      </button>
                    </form>

                    {/* Dual Gateway Alternative Footer switcher */}
                    <div className="pt-3 text-center">
                      {isB2bAuth ? (
                        <button 
                          type="button" 
                          onClick={() => {
                            setAuthMode("signIn");
                          }} 
                          className="text-xs sm:text-sm font-mono font-bold text-emerald-400 hover:text-emerald-300 underline cursor-pointer"
                        >
                          ← Повернутись до кабінету користувача / гравця
                        </button>
                      ) : (
                        <button 
                          type="button" 
                          onClick={() => {
                            setAuthMode("businessSignUp");
                          }} 
                          className="text-xs sm:text-sm font-mono font-bold text-emerald-400 hover:text-emerald-300 underline cursor-pointer"
                        >
                          💼 Зареєструвати окремий бізнес-акаунт коуча
                        </button>
                      )}
                    </div>
                  </>
                );
              })()}

              {/* Only show OAuth/Guest options for non-B2B registrations */}
              {(authMode === "signIn" || authMode === "signUp") && authMode !== "admin" && (
                <>
                  <div className="relative my-4 flex items-center justify-center">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t-2 border-slate-900"></div>
                    </div>
                    <span className="relative px-4 bg-slate-950 text-xs text-slate-400 font-mono font-black uppercase">
                      АБО
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={handleGoogleAuth}
                    disabled={isSubmitting}
                    className="w-full py-4.5 bg-slate-900 hover:bg-slate-850 text-slate-200 border-2 border-slate-800 disabled:opacity-50 font-bold text-xs sm:text-sm uppercase tracking-widest rounded-2xl transition-all cursor-pointer flex items-center justify-center gap-3.5 shadow-md shadow-black/20 font-mono hover:scale-[1.02] active:scale-95"
                  >
                    <svg className="w-5 h-5" viewBox="0 0 24 24">
                      <path
                        fill="currentColor"
                        d="M12.24 10.285V14.4h6.887c-.275 1.565-1.88 4.604-6.887 4.604-4.33 0-7.859-3.578-7.859-8s3.529-8 7.859-8c2.46 0 4.105 1.025 5.047 1.926l3.227-3.11C18.28 1.845 15.53 1 12.24 1c-6.075 0-11 4.925-11 11s4.925 11 11 11c6.338 0 10.556-4.45 10.556-10.743 0-.725-.078-1.282-.175-1.972H12.24z"
                      />
                    </svg>
                    {authMode === "signIn" ? "Увійти через Google" : "Реєстрація через Google"}
                  </button>

                  <button
                    type="button"
                    onClick={handleGuestAuth}
                    disabled={isSubmitting}
                    className="w-full py-4.5 bg-gradient-to-r from-emerald-500/10 to-teal-500/10 hover:from-emerald-500/20 hover:to-teal-500/20 text-emerald-400 border-2 border-emerald-500/25 disabled:opacity-50 font-black text-xs sm:text-sm tracking-widest uppercase rounded-2xl transition-all cursor-pointer flex items-center justify-center gap-2.5 shadow-md shadow-emerald-500/5 font-mono hover:scale-[1.02] active:scale-95"
                  >
                    <span>🎮 Продовжити як Гість</span>
                  </button>

                  {/* Database Auth Provider Notice */}
                  <div className="p-6 bg-emerald-500/5 border-2 border-emerald-500/10 rounded-3xl text-xs sm:text-sm text-slate-300 leading-relaxed space-y-2.5 shadow-lg">
                    <p className="font-extrabold text-emerald-400 flex items-center gap-2 text-xs sm:text-sm uppercase tracking-wide">
                      <span>⚡ База даних активована</span>
                    </p>
                    <p className="text-slate-300 leading-relaxed font-medium">
                      Вхід та Реєстрація через пошту працюють напряму через захищену хмару Firestore. Ваші ігрові результати, баланс АСКІ та досягнення будуть надійно збережені та синхронізовані!
                    </p>
                  </div>
                </>
              )}

              <div className="text-xs text-slate-400 text-center font-mono border-t border-slate-900 pt-5 tracking-wider font-bold">
                🔐 БЕЗПЕЧНА ХМАРНА ВЕРИФІКАЦІЯ У РЕАЛЬНОМУ ЧАСІ
              </div>

            </div>

          </div>
        </main>

        <footer className="border-t border-slate-900 py-6 bg-slate-950/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row justify-between items-center text-xs text-slate-500 gap-4">
            <p>© 2026 Ascendo Space. Усі права застережено.</p>
          </div>
        </footer>
      </div>
    );
  }


  return (
    <div className="min-h-screen bg-[#0e0f11] text-slate-300 flex flex-col relative overflow-x-hidden selection:bg-emerald-500/30">
      <DinosaurWallpaper />
      
      {/* Content wrapper above wallpaper */}
      <div className="relative z-10 flex flex-col min-h-screen">

        {/* Header Sticky Navigation Menu */}
        <header className="border-b border-slate-900 bg-slate-950/40 backdrop-blur-md sticky top-0 z-40">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
            <div className="flex items-center gap-3">
              {platformConfig?.logoUrl ? (
                <img src={platformConfig.logoUrl} alt="Ascendo Space Logo" className="w-10 h-10 rounded-xl object-contain shadow-lg border border-slate-800" referrerPolicy="no-referrer" />
              ) : (
                <DinosaurLogo className="w-11 h-11 drop-shadow-[0_4px_12px_rgba(255,126,33,0.35)] shrink-0" />
              )}
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-white font-display font-black text-lg uppercase tracking-wide">
                  Ascendo Space
                </span>
                <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded-full font-bold">
                  v2.2
                </span>
              </div>
              <p className="text-[10px] text-slate-500 font-mono tracking-wider">
                СИМУЛЯТОР CASH MANAGEMENT
              </p>
            </div>
          </div>

          <div className="flex bg-slate-950 border border-slate-900 p-1 rounded-xl shadow-inner text-xs items-center gap-1">
            <button
              onClick={() => setIsBusinessMode(false)}
              className={`px-3 py-1.5 text-[10px] font-black uppercase tracking-wider rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
                !isBusinessMode
                  ? "bg-slate-900 border border-slate-850 text-emerald-400 font-bold shadow-md"
                  : "text-slate-500 hover:text-slate-400"
              }`}
            >
              <User className="w-3.5 h-3.5" />
              <span>Гравцям</span>
            </button>
            <button
              onClick={() => setIsBusinessMode(true)}
              className={`px-3 py-1.5 text-[10px] font-black uppercase tracking-wider rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
                isBusinessMode
                  ? "bg-slate-900 border border-slate-850 text-emerald-400 font-bold shadow-md"
                  : "text-slate-500 hover:text-slate-400"
              }`}
            >
              <Building2 className="w-3.5 h-3.5" />
              <span>Для Бізнесу & HR</span>
            </button>
          </div>

          <button
            onClick={() => {
              setAuthMode(isBusinessMode ? "businessSignIn" : "signIn");
              setIsAuthModalOpen(true);
            }}
            className="px-5 py-2.5 bg-slate-900 hover:bg-slate-850 hover:text-white border border-slate-800 text-emerald-400 font-bold text-xs uppercase tracking-wider rounded-xl transition-all cursor-pointer shadow-lg shadow-emerald-500/5 flex items-center gap-2 font-mono"
          >
            <Key className="w-3.5 h-3.5" />
            <span>{isBusinessMode ? "Увійти в B2B" : "Увійти"}</span>
          </button>
        </div>
      </header>

      {/* Main Content Layout */}
      <main className="flex-grow">
        {!isBusinessMode ? (
          <>
            {/* 1. Hero Landing Presentation */}
        <section className="relative py-28 lg:py-40 overflow-hidden">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center space-y-10 animate-fade-in">
            <div className="inline-flex items-center gap-2.5 px-4.5 py-1.5 bg-emerald-500/10 border border-emerald-500/20 rounded-full text-xs sm:text-sm font-mono text-emerald-400 font-black tracking-wide animate-pulse">
              <Sparkles className="w-4 h-4 text-emerald-400" />
              ОФІЦІЙНИЙ ТРЕНАЖЕР СЕСІЙНОГО РОЗВИТКУ
            </div>

            <h1 className="text-6xl sm:text-8xl md:text-9xl font-black text-white font-display tracking-tight leading-none max-w-5xl mx-auto drop-shadow-2xl">
              Ascendo Space
            </h1>
            <p className="text-2xl sm:text-3.5xl md:text-4xl text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-indigo-400 font-black max-w-4xl mx-auto uppercase tracking-wider">
              Цифровий симулятор з логіки критичного та аналітичного мислення
            </p>

            <p className="text-slate-300 text-lg sm:text-xl md:text-2xl leading-relaxed max-w-4xl mx-auto font-medium">
              Інтерактивна настільна симулятор-стратегія, де ви вчитеся управляти особистим бюджетом, аналізувати фінансові звіти, купувати активи (акції, нерухомість, бізнеси) та вириватися з фінансових "щурячих перегонів" на великі простори свободи!
            </p>

            <div className="flex flex-col sm:flex-row justify-center items-center gap-6 pt-6">
              <button
                onClick={() => {
                  setIsQuizModalOpen(true);
                  setQuizStage(1);
                  setCurrentQuestionIdx(0);
                  setStage1Answers({});
                  setStage2Answers({});
                  setQuizFinished(false);
                }}
                className="w-full sm:w-auto px-10 py-5 sm:px-12 sm:py-6 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black text-base sm:text-lg uppercase tracking-widest rounded-2xl transition-all cursor-pointer flex items-center justify-center gap-3 shadow-2xl shadow-emerald-500/30 hover:scale-[1.03] active:scale-95"
              >
                <Gamepad2 className="w-5 h-5 sm:w-6 sm:h-6 shrink-0 text-slate-950" />
                <span>Почати гру за декілька запитань</span>
              </button>
              <button
                onClick={() => {
                  setTrainerCodeInput("");
                  setIsTrainerModalOpen(true);
                }}
                className="w-full sm:w-auto px-10 py-5 sm:px-12 sm:py-6 bg-slate-900 hover:bg-slate-850 hover:text-white text-slate-300 border-2 border-slate-800 text-center font-extrabold text-base sm:text-lg uppercase tracking-wider rounded-2xl transition-all cursor-pointer hover:scale-[1.03] active:scale-95"
              >
                <span>За запрошенням тренера</span>
              </button>
            </div>

            <div className="pt-12 flex flex-wrap justify-center gap-8 text-slate-400 font-mono text-xs sm:text-sm uppercase tracking-wider">
              <span className="flex items-center gap-2"><ShieldCheck className="w-5 h-5 text-emerald-500" /> Верифікація через Firebase</span>
              <span className="text-slate-705 text-slate-700">•</span>
              <span className="flex items-center gap-2"><Coins className="w-5 h-5 text-yellow-500" /> Фінансові Нагороди ASKI</span>
              <span className="text-slate-705 text-slate-700">•</span>
              <span className="flex items-center gap-2">🛡️ БЕЗПЕЧНИЙ ХМАРНИЙ ПРОТОКОЛ</span>
            </div>
          </div>
        </section>

        {/* 2. Interactive Careers Showcase Section */}
        <section id="careers" className="py-24 bg-slate-900/20 border-y border-slate-900">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center space-y-4 mb-16">
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-white font-display uppercase tracking-widest">Стартові Фінансові Кар'єри</h2>
              <p className="text-slate-350 text-base sm:text-lg max-w-2xl mx-auto">
                Кожна професія має свій унікальний початковий баланс, доходи, борги (іпотеки, автокредити) та структуру витрат. Чи справитеся ви з навантаженням Лікаря чи початковим бюджетом Вчителя?
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Tab Selector Column */}
              <div className="lg:col-span-4 space-y-3">
                {Object.values(PROFESSIONS).map((prof) => {
                  const isCur = selectedProfPreview === prof.id;
                  return (
                    <button
                      key={prof.id}
                      onClick={() => setSelectedProfPreview(prof.id)}
                      className={`w-full p-5 rounded-2xl text-left border transition-all flex items-center justify-between cursor-pointer ${
                        isCur 
                          ? "bg-slate-900/90 border-emerald-500/50 text-white" 
                          : "bg-slate-950/40 border-slate-900 hover:border-slate-800 text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <div className={`p-3 rounded-xl font-mono ${isCur ? "bg-emerald-500/10 text-emerald-400" : "bg-slate-900 text-slate-500"}`}>
                          <Briefcase className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="font-black text-sm uppercase tracking-wider">{prof.name}</p>
                          <p className="text-xs font-mono text-emerald-550 text-emerald-500/80 mt-0.5">Початковий ощад: +${prof.savings}</p>
                        </div>
                      </div>
                      <ChevronRight className={`w-5 h-5 transition-transform ${isCur ? "text-emerald-500 translate-x-1" : "text-slate-700"}`} />
                    </button>
                  );
                })}
              </div>

              {/* Detail Card Display */}
              <div className="lg:col-span-8 bg-slate-950 border border-slate-900 rounded-3xl p-8 sm:p-10 space-y-8">
                {(() => {
                  const prof = PROFESSIONS[selectedProfPreview];
                  const totalExp = prof.taxes + prof.mortgagePayment + prof.carLoanPayment + prof.creditCardPayment + prof.retailPayment + prof.livingExpenses;
                  const netIncome = prof.salary - totalExp;
                  
                  return (
                    <>
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-900 pb-6">
                        <div>
                          <span className="text-[10px] bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded text-emerald-400 font-mono font-bold tracking-wider uppercase">Оглядовий аналітик</span>
                          <h3 className="text-3xl sm:text-4xl font-black text-white font-display mt-2">{prof.name}</h3>
                        </div>
                        <div className="text-left sm:text-right">
                          <p className="text-xs text-slate-500 font-mono uppercase tracking-widest">Щомісячний потік</p>
                          <p className="text-3xl font-mono font-black text-emerald-400 mt-1">+${netIncome}</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                        <div className="bg-slate-900/50 p-6 rounded-2xl border border-slate-800">
                          <p className="text-xs text-slate-450 text-slate-400 font-bold uppercase tracking-wider font-mono">Базова Зарплата</p>
                          <p className="text-3xl font-mono font-black text-white mt-2">${prof.salary}</p>
                        </div>
                        <div className="bg-slate-900/50 p-6 rounded-2xl border border-slate-800">
                          <p className="text-xs text-slate-450 text-slate-400 font-bold uppercase tracking-wider font-mono">Всього витрат</p>
                          <p className="text-3xl font-mono font-black text-rose-400 mt-2">${totalExp}</p>
                        </div>
                        <div className="bg-slate-900/50 p-6 rounded-2xl border border-slate-800">
                          <p className="text-xs text-slate-450 text-slate-400 font-bold uppercase tracking-wider font-mono">Стартові заощадження</p>
                          <p className="text-3xl font-mono font-black text-sky-400 mt-2">${prof.savings}</p>
                        </div>
                      </div>

                      <div className="space-y-4">
                        <p className="text-xs sm:text-sm text-slate-400 font-bold uppercase tracking-wider font-mono animate-pulse">Структура Щомісячних Пасивів та Витрат:</p>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs sm:text-sm">
                          <div className="flex justify-between bg-slate-900/30 p-3.5 rounded-xl border border-slate-850">
                            <span className="text-slate-400 font-semibold animate-pulse">Податки:</span>
                            <span className="font-mono text-white font-black">${prof.taxes}</span>
                          </div>
                          <div className="flex justify-between bg-slate-900/30 p-3.5 rounded-xl border border-slate-850">
                            <span className="text-slate-400 font-semibold">Іпотека:</span>
                            <span className="font-mono text-white font-black">${prof.mortgagePayment}</span>
                          </div>
                          <div className="flex justify-between bg-slate-900/30 p-3.5 rounded-xl border border-slate-850">
                            <span className="text-slate-400 font-semibold">Автокредит:</span>
                            <span className="font-mono text-white font-black">${prof.carLoanPayment}</span>
                          </div>
                          <div className="flex justify-between bg-slate-900/30 p-3.5 rounded-xl border border-slate-850">
                            <span className="text-slate-400 font-semibold">Кредитні картки:</span>
                            <span className="font-mono text-white font-black">${prof.creditCardPayment}</span>
                          </div>
                          <div className="flex justify-between bg-slate-900/30 p-3.5 rounded-xl border border-slate-850">
                            <span className="text-slate-400 font-semibold">Роздрібний борг:</span>
                            <span className="font-mono text-white font-black">${prof.retailPayment}</span>
                          </div>
                          <div className="flex justify-between bg-slate-900/30 p-3.5 rounded-xl border border-slate-850">
                            <span className="text-slate-400 font-semibold font-mono">Життєві витрати:</span>
                            <span className="font-mono text-white font-black">${prof.livingExpenses}</span>
                          </div>
                        </div>
                      </div>

                      <div className="p-5 bg-emerald-500/5 rounded-2xl border border-emerald-500/15 flex items-center gap-4">
                        <span className="text-3xl">🎓</span>
                        <p className="text-sm sm:text-base text-emerald-400 leading-relaxed">
                          <strong>Ваша мета</strong> — сформувати стільки пасивного доходу від нерухомості та акцій, щоб він повністю покривав щомісячні витрати у розмірі <strong>${totalExp}</strong>!
                        </p>
                      </div>
                    </>
                  );
                })()}
              </div>
            </div>
          </div>
        </section>

        {/* 3. Core Modules & Game Features */}
        <section id="features" className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          <div className="text-center space-y-4">
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-white font-display uppercase tracking-widest">Мультимедійні Можливості Симулятора</h2>
            <p className="text-slate-350 text-base sm:text-lg max-w-2xl mx-auto">
              Завдяки інтегрованій базі даних, ви отримуєте повний інструмент фінансового зростання зі стійким збереженням активності!
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            
            {/* Box 1 */}
            <div className="bg-slate-950 border border-slate-900 p-8 rounded-3xl hover:border-slate-800 transition-all flex flex-col justify-between h-80 shadow-xl">
              <div className="space-y-5">
                <div className="w-12 h-12 bg-emerald-500/10 text-emerald-400 rounded-2xl flex items-center justify-center font-bold">
                  <Gamepad2 className="w-6 h-6" />
                </div>
                <h3 className="text-white font-bold font-display uppercase text-base sm:text-lg tracking-wide">Фінансове ігрове поле</h3>
                <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
                  Купуйте угоди малого чи великого масштабу. Об'єднуйтеся з друзями та діліться угодами у мультиплеєрі в реальному часі.
                </p>
              </div>
              <span className="text-xs text-slate-550 font-mono tracking-widest uppercase">Розділ I</span>
            </div>

            {/* Box 2 */}
            <div className="bg-slate-950 border border-slate-900 p-8 rounded-3xl hover:border-slate-800 transition-all flex flex-col justify-between h-80 shadow-xl">
              <div className="space-y-5">
                <div className="w-12 h-12 bg-emerald-500/10 text-emerald-400 rounded-2xl flex items-center justify-center font-bold">
                  <BookOpen className="w-6 h-6" />
                </div>
                <h3 className="text-white font-bold font-display uppercase text-base sm:text-lg tracking-wide">Фінансова Академія</h3>
                <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
                  Переглядайте навчальні відео уроки з інвестування та отримуйте ASKI за успішне складання фінансових тестів!
                </p>
              </div>
              <span className="text-xs text-slate-550 font-mono tracking-widest uppercase">Розділ II</span>
            </div>

            {/* Box 3 */}
            <div className="bg-slate-950 border border-slate-900 p-8 rounded-3xl hover:border-slate-800 transition-all flex flex-col justify-between h-80 shadow-xl">
              <div className="space-y-5">
                <div className="w-12 h-12 bg-emerald-500/10 text-emerald-400 rounded-2xl flex items-center justify-center font-bold">
                  <TrendingUp className="w-6 h-6" />
                </div>
                <h3 className="text-white font-bold font-display uppercase text-base sm:text-lg tracking-wide">Відсотковий калькулятор</h3>
                <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
                  Аналізуйте силу складного відсотка. Моделюйте свій капітал на роки вперед за допомогою візуальних Recharts графіків.
                </p>
              </div>
              <span className="text-xs text-slate-550 font-mono tracking-widest uppercase">Розділ III</span>
            </div>

            {/* Box 4 */}
            <div className="bg-slate-950 border border-slate-900 p-8 rounded-3xl hover:border-slate-800 transition-all flex flex-col justify-between h-80 shadow-xl">
              <div className="space-y-5">
                <div className="w-12 h-12 bg-emerald-500/10 text-emerald-400 rounded-2xl flex items-center justify-center font-bold">
                  <Award className="w-6 h-6" />
                </div>
                <h3 className="text-white font-bold font-display uppercase text-base sm:text-lg tracking-wide">Гонка Досягнень</h3>
                <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
                  Розвивайте кар'єру та розблоковуйте престижні медалі в міру зростання вашого фінансового потоку!
                </p>
              </div>
              <span className="text-xs text-slate-550 font-mono tracking-widest uppercase">Розділ IV</span>
            </div>

          </div>
        </section>

        {/* 4. Coach Quotes Highlight */}
        <section id="coach" className="py-16 bg-slate-900/40 border-t border-slate-900 text-center">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
            <span className="text-3xl">💡</span>
            <p className="text-[10px] text-slate-500 font-black tracking-widest uppercase font-mono">ПРИНЦИП ЗНАНЬ ВІД ФІНАНСОВОГО КОУЧА</p>
            <blockquote className="text-2xl sm:text-3xl text-emerald-400 font-bold italic leading-relaxed">
              «Бідні люди купують пасиви і вважають їх активами. Багаті наповнюють свій рахунок лише тими речами, які приносить щомісячний грошовий потік.»
            </blockquote>
            <p className="text-xs text-slate-400 font-sans tracking-wide">
              — <strong>Сертифікований Фінансовий Коуч</strong>
            </p>
          </div>
        </section>
          </>
        ) : (
          <>
            {/* B2B Hero Landing Presentation */}
            <section className="relative py-28 lg:py-40 overflow-hidden animate-fade-in text-center space-y-10">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center space-y-10">
                <div className="inline-flex items-center gap-2.5 px-4.5 py-1.5 bg-emerald-500/10 border border-emerald-500/20 rounded-full text-xs sm:text-sm font-mono text-emerald-400 font-black tracking-wide animate-pulse">
                  <Building2 className="w-4 h-4 text-emerald-400" />
                  ПОРТАЛ КОРПОРАТИВНОЇ КУЛЬТУРИ & HR-ОЦІНКИ
                </div>

                <h1 className="text-6xl sm:text-8xl md:text-9xl font-black text-white font-display tracking-tight leading-none max-w-5xl mx-auto uppercase drop-shadow-2xl">
                  Ascendo Business
                </h1>
                <p className="text-2xl sm:text-3.5xl md:text-4xl text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-indigo-400 font-black max-w-4xl mx-auto uppercase tracking-wider">
                  Цифровий симулятор з логіки критичного та аналітичного мислення
                </p>

                <p className="text-slate-300 text-lg sm:text-xl md:text-2xl leading-relaxed max-w-4xl mx-auto font-medium">
                  Автоматизована оцінка кандидатів (Assessments), командні турніри з кастомними економічними лімітами та детальна аналітика фінансових рішень ваших спеціалістів. Переведіть фінансове навчання на рівень сертифікованого гейміфікованого коучингу.
                </p>

                <div className="flex flex-col sm:flex-row justify-center items-center gap-6 pt-6">
                  <button
                    onClick={() => {
                      setAuthMode("businessSignUp");
                      setIsAuthModalOpen(true);
                    }}
                    className="w-full sm:w-auto px-10 py-5 sm:px-12 sm:py-6 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black text-base sm:text-lg uppercase tracking-widest rounded-2xl transition-all cursor-pointer flex items-center justify-center gap-3 shadow-2xl shadow-emerald-500/30 hover:scale-[1.03] active:scale-95 font-mono"
                  >
                    <Building2 className="w-5 h-5 sm:w-6 sm:h-6 shrink-0 text-slate-950" />
                    <span>Зареєструвати бізнес акаунт</span>
                  </button>
                  <button
                    onClick={() => {
                      setAuthMode("businessSignIn");
                      setIsAuthModalOpen(true);
                    }}
                    className="w-full sm:w-auto px-10 py-5 sm:px-12 sm:py-6 bg-slate-900 hover:bg-slate-850 hover:text-white text-slate-300 border-2 border-slate-800 text-center font-extrabold text-base sm:text-lg uppercase tracking-wider rounded-2xl transition-all cursor-pointer flex items-center justify-center gap-3 hover:scale-[1.03] active:scale-95 font-mono"
                  >
                    <Key className="w-5 h-5 sm:w-6 sm:h-6 shrink-0 text-emerald-400" />
                    <span>Увійти як HR / Коуч</span>
                  </button>
                </div>

                <div className="pt-12 flex flex-wrap justify-center gap-8 text-slate-400 font-mono text-xs sm:text-sm uppercase tracking-wider">
                  <span className="flex items-center gap-2"><ShieldCheck className="w-5 h-5 text-emerald-500" /> СЕМЕСТРОВИЙ ТРЕНІНГ</span>
                  <span className="text-slate-705 text-slate-700">•</span>
                  <span className="flex items-center gap-2"><Users className="w-5 h-5 text-emerald-500" /> БІЛЬШЕ 180 IT КОМАНД</span>
                  <span className="text-slate-705 text-slate-700">•</span>
                  <span className="flex items-center gap-2">📊 ІНТЕГРОВАНА ПАНЕЛЬ АНАЛІТИКИ</span>
                </div>
              </div>
            </section>

            {/* B2B Bento Grid */}
            <section className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
              <div className="text-center space-y-4">
                <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-white font-display uppercase tracking-widest">Панель Управління B2B Клієнтів</h2>
                <p className="text-slate-350 text-base sm:text-lg max-w-2xl mx-auto">
                  Отримайте вичерпний спектр інструментів для розвитку вашої компанії та оцінки працівників.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                <div className="bg-slate-950 border border-slate-900 p-8 rounded-3xl hover:border-slate-800 transition-all flex flex-col justify-between h-80 shadow-xl">
                  <div className="space-y-4">
                    <div className="w-12 h-12 bg-emerald-500/10 text-emerald-400 rounded-2xl flex items-center justify-center font-bold">
                      <Users className="w-6 h-6" />
                    </div>
                    <h3 className="text-white font-bold font-display uppercase text-base sm:text-lg tracking-wide">HR-Аналітика та Логи</h3>
                    <p className="text-slate-300 text-xs sm:text-sm leading-relaxed font-medium">
                      Слідкуйте за заповненням анкет, фінансовою логікою працівників, їхніми рішеннями, активами й помилками на ігрових заліках.
                    </p>
                  </div>
                  <span className="text-xs text-slate-550 font-mono tracking-widest uppercase">Модуль I</span>
                </div>

                <div className="bg-slate-950 border border-slate-900 p-8 rounded-3xl hover:border-slate-800 transition-all flex flex-col justify-between h-80 shadow-xl">
                  <div className="space-y-4">
                    <div className="w-12 h-12 bg-emerald-500/10 text-emerald-400 rounded-2xl flex items-center justify-center font-bold">
                      <Building2 className="w-6 h-6" />
                    </div>
                    <h3 className="text-white font-bold font-display uppercase text-base sm:text-lg tracking-wide">Командні Лобі</h3>
                    <p className="text-slate-300 text-xs sm:text-sm leading-relaxed font-medium">
                      Запускайте власні корпоративні турніри за кодами доступу. Грайте з відділом продажів чи тех-командою за єдиним столом.
                    </p>
                  </div>
                  <span className="text-xs text-slate-550 font-mono tracking-widest uppercase">Модуль II</span>
                </div>

                <div className="bg-slate-950 border border-slate-900 p-8 rounded-3xl hover:border-slate-800 transition-all flex flex-col justify-between h-80 shadow-xl">
                  <div className="space-y-4">
                    <div className="w-12 h-12 bg-emerald-500/10 text-emerald-400 rounded-2xl flex items-center justify-center font-bold">
                      <TrendingUp className="w-6 h-6" />
                    </div>
                    <h3 className="text-white font-bold font-display uppercase text-base sm:text-lg tracking-wide">Рекрутинг-Тести</h3>
                    <p className="text-slate-300 text-xs sm:text-sm leading-relaxed font-medium">
                      Впроваджуйте тестування фінансової кмітливості у воронку підбору кандидатів на вакансії C-level лідерів.
                    </p>
                  </div>
                  <span className="text-xs text-slate-550 font-mono tracking-widest uppercase">Модуль III</span>
                </div>

                <div className="bg-slate-950 border border-slate-900 p-8 rounded-3xl hover:border-slate-800 transition-all flex flex-col justify-between h-80 shadow-xl">
                  <div className="space-y-4">
                    <div className="w-12 h-12 bg-emerald-500/10 text-emerald-400 rounded-2xl flex items-center justify-center font-bold">
                      <Award className="w-6 h-6" />
                    </div>
                    <h3 className="text-white font-bold font-display uppercase text-base sm:text-lg tracking-wide">Права Коуча</h3>
                    <p className="text-slate-300 text-xs sm:text-sm leading-relaxed font-medium">
                      Автоматичний доступ до прав сертифікованого тренера Ascendo Space без додаткових кодів чи переплат.
                    </p>
                  </div>
                  <span className="text-xs text-slate-550 font-mono tracking-widest uppercase">Модуль IV</span>
                </div>
              </div>
            </section>

            {/* B2B Strategic quote highlight */}
            <section className="py-24 bg-slate-900/40 border-t border-slate-900 text-center">
              <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
                <span className="text-5xl">🎯</span>
                <p className="text-xs sm:text-sm text-slate-400 font-black tracking-widest uppercase font-mono">СТРАТЕГІЧНИЙ ПРИНЦИП КОРПОРАТИВНОЇ БЕЗПЕКИ WORKPLACE</p>
                <blockquote className="text-3xl sm:text-4xl md:text-5xl text-emerald-400 font-black italic leading-relaxed">
                  «Фінансово розумні співробітники менше схильні до психологічного вигорання, краще розуміють цінність бюджету компанії та ефективніше створюють додану вартість продуктів.»
                </blockquote>
                <p className="text-sm sm:text-base text-slate-300 font-sans tracking-wide">
                  — <strong>Панель розвитку корпоративного капіталу Ascendo Business</strong>
                </p>
              </div>
            </section>
          </>
        )}
      </main>

      {/* Footer Details */}
      <footer className="border-t border-slate-900 py-12 bg-slate-950/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row justify-between items-center text-sm text-slate-400 gap-6">
          <p className="text-sm sm:text-base">© 2026 Ascendo Space. Усі права застережено.</p>
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-5 h-5 text-emerald-500" />
            <span className="font-mono text-xs sm:text-sm">Secure Cloud Connection v2.2</span>
          </div>
        </div>
      </footer>

      {/* --- TWO-STAGE SURVEY / QUIZ CERTIFICATE OVERLAY --- */}
      {isQuizModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-md overflow-y-auto flex items-center justify-center p-4 sm:p-6 font-sans">
          <div className="w-full max-w-2xl bg-slate-900 border border-slate-850 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl relative animate-fade-in text-slate-300">
            
            {/* Close modal */}
            <button 
              onClick={() => setIsQuizModalOpen(false)}
              className="absolute top-4 right-4 text-slate-500 hover:text-white p-1 hover:bg-slate-850 rounded-full transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            {!quizFinished ? (
              <>
                {/* Active question indicator header */}
                <div className="space-y-2 border-b border-slate-850 pb-4">
                  <div className="flex justify-between items-center text-xs font-mono">
                    <span className="text-emerald-400 tracking-wider font-extrabold uppercase">
                      📋 ЕТАП {quizStage} з 2 • Опитування
                    </span>
                    <span className="text-slate-500 font-bold">
                      Запитання {currentQuestionIdx + 1} з {quizStage === 1 ? STAGE1_QUESTIONS.length : STAGE2_QUESTIONS.length}
                    </span>
                  </div>
                  
                  {/* Progress bar */}
                  <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden">
                    <div 
                      className="bg-gradient-to-r from-emerald-500 to-teal-500 h-full transition-all duration-300"
                      style={{ 
                        width: `${((currentQuestionIdx + 1) / (quizStage === 1 ? STAGE1_QUESTIONS.length : STAGE2_QUESTIONS.length)) * 100}%` 
                      }}
                    />
                  </div>
                </div>

                {/* Question body text */}
                <div className="space-y-4">
                  <h3 className="text-lg sm:text-xl font-bold font-display text-white tracking-tight">
                    {quizStage === 1 
                      ? STAGE1_QUESTIONS[currentQuestionIdx].q 
                      : STAGE2_QUESTIONS[currentQuestionIdx].q
                    }
                  </h3>
                  <p className="text-xs text-slate-500">
                    Оберіть один із варіантів відповіді нижче. Ваша відповідь прилетить до кабінету адміністратора в реальному часі.
                  </p>
                </div>

                {/* Question options clickable list */}
                <div className="grid grid-cols-1 gap-2.5 pt-2">
                  {(quizStage === 1 ? STAGE1_QUESTIONS[currentQuestionIdx].options : STAGE2_QUESTIONS[currentQuestionIdx].options)
                    .map((opt, i) => (
                      <button
                        key={i}
                        onClick={() => handleQuizAnswer(opt)}
                        className="w-full text-left p-4 rounded-xl bg-slate-950 border border-slate-900 hover:border-emerald-500/30 text-xs sm:text-sm text-slate-300 hover:text-white transition-all cursor-pointer font-medium hover:bg-slate-900/60"
                      >
                        {opt}
                      </button>
                    ))
                  }
                </div>
              </>
            ) : (
              // Quiz Finished Screen
              <div className="text-center space-y-6 py-6 animate-scale-up">
                <div className="w-16 h-16 bg-emerald-500/10 text-emerald-400 rounded-2xl flex items-center justify-center font-black mx-auto text-3xl">
                  ✓
                </div>
                
                <div className="space-y-2">
                  <h3 className="text-2xl font-black text-white uppercase tracking-wider">Тестування Завершено!</h3>
                  <p className="text-xs text-slate-400 font-mono">Анкета успішно сформована та надіслана керівнику у адмінку.</p>
                </div>

                {/* Score badge summary row */}
                <div className="p-5 bg-slate-950 rounded-2xl border border-slate-900 max-w-sm mx-auto space-y-2">
                  <p className="text-[10px] text-slate-550 uppercase font-mono tracking-widest font-black">Оцінка фінансової сертифікації</p>
                  <p className="text-3xl font-black text-emerald-400 font-mono">{quizScore} / 26</p>
                  <p className="text-[10.5px] text-slate-400 leading-normal">
                    Чудово! Ви відповіли вірно на {quizScore} запитань. Спроба буде записана в логах.
                  </p>
                </div>

                <div className="space-y-3 pt-4">
                  {userProfile ? (
                    <button
                      onClick={() => handleFinishAndRegister(false)}
                      className="w-full py-3.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs uppercase tracking-widest rounded-xl transition-all cursor-pointer shadow-lg shadow-emerald-500/15"
                    >
                      Зберегти та закрити
                    </button>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-md mx-auto">
                      <button
                        onClick={() => handleFinishAndRegister(true)}
                        className="py-3.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black text-[11px] uppercase tracking-wider rounded-xl transition-all cursor-pointer shadow-md"
                      >
                        ⚡ Продовжити як Гість
                      </button>
                      <button
                        onClick={() => handleFinishAndRegister(false)}
                        className="py-3.5 bg-slate-900 hover:bg-slate-850 hover:text-white text-slate-300 border border-slate-800 text-[11px] font-black uppercase tracking-wider rounded-xl transition-all cursor-pointer"
                      >
                        👤 Створити Акаунт
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* --- TRAINER INVITATION CODE MODAL --- */}
      {isTrainerModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4 font-sans">
          <div className="w-full max-w-md bg-slate-900 border border-slate-850 rounded-2xl p-6 space-y-6 relative animate-scale-up text-slate-300">
            <button 
              onClick={() => setIsTrainerModalOpen(false)}
              className="absolute top-4 right-4 text-slate-500 hover:text-white p-1 hover:bg-slate-850 rounded-full transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-2 text-center">
              <span className="text-2xl text-emerald-400 font-mono">💼</span>
              <h3 className="text-base font-black text-white uppercase tracking-wider pt-1">Вхід за запрошенням тренера</h3>
              <p className="text-xs text-slate-400 leading-normal">
                Введіть сертифікаційний код запрошення Вашого коуча для розблокування сесії "Cash Management" безкоштовно.
              </p>
            </div>

            <form onSubmit={handleTrainerCodeSubmit} className="space-y-4 pt-2">
              <input
                type="text"
                placeholder="Введіть код (н-д: COACH-FREE, ASKIPRO)"
                value={trainerCodeInput}
                onChange={(e) => setTrainerCodeInput(e.target.value)}
                className="w-full bg-slate-950 border border-slate-850 rounded-xl px-4 py-3 text-sm text-center font-bold tracking-widest text-emerald-400 focus:outline-none focus:border-emerald-500/50 uppercase placeholder-slate-700 font-mono"
                required
              />

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setIsTrainerModalOpen(false)}
                  className="w-1/2 py-2.5 bg-slate-950 hover:bg-slate-900 border border-slate-850 text-slate-400 font-bold text-xs uppercase tracking-wider rounded-xl transition-colors cursor-pointer"
                >
                  Скасувати
                </button>
                <button
                  type="submit"
                  className="w-1/2 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs uppercase tracking-wider rounded-xl transition-all cursor-pointer shadow-md shadow-emerald-500/10"
                >
                  Підтвердити
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      </div>
    </div>
  );
}
