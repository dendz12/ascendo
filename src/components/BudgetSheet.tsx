import React from "react";
import { Player, Budget } from "../types";
import { PROFESSIONS } from "../data";
import { 
  FileText, 
  TrendingUp, 
  TrendingDown, 
  Coins, 
  ArrowUpRight, 
  ShieldAlert, 
  Home, 
  Briefcase,
  Users,
  Percent,
  CheckCircle,
  HelpCircle,
  PiggyBank
} from "lucide-react";

interface BudgetSheetProps {
  player: Player;
}

export default function BudgetSheet({ player }: BudgetSheetProps) {
  const profession = PROFESSIONS[player.profession];
  const budget = player.budget;

  // Derived budget numbers
  const activeIncome = budget.salary;
  const passiveIncome = player.passiveIncome; // dividends + real estate + business
  const totalIncome = activeIncome + passiveIncome;

  const totalExpenses = player.totalExpenses;
  const monthlyCashflow = player.cash; // or simple cashFlow = totalIncome - totalExpenses
  const balanceCashflow = totalIncome - totalExpenses;

  // Escape Ratio = Passive Income / Total Expenses
  const escapeRatio = totalExpenses > 0 ? (passiveIncome / totalExpenses) * 100 : 0;
  const clampedRatio = Math.min(100, Math.round(escapeRatio));

  return (
    <div id="budget-sheet-container" className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 backdrop-blur-md">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 pb-5 border-b border-slate-800">
        <div>
          <h2 className="text-xl font-display font-bold text-slate-100 flex items-center gap-2">
            <FileText className="text-emerald-400 w-5 h-5" />
            Особистий Бюджетний Баланс ({profession?.name || "Гравець"})
          </h2>
          <p className="text-slate-400 text-sm mt-0.5">
            Звіт про прибутки, витрати, активи та пасиви гравця
          </p>
        </div>

        {/* Escape progress tracker */}
        <div className="bg-slate-950/60 border border-slate-800 p-4 rounded-xl flex items-center gap-4 shrink-0 min-w-[280px]">
          <div className="relative w-12 h-12 flex items-center justify-center">
            {/* SVG custom gauge wrapper */}
            <svg className="w-12 h-12 transform -rotate-90">
              <circle
                cx="24"
                cy="24"
                r="20"
                className="stroke-slate-800 fill-none"
                strokeWidth="4"
              />
              <circle
                cx="24"
                cy="24"
                r="20"
                className="stroke-emerald-500 fill-none transition-all duration-1000"
                strokeWidth="4"
                strokeDasharray="125.6"
                strokeDashoffset={125.6 - (125.6 * clampedRatio) / 100}
              />
            </svg>
            <span className="absolute text-[10px] font-mono font-bold text-slate-200">
              {clampedRatio}%
            </span>
          </div>
          <div>
            <span className="text-slate-500 text-[10px] uppercase font-bold tracking-wider">Вихід на волю</span>
            <p className="text-xs text-slate-300 font-medium mt-0.5">
              Пасивний дохід: <span className="text-emerald-400 font-bold">${passiveIncome}</span>
            </p>
            <p className="text-[10px] text-slate-500">
              Витрати: <span className="font-semibold">${totalExpenses}</span>
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        
        {/* Income Column */}
        <div className="bg-slate-950/30 border border-slate-900 rounded-xl p-5">
          <h3 className="text-slate-300 font-semibold mb-4 text-xs tracking-wider uppercase flex items-center gap-2 border-b border-slate-900 pb-2">
            <TrendingUp className="text-emerald-400 w-4.5 h-4.5" />
            Доходи (Income)
          </h3>
          <div className="space-y-3 text-xs">
            <div className="flex justify-between items-center bg-slate-900/40 p-2.5 rounded-lg border border-slate-850">
              <span className="text-slate-400 font-medium flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-slate-500" />
                Основна зарплата ({profession?.name})
              </span>
              <span className="font-mono font-bold text-slate-100">${activeIncome}</span>
            </div>
            
            <div className="flex justify-between items-center p-2 border-b border-slate-900">
              <span className="text-slate-400 flex items-center gap-2">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                Дивіденди (Акції)
              </span>
              <span className="font-mono font-bold text-emerald-400">+ ${budget.dividends}</span>
            </div>

            <div className="flex justify-between items-center p-2 border-b border-slate-900">
              <span className="text-slate-400 flex items-center gap-2">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                Нерухомість (Нерух.)
              </span>
              <span className="font-mono font-bold text-emerald-400">+ ${budget.realEstateCashFlow}</span>
            </div>

            <div className="flex justify-between items-center p-2 border-b border-slate-900">
              <span className="text-slate-400 flex items-center gap-2">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                Бізнес грошовий потік
              </span>
              <span className="font-mono font-bold text-emerald-400">+ ${budget.businessCashFlow}</span>
            </div>

            <div className="flex justify-between items-center pt-3 text-sm font-semibold border-t border-slate-900">
              <span className="text-slate-200">ЗАГАЛЬНИЙ ДОХІД</span>
              <span className="font-mono text-emerald-400 font-bold">${totalIncome}</span>
            </div>
          </div>
        </div>

        {/* Expenses Column */}
        <div className="bg-slate-950/30 border border-slate-900 rounded-xl p-5">
          <h3 className="text-slate-300 font-semibold mb-4 text-xs tracking-wider uppercase flex items-center gap-2 border-b border-slate-900 pb-2">
            <TrendingDown className="text-rose-400 w-4.5 h-4.5" />
            Щомісячні Витрати (Expenses)
          </h3>
          <div className="space-y-2 text-xs">
            
            <div className="flex justify-between items-center p-1.5 border-b border-slate-900">
              <span className="text-slate-500">Податки</span>
              <span className="font-mono text-rose-400">${budget.taxes}</span>
            </div>

            <div className="flex justify-between items-center p-1.5 border-b border-slate-900">
              <span className="text-slate-500">Іпотека за будинок</span>
              <span className="font-mono text-rose-400">${budget.mortgagePayment}</span>
            </div>

            <div className="flex justify-between items-center p-1.5 border-b border-slate-900">
              <span className="text-slate-500">Кредит на авто</span>
              <span className="font-mono text-rose-400">${budget.carLoanPayment}</span>
            </div>

            <div className="flex justify-between items-center p-1.5 border-b border-slate-900">
              <span className="text-slate-500">Кредитні картки</span>
              <span className="font-mono text-rose-400">${budget.creditCardPayment}</span>
            </div>

            <div className="flex justify-between items-center p-1.5 border-b border-slate-900">
              <span className="text-slate-500">Роздрібні борги (кредити)</span>
              <span className="font-mono text-rose-400">${budget.retailPayment}</span>
            </div>

            <div className="flex justify-between items-center p-1.5 border-b border-slate-900">
              <span className="text-slate-500">Інші постійні витрати на життя</span>
              <span className="font-mono text-rose-400">${budget.livingExpenses}</span>
            </div>

            <div className="flex justify-between items-center p-1.5 border-b border-slate-900">
              <span className="text-slate-500 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-sky-400" />
                Витрати на дітей ({budget.numberOfChildren} д.)
              </span>
              <span className="font-mono text-rose-400">
                ${budget.childCost * budget.numberOfChildren} (${budget.childCost} на одну)
              </span>
            </div>

            <div className="flex justify-between items-center pt-3 text-sm font-semibold border-t border-slate-900">
              <span className="text-slate-200">ЗАГАЛЬНІ ВИТРАТИ</span>
              <span className="font-mono text-rose-400 font-bold">${totalExpenses}</span>
            </div>
          </div>
        </div>

      </div>

      {/* Summary ledger strip */}
      <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-900 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-emerald-500/10 rounded-lg flex items-center justify-center text-emerald-400">
            <PiggyBank className="w-4.5 h-4.5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-500 uppercase font-bold block">Вільний грошовий потік (Cashflow)</span>
            <span className="text-xs text-slate-400">Розраховується як Дохід мінус Витрати за кожне коло</span>
          </div>
        </div>

        <div className="text-right">
          <span className="text-[10px] text-slate-500 block">ЧИСТИЙ МІСЯЧНИЙ ПРИБУТОК</span>
          <p className={`text-lg font-mono font-black ${balanceCashflow >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
            {balanceCashflow >= 0 ? "+" : ""}${balanceCashflow} <span className="text-[10px] font-normal">/ місяць</span>
          </p>
        </div>
      </div>
    </div>
  );
}
