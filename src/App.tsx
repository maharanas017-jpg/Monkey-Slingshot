/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  LanguageCode, TRANSLATIONS, Difficulty, MonkeyType, 
  Block, Banana, Coconut, Particle, Achievement, LeaderboardEntry 
} from './types';
import { LEVELS, getLevelConfig } from './levels';
import { getMaterialProperties } from './physics';
import { GameCanvas } from './components/GameCanvas';
import { StageSelector } from './components/StageSelector';
import { Settings } from './components/Settings';
import { Store } from './components/Store';
import { Achievements } from './components/Achievements';
import { Leaderboard } from './components/Leaderboard';
import { 
  Trophy, Settings as SettingsIcon, ShoppingBag, 
  Award, Globe, Zap, AlertTriangle, Play, HelpCircle, 
  RotateCcw, ArrowRight, ShieldAlert, Star, Heart, Flame, Snowflake, Compass
} from 'lucide-react';

const INITIAL_ACHIEVEMENTS: Achievement[] = [
  { id: 'first_smash', titleKey: 'First Contact', descKey: 'Destroy your first structural block of any material!', unlocked: false, progress: 0, target: 1, rewardCoconuts: 3 },
  { id: 'stone_crusher', titleKey: 'Stone Crusher', descKey: 'Shatter 25 durable stone blocks!', unlocked: false, progress: 0, target: 25, rewardCoconuts: 10 },
  { id: 'coconut_gatherer', titleKey: 'Coconut Collector', descKey: 'Harvest 15 coconuts from jungle structures!', unlocked: false, progress: 0, target: 15, rewardCoconuts: 8 },
  { id: 'banana_hoarder', titleKey: 'Banana Hoarder', descKey: 'Discover and gather 10 hidden bananas across stages!', unlocked: false, progress: 0, target: 10, rewardCoconuts: 12 },
  { id: 'star_admiral', titleKey: 'Star Admiral', descKey: 'Succeed in any level with a perfect 3-star score rating!', unlocked: false, progress: 0, target: 1, rewardCoconuts: 15 },
  { id: 'jungle_master', titleKey: 'Master Tactician', descKey: 'Clear all 6 levels of the jungle campaign!', unlocked: false, progress: 0, target: 6, rewardCoconuts: 20 }
];

const PRE_SEEDED_SCORES: LeaderboardEntry[] = [
  { playerName: 'JungleKing', score: 92400, level: 6, stars: 3, date: '2026-07-15' },
  { playerName: 'KongJr', score: 68100, level: 5, stars: 3, date: '2026-07-18' },
  { playerName: 'ChimpSmash', score: 48900, level: 2, stars: 2, date: '2026-07-19' },
  { playerName: 'BananaBooster', score: 38200, level: 1, stars: 3, date: '2026-07-20' },
  { playerName: 'GibbonSpeed', score: 31200, level: 3, stars: 2, date: '2026-07-20' }
];

