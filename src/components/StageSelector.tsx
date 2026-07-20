/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { LevelConfig, LanguageCode, TRANSLATIONS } from '../types';
import { getLevelConfig } from '../levels';
import { Play, ArrowLeft, Star, Info } from 'lucide-react';

interface StageSelectorProps {
  language: LanguageCode;
  unlockedLevel: number;
  levelStars: Record<number, number>;
  levelScores: Record<number, number>;
  onSelectLevel: (levelId: number) => void;
  onClose: () => void;
}

export const StageSelector: React.FC<StageSelectorProps> = ({
  language,
  unlockedLevel,
  levelStars,
  levelScores,
  onSelectLevel,
  onClose
}) => {
  const t = TRANSLATIONS[language];

  // Dynamically populate level configurations up to unlocked level + 1 (minimum 6)
  const totalLevelsToShow = Math.max(6, unlockedLevel + 1);
  const levels = Array.from({ length: totalLevelsToShow }, (_, i) => getLevelConfig(i + 1));

  return (
    <div className="w-full max-w-4xl mx-auto bg-slate-900/95 border border-emerald-500/30 rounded-3xl p-6 shadow-2xl text-white">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-6">
        <div className="flex items-center gap-3">
          <button
            id="btn_back_to_menu"
            onClick={onClose}
            className="p-2 hover:bg-white/10 rounded-xl transition-all text-gray-400 hover:text-white cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h2 className="text-xl font-bold font-sans tracking-tight">{t.selectLevel}</h2>
            <p className="text-xs text-gray-400 font-mono">Defeat structures, unlock achievements & win stars!</p>
          </div>
        </div>
      </div>

      {/* Levels Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5 max-h-[500px] overflow-y-auto pr-1">
        {levels.map((level) => {
          const isLocked = level.id > unlockedLevel;
          const starsEarned = levelStars[level.id] || 0;
          const topScore = levelScores[level.id] || 0;

          return (
            <div
              key={level.id}
              className={`relative rounded-2xl p-5 border overflow-hidden flex flex-col justify-between h-[180px] transition-all group ${
                isLocked
                  ? 'bg-black/60 border-white/5 opacity-40 cursor-not-allowed select-none'
                  : 'border-white/10 hover:border-emerald-500/50 hover:shadow-[0_0_15px_rgba(16,185,129,0.15)] bg-slate-950/40 cursor-pointer active:scale-98'
              }`}
              style={{
                background: !isLocked ? level.background : undefined,
              }}
              onClick={() => {
                if (!isLocked) onSelectLevel(level.id);
              }}
            >
              {/* Top info row */}
              <div className="relative z-10 flex items-start justify-between">
                <div className="space-y-1">
                  <span className="text-[10px] uppercase font-bold tracking-widest text-emerald-400 font-mono">
                    {t.levelNum} {level.id}
                  </span>
                  <h3 className="font-bold text-base leading-tight font-sans text-white group-hover:text-yellow-300 transition-colors">
                    {level.name}
                  </h3>
                </div>
                
                {/* Visual Stars */}
                {!isLocked && (
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3].map((starIdx) => (
                      <Star 
                        key={starIdx}
                        className={`w-3.5 h-3.5 ${
                          starIdx <= starsEarned 
                            ? 'text-yellow-400 fill-yellow-400' 
                            : 'text-gray-500/40'
                        }`} 
                      />
                    ))}
                  </div>
                )}
              </div>

              {/* Bottom monkeys and score info */}
              <div className="relative z-10 flex items-end justify-between border-t border-white/10 pt-3">
                <div className="space-y-1">
                  <span className="text-[9px] uppercase font-bold tracking-wider text-gray-300 font-mono">Monkeys lineup:</span>
                  <div className="flex items-center gap-1">
                    {level.monkeys.slice(0, 4).map((m, idx) => (
                      <span key={idx} className="text-sm" title={m}>
                        {m === 'chimpanzee' && '🐒'}
                        {m === 'gorilla' && '🦍'}
                        {m === 'gibbon' && '🦧'}
                        {m === 'goldenSnub' && '🦁'}
                        {m === 'spider' && '🕷️'}
                        {m === 'mandrill' && '👹'}
                        {m === 'lemur' && '🦊'}
                        {m === 'baboon' && '🐗'}
                      </span>
                    ))}
                    {level.monkeys.length > 4 && (
                      <span className="text-[10px] text-gray-300 font-mono font-bold">+{level.monkeys.length - 4}</span>
                    )}
                  </div>
                </div>

                {/* Score */}
                {!isLocked && topScore > 0 && (
                  <div className="text-right">
                    <span className="block text-[8px] uppercase tracking-wider text-gray-400 font-mono">Best Score</span>
                    <span className="text-xs font-bold font-mono text-yellow-300">{topScore.toLocaleString()}</span>
                  </div>
                )}
              </div>

              {/* Locked padlock overlay */}
              {isLocked && (
                <div className="absolute inset-0 z-25 flex flex-col items-center justify-center bg-black/40 backdrop-blur-[1px]">
                  <span className="text-xl">🔒</span>
                  <span className="text-[10px] text-gray-400 uppercase tracking-widest font-mono font-bold mt-1">Locked</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
