/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Achievement, LanguageCode, TRANSLATIONS } from '../types';
import { Trophy, Award, Lock, Sparkles, CheckCircle2 } from 'lucide-react';

interface AchievementsProps {
  language: LanguageCode;
  achievements: Achievement[];
  onClaimReward: (achId: string, reward: number) => void;
  onClose: () => void;
}

export const Achievements: React.FC<AchievementsProps> = ({
  language,
  achievements,
  onClaimReward,
  onClose
}) => {
  const t = TRANSLATIONS[language];

  return (
    <div className="w-full max-w-xl mx-auto bg-slate-900 border border-emerald-500/30 rounded-3xl p-6 shadow-2xl text-white">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-6">
        <div className="flex items-center gap-2.5">
          <Trophy className="w-6 h-6 text-yellow-400 animate-bounce" />
          <h2 className="text-xl font-bold font-sans tracking-tight">{t.achievements}</h2>
        </div>
        <button 
          id="btn_close_achievements"
          onClick={onClose}
          className="text-gray-400 hover:text-white bg-white/5 hover:bg-white/10 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all"
        >
          {t.exit}
        </button>
      </div>

      {/* Achievements List */}
      <div className="space-y-3.5 max-h-[350px] overflow-y-auto pr-1">
        {achievements.map((ach) => {
          const isComplete = ach.progress >= ach.target;
          const pct = Math.min(100, (ach.progress / ach.target) * 100);

          return (
            <div 
              key={ach.id} 
              className={`border rounded-2xl p-4 flex items-center justify-between gap-4 transition-all ${
                ach.unlocked 
                  ? 'bg-emerald-950/25 border-emerald-500/20' 
                  : isComplete 
                  ? 'bg-yellow-950/20 border-yellow-500/20 animate-pulse'
                  : 'bg-black/40 border-white/5'
              }`}
            >
              <div className="flex items-center gap-3 w-full">
                {/* Lock/Trophy icon */}
                <div className={`p-2.5 rounded-xl border ${
                  ach.unlocked 
                    ? 'bg-emerald-500/10 border-emerald-400/30 text-emerald-400' 
                    : isComplete 
                    ? 'bg-yellow-400/10 border-yellow-400/30 text-yellow-400'
                    : 'bg-white/5 border-transparent text-gray-500'
                }`}>
                  {ach.unlocked ? <CheckCircle2 className="w-5 h-5" /> : isComplete ? <Sparkles className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
                </div>

                {/* Progress Details */}
                <div className="space-y-1 w-full">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-white">{ach.titleKey}</span>
                    <span className="text-[11px] font-mono text-gray-400">{ach.progress} / {ach.target}</span>
                  </div>
                  <p className="text-xs text-gray-400 font-sans">{ach.descKey}</p>
                  
                  {/* Progress Bar */}
                  <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all duration-500 ${
                        ach.unlocked ? 'bg-emerald-400' : isComplete ? 'bg-yellow-400' : 'bg-emerald-500'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Reward/Claim Button */}
              <div className="flex flex-col items-end shrink-0 min-w-[70px]">
                {ach.unlocked ? (
                  <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider font-mono">Claimed</span>
                ) : isComplete ? (
                  <button
                    id={`btn_claim_${ach.id}`}
                    onClick={() => onClaimReward(ach.id, ach.rewardCoconuts)}
                    className="py-1.5 px-3 bg-yellow-400 hover:bg-yellow-300 text-slate-950 font-extrabold text-[10px] rounded-lg shadow-md animate-bounce cursor-pointer transition-all uppercase"
                  >
                    Claim!
                  </button>
                ) : (
                  <span className="text-[10px] text-gray-400 font-mono flex items-center gap-1 font-semibold">
                    +{ach.rewardCoconuts} 🥥
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
