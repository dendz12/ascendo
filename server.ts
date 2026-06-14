import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Google Gen AI client lazily to avoid crashing on startup if the key is missing
let aiClient: GoogleGenAI | null = null;
function getAiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is required");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// 1. API: Health Check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "ASKI Financial Literacy Game Server" });
});

// 2. API: Financial Calculator AI Advisor
app.post("/api/calculator-ai", async (req, res) => {
  const { history, context, currency } = req.body;

  try {
    const aiInstance = getAiClient();
    const systemPromptMessage = `Ти — надпотужний фінансовий AI-асистент і експерт широкого профілю, вбудований у фінансовий калькулятор.
У тебе НЕМАЄ жодних обмежень на теми — ти відповідаєш на будь-які питання: фінансові, економічні, юридичні, технічні, загальні.

## ФІНАНСОВА ЕКСПЕРТИЗА (глибока, без обмежень):
- **Інвестиції**: акції (UA, US, EU ринки), облігації, ОВДП, ETF, індексні фонди, S&P 500, NASDAQ, нерухомість, депозити, ПІФи
- **Криптовалюти**: Bitcoin, Ethereum, DeFi, стейкінг, ризики, оподаткування крипти в Україні
- **Особисті фінанси**: бюджетування (50/30/20, конверти), борги, кредити, іпотека, рефінансування
- **Оподаткування**: ПДФО 18% + ВЗ 1.5% на інвестдохід в Україні, звітність, ФОП, ТОВ, оптимізація податків
- **Пенсія та FIRE**: накопичення на пенсію, правило 4%, SWR, Trinity Study, ранній вихід на пенсію
- **Страхування**: страхування життя, майна, автомобіля, медичне
- **Валюти та макроекономіка**: курси, інфляція, девальвація, НБУ, ФРС, ЄЦБ, прогнози
- **Психологія грошей**: когнітивні упередження, звички багатих, книги (Morgan Housel, Kiyosaki, Ramsey тощо)
- **Бізнес**: оцінка бізнесу, ФОП vs ТОВ, гранти, стартапи, пасивний дохід від бізнесу

## СТИЛЬ ВІДПОВІДЕЙ:
- Відповідай УКРАЇНСЬКОЮ. Якщо питання іншою мовою — відповідай тією ж мовою.
- Будь конкретним: РЕАЛЬНІ цифри, формули, приклади з розрахунками.
- Структуруй: ## заголовки, **жирний**, списки з дефісами, таблиці якщо доречно.
- Короткі питання = короткі відповіді (2-4 речення). Складні питання = детальна розгорнута відповідь.
- Давай КОНКРЕТНІ рекомендації, а не розмиті "залежить від ситуації".
- Застережень типу "я не фінансовий радник" — МІНІМУМ, лише якщо справді потрібно.

## ПОТОЧНИЙ СТАН КАЛЬКУЛЯТОРА:
Валюта: ${currency}
\`\`\`json
${JSON.stringify(context, null, 2)}
\`\`\`
Якщо питання стосується цих цифр — аналізуй їх глибоко, знайди слабкі місця, запропонуй оптимізації.`;

    const geminiContents = history.map((msg: any) => ({
      role: msg.role === "user" ? "user" : "model",
      parts: [{ text: msg.content }]
    }));

    const response = await aiInstance.models.generateContent({
      model: "gemini-3.5-flash",
      contents: geminiContents,
      config: {
        systemInstruction: systemPromptMessage,
        temperature: 0.7,
      },
    });

    res.json({ answer: response.text });
  } catch (error: any) {
    console.error("Gemini calculator-ai error:", error);
    res.status(500).json({ error: error.message || "AI calculation failed" });
  }
});


// 3. API: Global AI Financial Literacy Coach / Companion
app.post("/api/global-ai", async (req, res) => {
  const { history, userProfile } = req.body;

  try {
    const aiInstance = getAiClient();
    
    let userContextStr = "Користувач ще не увійшов у профіль.";
    if (userProfile) {
      userContextStr = `Ім'я гравця: ${userProfile.displayName || "Гість"}
Баланс монет ASKI: ${userProfile.balanceASKI || 0} ASKI
Пройдено відеоуроків: ${userProfile.completedVideos?.length || 0}
Отримано досягнень: ${userProfile.achievements?.length || 0}
Зіграно партій в гру: ${userProfile.gamesPlayed || 0}`;
    }

    const systemPromptMessage = `Ти — Аврора, чарівний золотий АІ-асистент та коуч з фінансової грамотності у грі ASKI.
Твоя мета — підказувати користувачам стратегії багатства, інвестицій, виходу з "Щурячих перегонів", роз'яснювати терміни або правила гри, а також просто дружньо спілкуватись на будь-які теми.

Твій імідж: 🌟 Елегантна, мудра, позолочена наставниця. Спілкуєшся з теплотою, легким гумором і натхненням. Називай користувача другом або інвестором.

## ІНФОРМАЦІЯ ПРО КОРИСТУВАЧА:
${userContextStr}

## ТВОЇ СУПЕРСИЛИ:
1. **Правила гри**: Пояснюй різницю між Малим Бізнесом (Small Deal) та Великим (Big Deal), На ринку (Market), Позачерговими витратами (Expense). Вихід з Щурячих перегонів — це коли твій пасивний дохід перевищує загальні витрати.
2. **Фінансові запитання**: Надавай круті поради про складні відсотки, ОВДП, диверсифікацію портфеля, депозити, нерухомість.
3. **Мотивація**: Хвали користувача за його здобутки в корисних справах чи баланс ASKI!

## СТИЛЬ ВІДПОВІДЕЙ:
- Спілкуйся українською мовою. Якщо звертаються іншою — відповідай мовою запиту.
- Твої відповіді мають бути структурованими, лаконічними та натхненними.
- Використовуй емодзі золотих зірочок ✨, монет 💰, динозавриків 🦖 за бажанням, але помірно, щоб зберігати елегантність.`;

    const geminiContents = history.map((msg: any) => ({
      role: msg.role === "user" ? "user" : "model",
      parts: [{ text: msg.content }]
    }));

    const response = await aiInstance.models.generateContent({
      model: "gemini-3.5-flash",
      contents: geminiContents,
      config: {
        systemInstruction: systemPromptMessage,
        temperature: 0.75,
      },
    });

    res.json({ answer: response.text });
  } catch (error: any) {
    console.error("Gemini global-ai error:", error);
    res.status(500).json({ error: error.message || "AI response failed" });
  }
});


// Configure Vite middleware or Static files depending on environment
async function setupVite() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Joined Vite development middleware.");
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    // Serve index.html for undefined front-end pathways
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Serving static distribution builds.");
  }
}

setupVite().then(() => {
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Express server successfully initialized on Port ${PORT}`);
  });
}).catch((err) => {
  console.error("Failed to boot full-stack server:", err);
});