export default function App() {
  // Navigation
  const [currentView, setCurrentView] = useState<'menu' | 'stages' | 'playing' | 'settings' | 'shop' | 'achievements' | 'leaderboard'>('menu');
  const [language, setLanguage] = useState<LanguageCode>('en');
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');

  // Player levels stats
  const [currentLevelId, setCurrentLevelId] = useState<number>(1);
  const [unlockedLevel, setUnlockedLevel] = useState<number>(1);
  const [levelStars, setLevelStars] = useState<Record<number, number>>({});
  const [levelScores, setLevelScores] = useState<Record<number, number>>({});

  // Resources and Shop power-ups inventories
  const [coconuts, setCoconuts] = useState<number>(10); // Start with 10 free coconuts!
  const [earthquakeCount, setEarthquakeCount] = useState<number>(2);
  const [iceCount, setIceCount] = useState<number>(1);
  const [locatorCount, setLocatorCount] = useState<number>(2);

  // Active power-up states within the level
  const [earthquakeActive, setEarthquakeActive] = useState<boolean>(false);
  const [iceRainActive, setIceRainActive] = useState<boolean>(false);
  const [bananaLocatorActive, setBananaLocatorActive] = useState<boolean>(false);

  // Synced level objects (for reset/loading states)
  const [monkeysQueue, setMonkeysQueue] = useState<MonkeyType[]>([]);
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [bananas, setBananas] = useState<Banana[]>([]);
  const [coconutsQueue, setCoconutsQueue] = useState<Coconut[]>([]);
  const [particles, setParticles] = useState<Particle[]>([]);
  const [levelScore, setLevelScore] = useState<number>(0);

  // Achievements & local high scores
  const [achievements, setAchievements] = useState<Achievement[]>(INITIAL_ACHIEVEMENTS);
  const [leaderboardScores, setLeaderboardScores] = useState<LeaderboardEntry[]>(PRE_SEEDED_SCORES);

  // Modal dialog states
  const [showSuccessScreen, setShowSuccessScreen] = useState<boolean>(false);
  const [showFailScreen, setShowFailScreen] = useState<boolean>(false);
  const [successStars, setSuccessStars] = useState<number>(0);
  const [unusedMonkeyBonus, setUnusedMonkeyBonus] = useState<number>(0);
  const [playerName, setPlayerName] = useState<string>('');
  const [submittingScore, setSubmittingScore] = useState<boolean>(false);

  // Localized vocabulary
  const t = TRANSLATIONS[language];

  // 1. Mount Phase - Restore local profile state
  useEffect(() => {
    try {
      const savedLang = localStorage.getItem('ms_language');
      if (savedLang) setLanguage(savedLang as LanguageCode);

      const savedDiff = localStorage.getItem('ms_difficulty');
      if (savedDiff) setDifficulty(savedDiff as Difficulty);

      const savedUnlocked = localStorage.getItem('ms_unlocked_level');
      if (savedUnlocked) setUnlockedLevel(Number(savedUnlocked));

      const savedStars = localStorage.getItem('ms_level_stars');
      if (savedStars) setLevelStars(JSON.parse(savedStars));

      const savedScores = localStorage.getItem('ms_level_scores');
      if (savedScores) setLevelScores(JSON.parse(savedScores));

      const savedCoconuts = localStorage.getItem('ms_coconuts_currency');
      if (savedCoconuts) setCoconuts(Number(savedCoconuts));

      const savedEq = localStorage.getItem('ms_item_earthquake');
      if (savedEq) setEarthquakeCount(Number(savedEq));

      const savedIce = localStorage.getItem('ms_item_ice');
      if (savedIce) setIceCount(Number(savedIce));

      const savedLoc = localStorage.getItem('ms_item_locator');
      if (savedLoc) setLocatorCount(Number(savedLoc));

      const savedAch = localStorage.getItem('ms_achievements_v1');
      if (savedAch) setAchievements(JSON.parse(savedAch));

      const savedLb = localStorage.getItem('ms_leaderboard_v1');
      if (savedLb) setLeaderboardScores(JSON.parse(savedLb));
    } catch (e) {
      console.warn("Storage restoration error", e);
    }
  }, []);

  // Save properties whenever changed
  const saveState = (key: string, val: any) => {
    try {
      localStorage.setItem(key, typeof val === 'object' ? JSON.stringify(val) : String(val));
    } catch (e) {}
  };

  // 2. Setup Level data objects on select or reset
  const handleLoadLevel = (levelId: number) => {
    const config = getLevelConfig(levelId);
    
    // Convert static level design to active state variables
    const activeBlocks: Block[] = config.blocks.map((b, idx) => {
      const props = getMaterialProperties(b.material);
      return {
        id: `blk_${idx}_${Date.now()}`,
        x: b.x,
        y: b.y,
        width: b.width,
        height: b.height,
        vx: 0,
        vy: 0,
        angle: b.angle || 0,
        angularVelocity: 0,
        mass: props.mass,
        material: b.material,
        health: props.maxHealth,
        maxHealth: props.maxHealth,
        frozen: false
      };
    });

    const activeBananas: Banana[] = config.bananas.map((b, idx) => ({
      id: `ban_${idx}_${Date.now()}`,
      x: b.x,
      y: b.y,
      radius: 24,
      collected: false,
      isHidden: !!b.isHidden,
      value: b.isHidden ? 5000 : 2000
    }));

    const activeCoconuts: Coconut[] = config.coconuts.map((c, idx) => ({
      id: `coc_${idx}_${Date.now()}`,
      x: c.x,
      y: c.y,
      radius: 28,
      collected: false,
      value: 1
    }));

    setMonkeysQueue(config.monkeys);
    setBlocks(activeBlocks);
    setBananas(activeBananas);
    setCoconutsQueue(activeCoconuts);
    setParticles([]);
    setLevelScore(0);
    
    // Reset active power-ups
    setEarthquakeActive(false);
    setIceRainActive(false);
    setBananaLocatorActive(false);

    setShowSuccessScreen(false);
    setShowFailScreen(false);
    setCurrentLevelId(levelId);
    setCurrentView('playing');
  };

  // Claim achievement rewards hook
  const handleClaimReward = (achId: string, bonus: number) => {
    const updated = achievements.map(ach => {
      if (ach.id === achId) {
        return { ...ach, unlocked: true };
      }
      return ach;
    });
    setAchievements(updated);
    saveState('ms_achievements_v1', updated);

    const newCoins = coconuts + bonus;
    setCoconuts(newCoins);
    saveState('ms_coconuts_currency', newCoins);
  };

  // Buy Item hook
  const handleBuyItem = (itemType: 'earthquake' | 'ice' | 'locator', cost: number) => {
    if (coconuts < cost) return;

    const newCoins = coconuts - cost;
    setCoconuts(newCoins);
    saveState('ms_coconuts_currency', newCoins);

    if (itemType === 'earthquake') {
      const cnt = earthquakeCount + 1;
      setEarthquakeCount(cnt);
      saveState('ms_item_earthquake', cnt);
    } else if (itemType === 'ice') {
      const cnt = iceCount + 1;
      setIceCount(cnt);
      saveState('ms_item_ice', cnt);
    } else {
      const cnt = locatorCount + 1;
      setLocatorCount(cnt);
      saveState('ms_item_locator', cnt);
    }
  };

  // Hot-activating powerup within a game session
  const handleActivatePowerup = (type: 'earthquake' | 'ice' | 'locator') => {
    if (type === 'earthquake' && earthquakeCount > 0) {
      setEarthquakeCount(prev => prev - 1);
      saveState('ms_item_earthquake', earthquakeCount - 1);
      setEarthquakeActive(true);
      // reset active state after 100ms trigger
      setTimeout(() => setEarthquakeActive(false), 120);

      // Track achievement progress
      incrementAchievementProgress('first_smash', 1);
    } else if (type === 'ice' && iceCount > 0) {
      setIceCount(prev => prev - 1);
      saveState('ms_item_ice', iceCount - 1);
      setIceRainActive(true);
      setTimeout(() => setIceRainActive(false), 120);
    } else if (type === 'locator' && locatorCount > 0) {
      setLocatorCount(prev => prev - 1);
      saveState('ms_item_locator', locatorCount - 1);
      setBananaLocatorActive(true);
    }
  };

  // Achievement tracker utility
  const incrementAchievementProgress = (achId: string, count: number) => {
    const updated = achievements.map(ach => {
      if (ach.id === achId && !ach.unlocked) {
        return { ...ach, progress: Math.min(ach.target, ach.progress + count) };
      }
      return ach;
    });
    setAchievements(updated);
    saveState('ms_achievements_v1', updated);
  };

  // 3. Score collection logic updates achievements
  const handleScoreChange = (newScore: number) => {
    setLevelScore(newScore);
  };

  const handleCoconutEarned = (count: number) => {
    const total = coconuts + count;
    setCoconuts(total);
    saveState('ms_coconuts_currency', total);

    incrementAchievementProgress('coconut_gatherer', count);
  };

  // 4. Level Over Actions (Victory / Defeat / Continue)
  const handleLevelComplete = (stars: number, remainingMonkeys: number) => {
    if (showSuccessScreen) return; // guard duplicate triggers

    // Star Admiral achievement check
    if (stars === 3) {
      incrementAchievementProgress('star_admiral', 1);
    }

    // Unused monkeys award bonus score
    const bonus = remainingMonkeys * 3500;
    setUnusedMonkeyBonus(bonus);
    setSuccessStars(stars);
    setShowSuccessScreen(true);
  };

  const handleGameOver = () => {
    if (showFailScreen) return;
    setShowFailScreen(true);
  };

  // Free continuation / Extra monkey continues (Costs 5 coconuts if they have them, else free as assist!)
  const handleContinueMonkey = () => {
    const cost = 5;
    if (coconuts >= cost) {
      setCoconuts(prev => prev - cost);
      saveState('ms_coconuts_currency', coconuts - cost);
    }
    
    // Add 1 Extra Chimpanzee or Gorilla to monkeysQueue and reset Fail Screen
    setMonkeysQueue(['chimpanzee']);
    setShowFailScreen(false);
  };

  // Submit high scores & save to local storage
  const handleSubmitScore = () => {
    if (!playerName.trim()) return;
    setSubmittingScore(true);

    const finalScore = levelScore + unusedMonkeyBonus;

    // Save level stars & highscores
    const currentHigh = levelScores[currentLevelId] || 0;
    if (finalScore > currentHigh) {
      const updatedScores = { ...levelScores, [currentLevelId]: finalScore };
      setLevelScores(updatedScores);
      saveState('ms_level_scores', updatedScores);
    }

    const currentStars = levelStars[currentLevelId] || 0;
    if (successStars > currentStars) {
      const updatedStars = { ...levelStars, [currentLevelId]: successStars };
      setLevelStars(updatedStars);
      saveState('ms_level_stars', updatedStars);
    }

    // Append to high score leaderboard database
    const newEntry: LeaderboardEntry = {
      playerName: playerName.trim(),
      score: finalScore,
      level: currentLevelId,
      stars: successStars,
      date: new Date().toISOString().split('T')[0]
    };

    const newLb = [newEntry, ...leaderboardScores];
    setLeaderboardScores(newLb);
    saveState('ms_leaderboard_v1', newLb);

    // Update unlocked progression level
    if (currentLevelId === unlockedLevel) {
      const nextL = unlockedLevel + 1;
      setUnlockedLevel(nextL);
      saveState('ms_unlocked_level', nextL);
      if (currentLevelId <= 6) {
        incrementAchievementProgress('jungle_master', 1);
      }
    }

    setTimeout(() => {
      setSubmittingScore(false);
      setShowSuccessScreen(false);
      setCurrentView('stages');
    }, 600);
  };

  // Custom visual achievements incremental progress indicators
  const handleBlockDestroyed = (b: Block) => {
    incrementAchievementProgress('first_smash', 1);
    if (b.material === 'stone') {
      incrementAchievementProgress('stone_crusher', 1);
    }
  };

  const handleBananaCollected = (b: Banana) => {
    if (b.isHidden) {
      incrementAchievementProgress('banana_hoarder', 1);
    }
  };

  return (
    <div className="relative w-full min-h-screen bg-slate-950 font-sans text-gray-100 flex flex-col justify-between overflow-x-hidden antialiased select-none">
      
      {/* 1. Main navigation header layout */}
      <header className="bg-slate-900/60 backdrop-blur-md border-b border-white/5 py-4 px-6 flex items-center justify-between gap-4 z-30">
        <div className="flex items-center gap-3">
          <span className="text-2xl animate-bounce">🐒</span>
          <div className="flex flex-col">
            <h1 className="text-lg font-black tracking-tight bg-gradient-to-r from-emerald-400 to-yellow-300 bg-clip-text text-transparent font-sans">
              {t.title}
            </h1>
            <span className="text-[10px] text-gray-400 font-mono tracking-wider">Mobile-Friendly Slingshot Quest</span>
          </div>
        </div>

        {/* Top controls shortcut buttons */}
        <div className="flex items-center gap-2">
          {/* Shop button with badge */}
          <button
            id="hdr_btn_shop"
            onClick={() => setCurrentView('shop')}
            className="p-2.5 rounded-xl bg-white/5 border border-white/10 hover:border-emerald-400 text-white transition-all hover:bg-emerald-500/10 flex items-center gap-2 cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4 text-emerald-400" />
            <span className="text-xs font-bold font-mono text-yellow-300">{coconuts} 🥥</span>
          </button>

          {/* Trophy/Achievements button */}
          <button
            id="hdr_btn_achievements"
            onClick={() => setCurrentView('achievements')}
            className="p-2.5 rounded-xl bg-white/5 border border-white/10 hover:border-emerald-400 text-white transition-all hover:bg-emerald-500/10 cursor-pointer"
          >
            <Trophy className="w-4 h-4 text-yellow-400" />
          </button>

          {/* Settings button */}
          <button
            id="hdr_btn_settings"
            onClick={() => setCurrentView('settings')}
            className="p-2.5 rounded-xl bg-white/5 border border-white/10 hover:border-emerald-400 text-white transition-all hover:bg-emerald-500/10 cursor-pointer"
          >
            <SettingsIcon className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* 2. Main Body Router */}
      <main className="flex-1 w-full max-w-7xl mx-auto p-4 flex flex-col justify-center items-center relative z-20">
        
        {currentView === 'menu' && (
          <div className="text-center max-w-lg mx-auto py-12 px-6 bg-slate-900/40 border border-emerald-500/20 rounded-3xl backdrop-blur-md shadow-2xl space-y-8 relative overflow-hidden">
            
            {/* Glowing orb background decoration */}
            <div className="absolute top-[-80px] left-1/2 -translate-x-1/2 w-[240px] h-[240px] bg-emerald-500/10 blur-[100px] rounded-full pointer-events-none" />

            {/* Title display card */}
            <div className="space-y-3 relative z-10">
              <div className="inline-flex p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-3xl text-3xl shadow-xl">
                🦧 🪓 🍌
              </div>
              <h1 className="text-4xl font-extrabold tracking-tight font-sans text-white uppercase">
                {t.title}
              </h1>
              <p className="text-sm text-gray-400 font-sans max-w-sm mx-auto">
                {t.itemEarthquakeDesc} Tap mid-air after launch to activate heavy smashes, triple splits, jet rockets, or explosive blasts.
              </p>
            </div>

            {/* Main Action Call Menu */}
            <div className="flex flex-col gap-3 relative z-10 max-w-xs mx-auto">
              <button
                id="menu_btn_play"
                onClick={() => setCurrentView('stages')}
                className="w-full py-4 px-6 bg-yellow-400 hover:bg-yellow-300 text-slate-950 font-black text-base rounded-2xl shadow-xl flex items-center justify-center gap-2 hover:scale-102 active:scale-98 transition-all cursor-pointer"
              >
                <Play className="w-5 h-5 fill-slate-950" />
                {t.play}
              </button>

              <button
                id="menu_btn_leaderboard"
                onClick={() => setCurrentView('leaderboard')}
                className="w-full py-3 px-6 bg-white/5 border border-white/10 hover:border-emerald-400 hover:bg-emerald-500/10 text-white font-bold text-sm rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Trophy className="w-4 h-4 text-yellow-400" />
                {t.leaderboard}
              </button>
            </div>

            {/* Quick Language shortcut bar */}
            <div className="flex items-center justify-center gap-1.5 pt-4 text-xs text-gray-500 font-mono">
              <Globe className="w-3.5 h-3.5 text-gray-400" />
              <span>Languages: </span>
              <button 
                id="menu_btn_lang_en"
                onClick={() => setLanguage('en')} 
                className={`font-bold hover:text-white ${language === 'en' ? 'text-yellow-400' : ''}`}
              >
                EN
              </button>
              <span>•</span>
              <button 
                id="menu_btn_lang_hi"
                onClick={() => setLanguage('hi')} 
                className={`font-bold hover:text-white ${language === 'hi' ? 'text-yellow-400' : ''}`}
              >
                हिन्दी
              </button>
              <span>•</span>
              <button 
                id="menu_btn_lang_es"
                onClick={() => setLanguage('es')} 
                className={`font-bold hover:text-white ${language === 'es' ? 'text-yellow-400' : ''}`}
              >
                ES
              </button>
              <span>•</span>
              <button 
                id="menu_btn_lang_ja"
                onClick={() => setLanguage('ja')} 
                className={`font-bold hover:text-white ${language === 'ja' ? 'text-yellow-400' : ''}`}
              >
                日本語
              </button>
            </div>
          </div>
        )}

        {/* Stages View */}
        {currentView === 'stages' && (
          <StageSelector
            language={language}
            unlockedLevel={unlockedLevel}
            levelStars={levelStars}
            levelScores={levelScores}
            onSelectLevel={handleLoadLevel}
            onClose={() => setCurrentView('menu')}
          />
        )}

        {/* Settings View */}
        {currentView === 'settings' && (
          <Settings
            currentLang={language}
            onLangChange={(lang) => {
              setLanguage(lang);
              saveState('ms_language', lang);
            }}
            currentDifficulty={difficulty}
            onDifficultyChange={(diff) => {
              setDifficulty(diff);
              saveState('ms_difficulty', diff);
            }}
            onClose={() => setCurrentView('menu')}
          />
        )}

        {/* Shop View */}
        {currentView === 'shop' && (
          <Store
            language={language}
            coconuts={coconuts}
            earthquakeCount={earthquakeCount}
            iceCount={iceCount}
            locatorCount={locatorCount}
            onBuyItem={handleBuyItem}
            onClose={() => setCurrentView('menu')}
          />
        )}

        {/* Achievements View */}
        {currentView === 'achievements' && (
          <Achievements
            language={language}
            achievements={achievements}
            onClaimReward={handleClaimReward}
            onClose={() => setCurrentView('menu')}
          />
        )}

        {/* Leaderboard View */}
        {currentView === 'leaderboard' && (
          <Leaderboard
            language={language}
            scores={leaderboardScores}
            onClearScores={() => {
              setLeaderboardScores([]);
              saveState('ms_leaderboard_v1', []);
            }}
            onClose={() => setCurrentView('menu')}
          />
        )}

        {/* About View */}
        {currentView === 'about' && (
          <div className="w-full max-w-2xl bg-slate-900/95 border border-emerald-500/30 rounded-3xl p-6 shadow-2xl text-white space-y-6 animate-fade-in">
            <h2 className="text-2xl font-extrabold text-emerald-400 font-sans border-b border-white/10 pb-3 flex items-center gap-2">
              <span>🌴</span> About Monkey Slingshot: Banana Quest
            </h2>
            <div className="space-y-4 text-sm font-sans text-gray-300 leading-relaxed overflow-y-auto max-h-[400px] pr-1">
              <p>
                <strong>The Legend:</strong> Deep in the heart of the ancient jungle canopy, a greedy troop of construct-builder apes has erected towering defense fortresses to guard the legendary Golden Bananas. Only your elite squad of specialized monkeys can bring down these structures using the Sacred Slingshot!
              </p>
              
              <div className="space-y-2">
                <strong className="text-white uppercase font-mono text-xs tracking-wider text-yellow-400">Monkey Abilities:</strong>
                <ul className="list-disc pl-5 space-y-1.5 text-xs">
                  <li><span className="font-bold text-white">Chimpanzee (🐒)</span>: Agile, reliable general structural damage dealer.</li>
                  <li><span className="font-bold text-white">Gorilla (🦍)</span>: Massive weight. Smashes solid stone bases with extreme kinetic force.</li>
                  <li><span className="font-bold text-white">Gibbon (🦧)</span>: Tap mid-air to ignite rocket speed boosters to pierce defense layers.</li>
                  <li><span className="font-bold text-white">Golden Snub-nosed (🦁)</span>: Tap mid-air to split into three concurrent projectiles!</li>
                  <li><span className="font-bold text-white">Spider Monkey (🕷️)</span>: Fires directional jet thrusters to change flight paths mid-air.</li>
                  <li><span className="font-bold text-white">Mandrill (👹)</span>: Detonates on impact or on-demand, clearing wide areas with high shockwaves.</li>
                  <li><span className="font-bold text-white">Lemur (🦊)</span>: Speeds forward with sharp slicing motion to split glass/ice easily.</li>
                  <li><span className="font-bold text-white">Baboon (🐗)</span>: Drops multiple heavy bouncing boulders when tapping screen.</li>
                </ul>
              </div>

              <p>
                <strong>Instructions:</strong> Simply click/touch and pull back the slingshot to aim and charge your launch speed. Target block weaknesses or explode dynamic items to trigger structure collapse. Earn scores, find high-value hidden bananas, and unlock 3-star ratings!
              </p>
            </div>
            <div className="pt-4 border-t border-white/10 flex justify-end">
              <button
                id="btn_about_close"
                onClick={() => setCurrentView('menu')}
                className="px-6 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs rounded-xl transition-all shadow-md active:scale-95 uppercase cursor-pointer"
              >
                Back to Menu
              </button>
            </div>
          </div>
        )}

        {/* Privacy Policy View */}
        {currentView === 'privacy' && (
          <div className="w-full max-w-2xl bg-slate-900/95 border border-emerald-500/30 rounded-3xl p-6 shadow-2xl text-white space-y-6 animate-fade-in">
            <h2 className="text-2xl font-extrabold text-emerald-400 font-sans border-b border-white/10 pb-3 flex items-center gap-2">
              <span>🛡️</span> Privacy Policy
            </h2>
            <div className="space-y-4 text-sm font-sans text-gray-300 leading-relaxed overflow-y-auto max-h-[400px] pr-1">
              <p>
                <strong>Our Privacy Promise:</strong> We respect your integrity and are dedicated to providing a safe, transparent, and fully secure gaming ecosystem.
              </p>
              
              <div className="space-y-3">
                <div className="space-y-1">
                  <strong className="text-white text-xs uppercase font-mono text-yellow-400">1. Data Sovereignty</strong>
                  <p className="text-xs">
                    Monkey Slingshot: Banana Quest does NOT transmit, collect, share, or store any personal credentials or telemetry on remote servers. All scores, unlocked levels, shop item quantities, and achievement progress remain 100% on your device.
                  </p>
                </div>

                <div className="space-y-1">
                  <strong className="text-white text-xs uppercase font-mono text-yellow-400">2. Local Storage Usage</strong>
                  <p className="text-xs">
                    We utilize browser-standard offline storage key-values (<code>localStorage</code>) strictly to preserve your in-game assets, currency, and scores across sessions. You can delete this data at any point by clearing browser cache or from the settings panel.
                  </p>
                </div>

                <div className="space-y-1">
                  <strong className="text-white text-xs uppercase font-mono text-yellow-400">3. Zero Tracker Compliance</strong>
                  <p className="text-xs">
                    The application is free from advertising networks, third-party user behavioral trackers, analytics suites, or telemetry beacons.
                  </p>
                </div>
              </div>
            </div>
            <div className="pt-4 border-t border-white/10 flex justify-end">
              <button
                id="btn_privacy_close"
                onClick={() => setCurrentView('menu')}
                className="px-6 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs rounded-xl transition-all shadow-md active:scale-95 uppercase cursor-pointer"
              >
                Back to Menu
              </button>
            </div>
          </div>
        )}

        {/* Interactive Slingshot game scene */}
        {currentView === 'playing' && (
          <div className="w-full flex flex-col gap-3">
            
            {/* Level top actions drawer - powerups item usage hud */}
            <div className="w-full flex items-center justify-between bg-slate-900/40 border border-white/5 p-3 rounded-2xl">
              <button
                id="play_btn_quit"
                onClick={() => setCurrentView('stages')}
                className="px-4 py-2 bg-white/5 hover:bg-red-500/10 hover:text-red-400 text-white rounded-xl text-xs font-extrabold cursor-pointer transition-all uppercase"
              >
                Quit Level
              </button>

              {/* Power-ups quick hotkeys drawer */}
              <div className="flex items-center gap-3">
                <span className="text-[10px] uppercase font-bold text-gray-400 font-mono tracking-wider hidden sm:inline">Power-ups:</span>
                
                {/* Earthquake Item */}
                <button
                  id="hotkey_btn_earthquake"
                  disabled={earthquakeCount <= 0}
                  onClick={() => handleActivatePowerup('earthquake')}
                  className={`p-2 rounded-xl border flex items-center gap-1.5 transition-all text-xs font-bold cursor-pointer ${
                    earthquakeCount > 0 
                      ? 'bg-orange-500/10 border-orange-500/30 text-orange-400 hover:bg-orange-500/20 active:scale-95'
                      : 'bg-white/5 border-transparent text-gray-600 cursor-not-allowed'
                  }`}
                  title={t.itemEarthquake}
                >
                  <Flame className="w-4 h-4" />
                  <span className="font-mono text-[11px] bg-orange-500/20 px-1.5 py-0.5 rounded-full">{earthquakeCount}</span>
                </button>

                {/* Ice Rain Item */}
                <button
                  id="hotkey_btn_ice"
                  disabled={iceCount <= 0}
                  onClick={() => handleActivatePowerup('ice')}
                  className={`p-2 rounded-xl border flex items-center gap-1.5 transition-all text-xs font-bold cursor-pointer ${
                    iceCount > 0 
                      ? 'bg-cyan-500/10 border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/20 active:scale-95'
                      : 'bg-white/5 border-transparent text-gray-600 cursor-not-allowed'
                  }`}
                  title={t.itemIce}
                >
                  <Snowflake className="w-4 h-4" />
                  <span className="font-mono text-[11px] bg-cyan-500/20 px-1.5 py-0.5 rounded-full">{iceCount}</span>
                </button>

                {/* Target Locator Item */}
                <button
                  id="hotkey_btn_locator"
                  disabled={locatorCount <= 0 || bananaLocatorActive}
                  onClick={() => handleActivatePowerup('locator')}
                  className={`p-2 rounded-xl border flex items-center gap-1.5 transition-all text-xs font-bold cursor-pointer ${
                    locatorCount > 0 && !bananaLocatorActive
                      ? 'bg-yellow-500/10 border-yellow-500/30 text-yellow-400 hover:bg-yellow-500/20 active:scale-95'
                      : 'bg-white/5 border-transparent text-gray-600 cursor-not-allowed'
                  }`}
                  title={t.itemTarget}
                >
                  <Compass className="w-4 h-4" />
                  <span className="font-mono text-[11px] bg-yellow-500/20 px-1.5 py-0.5 rounded-full">
                    {bananaLocatorActive ? 'Active' : locatorCount}
                  </span>
                </button>
              </div>
            </div>

            {/* Live game Canvas */}
            <div className="w-full bg-slate-950 p-2 border border-emerald-500/20 rounded-3xl shadow-xl overflow-hidden relative">
              <GameCanvas
                levelId={currentLevelId}
                monkeysQueue={monkeysQueue}
                blocks={blocks}
                bananas={bananas}
                coconuts={coconutsQueue}
                particles={particles}
                difficulty={difficulty}
                language={language}
                earthquakeActive={earthquakeActive}
                iceRainActive={iceRainActive}
                bananaLocatorActive={bananaLocatorActive}
                score={levelScore}
                highScore={levelScores[currentLevelId] || 0}
                onScoreChange={handleScoreChange}
                onLevelComplete={handleLevelComplete}
                onGameOver={handleGameOver}
                onCoconutEarned={handleCoconutEarned}
                onResetLevel={() => handleLoadLevel(currentLevelId)}
              />
            </div>
          </div>
        )}
      </main>

      {/* 3. Global Victory Dialog Modal Overlay */}
      {showSuccessScreen && (
        <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-sm z-50 flex items-center justify-center p-6">
          <div className="bg-slate-900 border border-emerald-500/40 rounded-3xl p-6 w-full max-w-md shadow-2xl space-y-6 text-center animate-fade-in relative overflow-hidden">
            
            <div className="absolute top-[-50px] left-1/2 -translate-x-1/2 w-[200px] h-[200px] bg-emerald-500/10 blur-[80px] rounded-full pointer-events-none" />

            <div className="space-y-1.5 relative z-10">
              <span className="text-4xl animate-bounce inline-block">🏆</span>
              <h2 className="text-2xl font-extrabold text-white uppercase tracking-tight">{t.stageCleared}</h2>
              <p className="text-xs text-gray-400 font-mono">You successfully retrieved all bananas!</p>
            </div>

            {/* Stars rating visual */}
            <div className="flex items-center justify-center gap-2">
              {[1, 2, 3].map((s) => (
                <Star 
                  key={s} 
                  className={`w-12 h-12 ${
                    s <= successStars 
                      ? 'text-yellow-400 fill-yellow-400 filter drop-shadow-[0_0_8px_rgba(250,204,21,0.5)] animate-pulse' 
                      : 'text-gray-700'
                  }`} 
                />
              ))}
            </div>

            {/* Score Breakdowns */}
            <div className="bg-black/40 border border-white/5 rounded-2xl p-4 space-y-3 font-mono text-sm text-gray-300">
              <div className="flex justify-between">
                <span>Destruction Score:</span>
                <span className="font-bold text-white">{levelScore.toLocaleString()}</span>
              </div>
              <div className="flex justify-between border-b border-white/10 pb-2">
                <span>{t.bonusMonkeyScore}:</span>
                <span className="font-bold text-yellow-300">+{unusedMonkeyBonus.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-base font-extrabold text-white pt-1">
                <span>Total Points:</span>
                <span className="text-yellow-400">{(levelScore + unusedMonkeyBonus).toLocaleString()}</span>
              </div>
            </div>

            {/* Submit name form for High score leaderboard */}
            <div className="space-y-2.5 relative z-10 text-left">
              <label className="text-xs font-bold uppercase text-emerald-400 font-mono tracking-wider">{t.enterName}</label>
              <div className="flex gap-2">
                <input
                  id="inp_player_name"
                  type="text"
                  maxLength={16}
                  placeholder="e.g. KongDestroyer"
                  value={playerName}
                  onChange={(e) => setPlayerName(e.target.value.replace(/[^a-zA-Z0-9 ]/g, ''))}
                  className="flex-1 px-3 py-2.5 rounded-xl bg-black/40 border border-white/10 focus:border-emerald-400 focus:outline-none text-white text-sm font-mono"
                />
                <button
                  id="btn_submit_score"
                  disabled={!playerName.trim() || submittingScore}
                  onClick={handleSubmitScore}
                  className="px-5 py-2.5 bg-yellow-400 hover:bg-yellow-300 text-slate-950 font-black text-xs rounded-xl shadow-md transition-all cursor-pointer disabled:bg-white/5 disabled:text-gray-500 uppercase shrink-0"
                >
                  {submittingScore ? t.submitting : t.submitScore}
                </button>
              </div>
            </div>

            {/* Skip/Retry footer navigation */}
            <div className="flex items-center gap-3 relative z-10">
              <button
                id="btn_success_retry"
                onClick={() => handleLoadLevel(currentLevelId)}
                className="flex-1 py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl text-xs font-extrabold tracking-wider transition-all cursor-pointer uppercase"
              >
                {t.retry}
              </button>
              <button
                id="btn_success_next"
                onClick={() => handleLoadLevel(currentLevelId + 1)}
                className="flex-1 py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs tracking-wider rounded-2xl shadow-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer uppercase"
              >
                {t.nextLevel}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 4. Global Game Over / Defeat continues Dialog Modal */}
      {showFailScreen && (
        <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-sm z-50 flex items-center justify-center p-6">
          <div className="bg-slate-900 border border-red-500/40 rounded-3xl p-6 w-full max-w-md shadow-2xl space-y-6 text-center animate-fade-in relative overflow-hidden">
            
            <div className="absolute top-[-50px] left-1/2 -translate-x-1/2 w-[200px] h-[200px] bg-red-500/10 blur-[80px] rounded-full pointer-events-none" />

            <div className="space-y-1.5 relative z-10">
              <span className="text-4xl animate-bounce inline-block">💀</span>
              <h2 className="text-2xl font-extrabold text-white uppercase tracking-tight">{t.gameOver}</h2>
              <p className="text-xs text-gray-400 font-mono">You ran out of monkeys! Continue to try again!</p>
            </div>

            {/* Continuations Button - gives +1 extra monkey */}
            <div className="space-y-2 relative z-10">
              <button
                id="btn_continue_game"
                onClick={handleContinueMonkey}
                className="w-full py-4 px-6 bg-yellow-400 hover:bg-yellow-300 text-slate-950 font-black text-sm rounded-2xl shadow-xl flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <Heart className="w-5 h-5 text-red-600 fill-red-600" />
                {t.continue} (Free Continuation)
              </button>
              <p className="text-[10px] text-gray-500 font-mono">Get an extra chimpanzee and keep your existing score intact!</p>
            </div>

            <div className="flex items-center gap-3 border-t border-white/10 pt-4 relative z-10">
              <button
                id="btn_fail_retry"
                onClick={() => handleLoadLevel(currentLevelId)}
                className="flex-1 py-3 bg-white/5 hover:bg-white/10 border border-white/10 text-white rounded-2xl text-xs font-bold transition-all cursor-pointer uppercase"
              >
                {t.retry}
              </button>
              <button
                id="btn_fail_stages"
                onClick={() => {
                  setShowFailScreen(false);
                  setCurrentView('stages');
                }}
                className="flex-1 py-3 bg-slate-850 hover:bg-slate-800 text-gray-300 rounded-2xl text-xs font-bold transition-all cursor-pointer uppercase"
              >
                Select Stage
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Footer credits bar */}
      <footer className="bg-slate-950 border-t border-white/5 py-3.5 px-6 text-center text-xs text-gray-500 font-mono tracking-wide z-30 flex flex-col md:flex-row items-center justify-between gap-3 max-w-7xl mx-auto w-full">
        <div>
          <span>Monkey Slingshot: Banana Quest © 2026 • 16 Languages Localized • High-Performance Physics</span>
        </div>
        <div className="flex items-center gap-4">
          <button
            id="footer_btn_about"
            onClick={() => setCurrentView('about')}
            className="hover:text-emerald-400 text-gray-400 font-bold transition-colors cursor-pointer uppercase text-[10px] tracking-wider"
          >
            About Game
          </button>
          <span>•</span>
          <button
            id="footer_btn_privacy"
            onClick={() => setCurrentView('privacy')}
            className="hover:text-emerald-400 text-gray-400 font-bold transition-colors cursor-pointer uppercase text-[10px] tracking-wider"
          >
            Privacy Policy
          </button>
        </div>
      </footer>
    </div>
  );
}
