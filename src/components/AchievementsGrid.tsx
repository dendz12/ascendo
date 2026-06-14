import React from "react";
import { ACHIEVEMENTS } from "../data";
import { UserProfile } from "../types";
import { 
  Briefcase, 
  Calculator, 
  GraduationCap, 
  Coins, 
  Flame, 
  Lock, 
  Award, 
  CheckCircle 
} from "lucide-react";

interface AchievementsGridProps {
  userProfile: UserProfile | null;
}

const ICON_MAP: Record<string, any> = {
  Briefcase: Briefcase,
  Calculator: Calculator,
  GraduationCap: GraduationCap,
  Coins: Coins,
  Flame: Flame,
};

export default function AchievementsGrid({ userProfile }: AchievementsGridProps) {
  const unlockedIds = userProfile?.achievements || [];

  return (
    <div id="achievements-section" className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 backdrop-blur-md">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-display font-bold text-slate-100 flex items-center gap-2">
            <Award className="w-6 h-6 text-yellow-500" />
            Досягнення та Очівки (Achievements)
          </h2>
          <p className="text-slate-400 text-sm mt-1">
            Завершуйте завдання в грі чи навчанні для накопичення валюти ASKI
          </p>
        </div>
        <div className="bg-yellow-500/10 border border-yellow-500/20 text-yellow-500 px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5">
          <Coins className="w-4 h-4" />
          + {unlockedIds.length * 100} ASKI Бонусів отримано
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {ACHIEVEMENTS.map((ach) => {
          const isUnlocked = unlockedIds.includes(ach.id);
          const IconComponent = ICON_MAP[ach.icon] || Award;

          return (
            <div
              key={ach.id}
              id={`achievement-card-${ach.id}`}
              className={`relative overflow-hidden p-5 rounded-xl border transition-all duration-300 ${
                isUnlocked
                  ? "bg-slate-800/50 border-emerald-500/30 shadow-lg shadow-emerald-950/20"
                  : "bg-slate-950/40 border-slate-900 opacity-60 hover:opacity-80"
              }`}
            >
              {isUnlocked && (
                <div className="absolute top-3 right-3 text-emerald-400 flex items-center gap-1 text-xs bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20 font-medium">
                  <CheckCircle className="w-3.5 h-3.5" />
                  Рішення
                </div>
              )}

              <div className="flex gap-4">
                <div
                  className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 border transition-transform ${
                    isUnlocked
                      ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20 scale-105"
                      : "bg-slate-900 text-slate-500 border-slate-800"
                  }`}
                >
                  {isUnlocked ? <IconComponent className="w-6 h-6" /> : <Lock className="w-5 h-5" />}
                </div>

                <div>
                  <h3 className={`font-semibold text-sm ${isUnlocked ? "text-slate-100" : "text-slate-400"}`}>
                    {ach.title}
                  </h3>
                  <p className="text-slate-400 text-xs mt-1 leading-relaxed">
                    {ach.description}
                  </p>
                  
                  <div className="mt-3 flex items-center gap-2">
                    <span className="text-slate-500 text-[10px]">НАГОРОДА:</span>
                    <span className={`text-[11px] font-mono font-bold px-2 py-0.5 rounded-full ${
                      isUnlocked 
                        ? "bg-emerald-500/10 text-emerald-400" 
                        : "bg-slate-800 text-slate-400"
                    }`}>
                      + {ach.askiReward} ASKI
                    </span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
