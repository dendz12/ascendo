import React, { useState } from "react";
import { UserProfile } from "../types";
import { Coins, Key, Lock, Unlock, Sparkles, HelpCircle, GraduationCap, Calculator } from "lucide-react";
import { doc, updateDoc } from "firebase/firestore";
import { db } from "../firebase";

interface GameGateProps {
  userProfile: UserProfile | null;
  onUnlock: () => void;
  onNotify: (message: string, type: "success" | "error" | "info") => void;
  setActiveTab: (tab: "home" | "game" | "budget" | "calc" | "academy") => void;
  onDeductAski: (amount: number) => Promise<boolean>;
}

const ACCEPTED_CODES = ["ASKI2026", "ASCENDO2026", "ІРИНА_АНЖЕЛІКА", "ФІНАНСИ", "CASHFLOW", "ЖК"];

export default function GameGate({ userProfile, onUnlock, onNotify, setActiveTab, onDeductAski }: GameGateProps) {
  const [code, setCode] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const currentAskiBalance = userProfile ? userProfile.balanceASKI : 0;

  const handleApplyCode = () => {
    const formattedCode = code.trim().toUpperCase();
    if (!formattedCode) {
      onNotify("Будь ласка, введіть код активації.", "error");
      return;
    }

    if (ACCEPTED_CODES.includes(formattedCode)) {
      onNotify("Вітаємо! Ліцензійний ключ Активовано. Симулятор гри повністю розблоковано! 🔓", "success");
      onUnlock();
    } else {
      setCode("");
      onNotify("Невірний код доступу. Спробуйте інший код або отримайте його у вашого коуча.", "error");
    }
  };

  const handlePurchaseWithAski = async () => {
    if (currentAskiBalance < 300) {
      onNotify(`У вас недостатньо монет ASKI (${currentAskiBalance}/300). Пройдіть уроки в Академії або розрахунки в Калькуляторі, щоб заробити додаткові монети!`, "error");
      return;
    }

    setIsSubmitting(true);
    try {
      const ok = await onDeductAski(300);
      if (ok) {
        onNotify("Ви успішно придбали ліцензійну гру за 300 ASKI! Гра активована.", "success");
        onUnlock();
      } else {
        onNotify("Помилка списання балансу ASKI.", "error");
      }
    } catch (e) {
      onNotify("Не вдалося списати кошти. Спробуйте пізніше.", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div id="game-gate-screen" className="max-w-xl mx-auto bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8 text-center space-y-8 shadow-2xl relative overflow-hidden backdrop-blur-lg">
      <div className="absolute right-0 top-0 -mr-16 -mt-16 w-48 h-48 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />
      <div className="absolute left-0 bottom-0 -ml-16 -mb-16 w-48 h-48 bg-amber-500/10 rounded-full blur-2xl pointer-events-none" />

      {/* Main Lock Illustration */}
      <div className="relative z-10 space-y-4">
        <div className="w-20 h-20 bg-slate-950 border border-slate-800 rounded-2xl flex items-center justify-center mx-auto text-yellow-500 shadow-xl relative group">
          <div className="absolute inset-0 bg-yellow-500/5 rounded-2xl animate-pulse" />
          <Lock className="w-10 h-10 group-hover:scale-110 duration-300 transition-transform" />
        </div>

        <div className="space-y-2">
          <h2 className="text-2xl font-display font-black text-white tracking-wide uppercase">Доступ заблоковано 🔒</h2>
          <p className="text-xs text-slate-400 leading-relaxed max-w-sm mx-auto">
            Для запуска симулятора настільного поля "Cash Management" введіть інвесторський промокод або придбайте постійний доступ за монети ASKI.
          </p>
        </div>
      </div>

      <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
        {/* Option 1: Promo Code entry */}
        <div className="bg-slate-950/65 border border-slate-850 p-5 rounded-2xl space-y-4 flex flex-col justify-between text-left">
          <div className="space-y-1.5">
            <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider font-mono flex items-center gap-1">
              <Key className="w-3.5 h-3.5" /> ВАРІАНТ 1
            </span>
            <h3 className="font-bold text-slate-200 text-xs uppercase font-display tracking-tight">Промокод Коуча</h3>
            <p className="text-[10.5px] text-slate-500 leading-normal">
              Введіть унікальний ліцензійний промокод, виданий вашим фінансовим куратором.
            </p>
          </div>

          <div className="space-y-2">
            <input
              type="text"
              placeholder="КОД АКТИВАЦІЇ"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 focus:border-emerald-500/40 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-600 outline-none text-center font-mono tracking-widest uppercase transition-colors"
            />
            <button
              onClick={handleApplyCode}
              className="w-full py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-[10.5px] uppercase tracking-wider rounded-xl transition-all cursor-pointer shadow-lg shadow-emerald-500/10"
            >
              Активувати код
            </button>
          </div>
        </div>

        {/* Option 2: Buy with virtual currency ASKI */}
        <div className="bg-slate-950/65 border border-slate-850 p-5 rounded-2xl space-y-4 flex flex-col justify-between text-left">
          <div className="space-y-1.5">
            <span className="text-[10px] text-yellow-500 font-bold uppercase tracking-wider font-mono flex items-center gap-1">
              <Coins className="w-3.5 h-3.5 animate-spin" style={{ animationDuration: "3s" }} /> ВАРІАНТ 2
            </span>
            <h3 className="font-bold text-slate-200 text-xs uppercase font-display tracking-tight">Оплата монетами ASKI</h3>
            <p className="text-[10.5px] text-slate-500 leading-normal">
              Купуйте ліцензію на гру за 300 ASKI монет. Ваш поточний баланс: <span className="font-bold text-emerald-400 font-mono">{currentAskiBalance} ASKI</span>.
            </p>
          </div>

          <div className="space-y-2">
            <div className="p-2 border border-slate-850 bg-slate-900/30 rounded-xl text-center text-slate-400 font-mono text-[11px] font-bold">
              Ціна: <span className="text-yellow-500 text-xs font-black">300 ASKI</span>
            </div>
            <button
              onClick={handlePurchaseWithAski}
              disabled={isSubmitting}
              className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-black text-[10.5px] uppercase tracking-wider rounded-xl transition-all cursor-pointer shadow-lg shadow-indigo-600/10"
            >
              Придбати гру
            </button>
          </div>
        </div>
      </div>

      {/* Guide how to earn */}
      <div className="p-3 bg-slate-950/40 border border-slate-850/50 rounded-xl flex items-center justify-between gap-4 text-left relative z-10">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-400">
            <GraduationCap className="w-4 h-4" />
          </div>
          <div>
            <p className="text-slate-300 font-bold text-[11px]">Як легко отримати монети?</p>
            <p className="text-[10px] text-slate-500">Дивіться уроки і проходьте тести за винагороду!</p>
          </div>
        </div>
        <button
          onClick={() => setActiveTab("academy")}
          className="px-3 py-1 bg-slate-850 hover:bg-slate-800 text-slate-300 hover:text-emerald-400 border border-slate-800 rounded-lg text-[9.5px] font-bold uppercase transition-all cursor-pointer"
        >
          В уроки
        </button>
      </div>
    </div>
  );
}
