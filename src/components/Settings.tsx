/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { LanguageCode, LANGUAGES, TRANSLATIONS, Difficulty } from '../types';
import { Sliders, Globe, Shield, Volume2, Info } from 'lucide-react';

interface SettingsProps {
  currentLang: LanguageCode;
  onLangChange: (lang: LanguageCode) => void;
  currentDifficulty: Difficulty;
  onDifficultyChange: (diff: Difficulty) => void;
  onClose: () => void;
}

export const Settings: React.FC<SettingsProps> = ({
  currentLang,
  onLangChange,
  currentDifficulty,
  onDifficultyChange,
  onClose
}) => {
  const t = TRANSLATIONS[currentLang];

  return (
    <div className="w-full max-w-xl mx-auto bg-slate-900 border border-emerald-500/30 rounded-3xl p-6 shadow-2xl text-white">
      <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-6">
        <div className="flex items-center gap-2.5">
          <Sliders className="w-6 h-6 text-emerald-400" />
          <h2 className="text-xl font-bold font-sans tracking-tight">Game Configuration</h2>
        </div>
        <button 
          id="btn_close_settings"
          onClick={onClose}
          className="text-gray-400 hover:text-white bg-white/5 hover:bg-white/10 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all"
        >
          {t.exit}
        </button>
      </div>

      <div className="space-y-6">
        {/* 1. Language Select Section */}
        <div className="space-y-2.5">
          <label className="text-sm font-semibold tracking-wide text-emerald-400 flex items-center gap-2">
            <Globe className="w-4 h-4" />
            Select Language / भाषा चुनें (16 Languages)
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-48 overflow-y-auto pr-1 border border-white/5 rounded-xl p-2 bg-black/40">
            {LANGUAGES.map((lang) => (
              <button
                id={`btn_lang_${lang.code}`}
                key={lang.code}
                onClick={() => onLangChange(lang.code)}
                className={`py-2 px-3 text-left rounded-lg text-xs font-medium border transition-all cursor-pointer ${
                  currentLang === lang.code
                    ? 'bg-emerald-500/20 border-emerald-400 text-yellow-300 shadow-md font-bold'
                    : 'bg-white/5 border-transparent text-gray-300 hover:bg-white/10 hover:border-white/10'
                }`}
              >
                {lang.name}
              </button>
            ))}
          </div>
        </div>

        {/* 2. Difficulty Selection */}
        <div className="space-y-2.5">
          <label className="text-sm font-semibold tracking-wide text-emerald-400 flex items-center gap-2">
            <Shield className="w-4 h-4" />
            {t.difficulty} (Alters Block HP & Trajectory Preview)
          </label>
          <div className="grid grid-cols-3 gap-3">
            {(['easy', 'medium', 'hard'] as Difficulty[]).map((diff) => {
              const isActive = currentDifficulty === diff;
              return (
                <button
                  id={`btn_diff_${diff}`}
                  key={diff}
                  onClick={() => onDifficultyChange(diff)}
                  className={`py-3 px-4 rounded-xl text-center border transition-all flex flex-col items-center justify-center gap-1 cursor-pointer ${
                    isActive
                      ? 'bg-yellow-400 border-yellow-500 text-slate-950 font-bold shadow-lg scale-102'
                      : 'bg-white/5 border-transparent text-gray-300 hover:bg-white/10 hover:border-white/10'
                  }`}
                >
                  <span className="text-sm font-bold uppercase tracking-wider">
                    {diff === 'easy' ? t.easy : diff === 'medium' ? t.medium : t.hard}
                  </span>
                  <span className="text-[10px] opacity-80 font-mono">
                    {diff === 'easy' ? '1.5x Damage' : diff === 'medium' ? '1.0x Damage' : '0.75x Damage'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 3. Game Tips & Instructions */}
        <div className="bg-emerald-950/20 border border-emerald-500/20 rounded-2xl p-4 space-y-2.5">
          <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
            <Info className="w-4 h-4" />
            Control Instructions & Skills Guide:
          </h4>
          <ul className="text-xs text-gray-300 space-y-1.5 list-disc pl-4 font-mono leading-relaxed">
            <li><strong>Drag & Release:</strong> Drag from slingshot stand to stretch rubber, target flight line, and release to fire monkey!</li>
            <li><strong>Slam Ability (Gorilla):</strong> Tap after firing gorilla to dive straight down and smash stones.</li>
            <li><strong>Dash Ability (Gibbon):</strong> Tap after firing gibbon to trigger rocket jet forward.</li>
            <li><strong>Sonic Scream (Baboon):</strong> Tap baboon mid-air to emit a wide soundwave pushing constructions.</li>
            <li><strong>Explosive (Mandrill):</strong> Tap mandrill to detonate instantly and blow up structures!</li>
            <li><strong>Earn Stars:</strong> Maximize scores to get 3 stars per stage!</li>
          </ul>
        </div>
      </div>
    </div>
  );
};
