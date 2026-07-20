/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { LeaderboardEntry, LanguageCode, TRANSLATIONS } from '../types';
import { Trophy, Medal, Trash2, Calendar } from 'lucide-react';

interface LeaderboardProps {
  language: LanguageCode;
  scores: LeaderboardEntry[];
  onClearScores: () => void;
  onClose: () => void;
}

export const Leaderboard: React.FC<LeaderboardProps> = ({
  language,
  scores,
  onClearScores,
  onClose
}) => {
  const t = TRANSLATIONS[language];

  // Sort scores descending
  const sortedScores = [...scores].sort((a, b) => b.score - a.score).slice(0, 10);

  return (
    <div className="w-full max-w-xl mx-auto bg-slate-900 border border-emerald-500/30 rounded-3xl p-6 shadow-2xl text-white">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-6">
        <div className="flex items-center gap-2.5">
          <Trophy className="w-6 h-6 text-yellow-400" />
          <h2 className="text-xl font-bold font-sans tracking-tight">{t.leaderboard}</h2>
        </div>
        <div className="flex items-center gap-2">
          {scores.length > 0 && (
            <button
              id="btn_clear_leaderboard"
              onClick={() => {
                if (window.confirm("Are you sure you want to clear the local leaderboard?")) {
                  onClearScores();
                }
              }}
              title="Reset Leaderboard"
              className="p-2 rounded-lg text-red-400 hover:text-red-300 hover:bg-red-500/10 cursor-pointer transition-all"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
          <button 
            id="btn_close_leaderboard"
            onClick={onClose}
            className="text-gray-400 hover:text-white bg-white/5 hover:bg-white/10 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all"
          >
            {t.exit}
          </button>
        </div>
      </div>

      {/* Scores List */}
      <div className="space-y-2.5 max-h-[350px] overflow-y-auto pr-1">
        {sortedScores.length === 0 ? (
          <div className="text-center py-10 text-gray-500 font-mono text-sm">
            No submissions yet. Clear a level and submit your score!
          </div>
        ) : (
          sortedScores.map((entry, idx) => {
            const isTop3 = idx < 3;
            return (
              <div 
                key={idx} 
                className={`flex items-center justify-between p-3.5 rounded-xl border transition-all ${
                  idx === 0 
                    ? 'bg-yellow-400/10 border-yellow-400/40 text-yellow-300 font-bold' 
                    : idx === 1 
                    ? 'bg-slate-300/10 border-slate-300/40 text-slate-300' 
                    : idx === 2 
                    ? 'bg-amber-600/10 border-amber-600/40 text-amber-500' 
                    : 'bg-black/30 border-white/5'
                }`}
              >
                {/* Placement & Name */}
                <div className="flex items-center gap-3">
                  <div className="w-7 h-7 shrink-0 flex items-center justify-center rounded-lg font-mono text-xs font-extrabold bg-white/5">
                    {isTop3 ? (
                      <Medal className={`w-4 h-4 ${
                        idx === 0 ? 'text-yellow-400' : idx === 1 ? 'text-slate-300' : 'text-amber-600'
                      }`} />
                    ) : (
                      idx + 1
                    )}
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm font-semibold truncate max-w-[120px] sm:max-w-[180px]">
                      {entry.playerName}
                    </span>
                    <span className="text-[10px] text-gray-400 font-mono">
                      {t.levelNum} {entry.level} ({'★'.repeat(entry.stars)})
                    </span>
                  </div>
                </div>

                {/* Score & Date */}
                <div className="flex flex-col items-end">
                  <span className="text-sm font-bold font-mono tracking-tight">
                    {entry.score.toLocaleString()}
                  </span>
                  <span className="text-[9px] text-gray-500 flex items-center gap-1 font-mono">
                    <Calendar className="w-2.5 h-2.5" />
                    {entry.date}
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
