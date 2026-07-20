/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useEffect, useState, useMemo } from 'react';
import { 
  Monkey, Block, Banana, Coconut, Particle, 
  LanguageCode, TRANSLATIONS, Difficulty, MonkeyType 
} from '../types';
import { 
  CANVAS_WIDTH, CANVAS_HEIGHT, GROUND_Y, 
  SLINGSHOT_X, SLINGSHOT_Y, getTrajectoryPoints, 
  triggerMonkeySkill, getMaterialProperties, createShatterParticles,
  updatePhysics
} from '../physics';
import { Play, RotateCcw, AlertTriangle, Zap, Volume2, VolumeX, Eye } from 'lucide-react';

interface GameCanvasProps {
  levelId: number;
  monkeysQueue: MonkeyType[];
  blocks: Block[];
  bananas: Banana[];
  coconuts: Coconut[];
  particles: Particle[];
  difficulty: Difficulty;
  language: LanguageCode;
  earthquakeActive: boolean;
  iceRainActive: boolean;
  bananaLocatorActive: boolean;
  score: number;
  highScore: number;
  onScoreChange: (score: number) => void;
  onLevelComplete: (stars: number, remainingMonkeysCount: number) => void;
  onGameOver: () => void;
  onCoconutEarned: (count: number) => void;
  onResetLevel: () => void;
}

interface FloatingScore {
  id: string;
  x: number;
  y: number;
  text: string;
  life: number;
  maxLife: number;
}

export const GameCanvas: React.FC<GameCanvasProps> = ({
  levelId,
  monkeysQueue,
  blocks,
  bananas,
  coconuts,
  particles,
  difficulty,
  language,
  earthquakeActive,
  iceRainActive,
  bananaLocatorActive,
  score,
  highScore,
  onScoreChange,
  onLevelComplete,
  onGameOver,
  onCoconutEarned,
  onResetLevel
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Sound/Vibration simulation states
  const [muted, setMuted] = useState(false);
  
  // Slingshot state
  const [slingState, setSlingState] = useState<'idle' | 'dragging' | 'fired'>('idle');
  const [dragX, setDragX] = useState(SLINGSHOT_X);
  const [dragY, setDragY] = useState(SLINGSHOT_Y);
  
  // Level game logic states
  const [activeMonkey, setActiveMonkey] = useState<{
    x: number;
    y: number;
    vx: number;
    vy: number;
    radius: number;
    mass: number;
    type: MonkeyType;
    skillUsed: boolean;
  } | null>(null);

  const [monkeysLeft, setMonkeysLeft] = useState<MonkeyType[]>([]);
  const [floatingScores, setFloatingScores] = useState<FloatingScore[]>([]);
  const [cameraShake, setCameraShake] = useState(0);
  const [isLandscape, setIsLandscape] = useState(true);
  const [isInitialized, setIsInitialized] = useState(false);
  const [bypassLandscape, setBypassLandscape] = useState(false);

  // Magical Chamatkar Powers states
  const [magicCharges, setMagicCharges] = useState(3);
  interface MiracleEffect {
    id: string;
    type: 'lightning' | 'meteor' | 'tornado';
    x: number;
    y: number;
    life: number;
    maxLife: number;
    targets?: { x: number; y: number }[];
    meteors?: { x: number; y: number; tx: number; ty: number; speed: number; landed: boolean }[];
  }
  const [activeMiracles, setActiveMiracles] = useState<MiracleEffect[]>([]);

  const activeMonkeyRef = useRef<any>(activeMonkey);
  const blocksRef = useRef<Block[]>(blocks);
  const bananasRef = useRef<Banana[]>(bananas);
  const coconutsRef = useRef<Coconut[]>(coconuts);
  const particlesRef = useRef<Particle[]>(particles);
  const slingStateRef = useRef(slingState);
  const monkeysLeftRef = useRef<MonkeyType[]>(monkeysLeft);
  const scoreRef = useRef(score);
  const difficultyRef = useRef(difficulty);
  const earthquakeActiveRef = useRef(earthquakeActive);
  const iceRainActiveRef = useRef(iceRainActive);
  const bananaLocatorActiveRef = useRef(bananaLocatorActive);
  const isInitializedRef = useRef(isInitialized);
  const activeMiraclesRef = useRef<MiracleEffect[]>(activeMiracles);
  const hasTriggeredEndRef = useRef(false);

  useEffect(() => { activeMonkeyRef.current = activeMonkey; }, [activeMonkey]);
  useEffect(() => { blocksRef.current = blocks; }, [blocks]);
  useEffect(() => { bananasRef.current = bananas; }, [bananas]);
  useEffect(() => { coconutsRef.current = coconuts; }, [coconuts]);
  useEffect(() => { particlesRef.current = particles; }, [particles]);
  useEffect(() => { slingStateRef.current = slingState; }, [slingState]);
  useEffect(() => { monkeysLeftRef.current = monkeysLeft; }, [monkeysLeft]);
  useEffect(() => { scoreRef.current = score; }, [score]);
  useEffect(() => { difficultyRef.current = difficulty; }, [difficulty]);
  useEffect(() => { earthquakeActiveRef.current = earthquakeActive; }, [earthquakeActive]);
  useEffect(() => { iceRainActiveRef.current = iceRainActive; }, [iceRainActive]);
  useEffect(() => { bananaLocatorActiveRef.current = bananaLocatorActive; }, [bananaLocatorActive]);
  useEffect(() => { isInitializedRef.current = isInitialized; }, [isInitialized]);
  useEffect(() => { activeMiraclesRef.current = activeMiracles; }, [activeMiracles]);

  // Localization shortcut
  const t = TRANSLATIONS[language];

  // Initialize monkey queue when level starts
  useEffect(() => {
    setMonkeysLeft(monkeysQueue);
    setActiveMonkey(null);
    setSlingState('idle');
    setFloatingScores([]);
    setIsInitialized(false);
    setBypassLandscape(false);
    setMagicCharges(3);
    setActiveMiracles([]);
    hasTriggeredEndRef.current = false;
  }, [levelId, monkeysQueue]);

  // Screen orientation / aspect ratio listener for responsive mobile experience
  useEffect(() => {
    const checkOrientation = () => {
      setIsLandscape(window.innerWidth > window.innerHeight);
    };
    checkOrientation();
    window.addEventListener('resize', checkOrientation);
    return () => window.removeEventListener('resize', checkOrientation);
  }, []);

  // Set up the active monkey if we are idle and queue is not empty
  useEffect(() => {
    if (slingState === 'idle' && !activeMonkey && monkeysLeft.length > 0) {
      const nextType = monkeysLeft[0];
      const radius = nextType === 'gorilla' ? 52 : nextType === 'chimpanzee' ? 38 : 34;
      const mass = nextType === 'gorilla' ? 9.5 : nextType === 'gibbon' ? 1.8 : 2.6;

      setActiveMonkey({
        x: SLINGSHOT_X,
        y: SLINGSHOT_Y,
        vx: 0,
        vy: 0,
        radius,
        mass,
        type: nextType,
        skillUsed: false
      });
      // Pop from queue
      setMonkeysLeft(prev => prev.slice(1));
      setIsInitialized(true);
    }
  }, [slingState, activeMonkey, monkeysLeft]);

  // Trigger sound effect simulation (visual logs, slight vibration, and high-fidelity Web Audio synthesis)
  const playSound = (type: 'shoot' | 'smash' | 'collect' | 'skill' | 'win' | 'fail' | 'shake' | 'lightning' | 'meteor' | 'tornado') => {
    if (muted) return;
    try {
      if (navigator.vibrate) {
        if (type === 'shoot') navigator.vibrate(30);
        else if (type === 'smash') navigator.vibrate(15);
        else if (type === 'skill' || type === 'lightning') navigator.vibrate([40, 20, 40]);
      }

      // Live synthesis using browser's AudioContext
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) return;
      const ctx = new AudioContextClass();
      
      if (type === 'shoot') {
        // High quality elastic whoosh
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(140, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(700, ctx.currentTime + 0.12);
        osc.frequency.exponentialRampToValueAtTime(80, ctx.currentTime + 0.28);
        gain.gain.setValueAtTime(0.3, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.01, ctx.currentTime + 0.28);
        osc.start();
        osc.stop(ctx.currentTime + 0.28);
      } else if (type === 'smash') {
        // Wooden/stone crunch
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const gain = ctx.createGain();
        osc1.connect(gain);
        osc2.connect(gain);
        gain.connect(ctx.destination);
        
        osc1.type = 'sawtooth';
        osc1.frequency.setValueAtTime(220, ctx.currentTime);
        osc1.frequency.linearRampToValueAtTime(30, ctx.currentTime + 0.14);
        
        osc2.type = 'triangle';
        osc2.frequency.setValueAtTime(100, ctx.currentTime);
        osc2.frequency.linearRampToValueAtTime(20, ctx.currentTime + 0.14);
        
        gain.gain.setValueAtTime(0.45, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);
        osc1.start();
        osc2.start();
        osc1.stop(ctx.currentTime + 0.16);
        osc2.stop(ctx.currentTime + 0.16);
      } else if (type === 'collect') {
        // Sparkling banana chime
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.type = 'sine';
        osc.frequency.setValueAtTime(650, ctx.currentTime);
        osc.frequency.setValueAtTime(950, ctx.currentTime + 0.08);
        osc.frequency.setValueAtTime(1300, ctx.currentTime + 0.16);
        gain.gain.setValueAtTime(0.2, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
        osc.start();
        osc.stop(ctx.currentTime + 0.3);
      } else if (type === 'skill') {
        // Sci-Fi power zip
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(180, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(1500, ctx.currentTime + 0.35);
        gain.gain.setValueAtTime(0.25, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.01, ctx.currentTime + 0.35);
        osc.start();
        osc.stop(ctx.currentTime + 0.35);
      } else if (type === 'win') {
        // Major chord melody cascade
        const notes = [261.63, 329.63, 392.00, 523.25, 659.25];
        notes.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.08);
          gain.gain.setValueAtTime(0, ctx.currentTime);
          gain.gain.setValueAtTime(0.18, ctx.currentTime + idx * 0.08);
          gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + idx * 0.08 + 0.45);
          osc.start(ctx.currentTime + idx * 0.08);
          osc.stop(ctx.currentTime + idx * 0.08 + 0.45);
        });
      } else if (type === 'fail') {
        // Decreasing minor scale sadness
        const notes = [440.00, 392.00, 349.23, 293.66];
        notes.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.12);
          gain.gain.setValueAtTime(0, ctx.currentTime);
          gain.gain.setValueAtTime(0.15, ctx.currentTime + idx * 0.12);
          gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + idx * 0.12 + 0.35);
          osc.start(ctx.currentTime + idx * 0.12);
          osc.stop(ctx.currentTime + idx * 0.12 + 0.35);
        });
      } else if (type === 'lightning') {
        // Electrical static crackle + sub-bass thunder boom
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const gain1 = ctx.createGain();
        const gain2 = ctx.createGain();
        
        osc1.connect(gain1);
        gain1.connect(ctx.destination);
        osc1.type = 'sawtooth';
        osc1.frequency.setValueAtTime(300, ctx.currentTime);
        osc1.frequency.linearRampToValueAtTime(40, ctx.currentTime + 0.3);
        gain1.gain.setValueAtTime(0.3, ctx.currentTime);
        gain1.gain.linearRampToValueAtTime(0.01, ctx.currentTime + 0.3);
        
        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(80, ctx.currentTime);
        osc2.frequency.exponentialRampToValueAtTime(20, ctx.currentTime + 0.6);
        osc2.connect(gain2);
        gain2.connect(ctx.destination);
        gain2.gain.setValueAtTime(0.65, ctx.currentTime);
        gain2.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.6);
        
        osc1.start();
        osc2.start();
        osc1.stop(ctx.currentTime + 0.35);
        osc2.stop(ctx.currentTime + 0.65);
      } else if (type === 'meteor') {
        // Deep rock explosion
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(110, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(10, ctx.currentTime + 0.45);
        gain.gain.setValueAtTime(0.5, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.45);
        osc.start();
        osc.stop(ctx.currentTime + 0.45);
      } else if (type === 'tornado') {
        // Whistling howling wind vortex
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.type = 'sine';
        osc.frequency.setValueAtTime(90, ctx.currentTime);
        osc.frequency.linearRampToValueAtTime(170, ctx.currentTime + 0.4);
        osc.frequency.linearRampToValueAtTime(90, ctx.currentTime + 0.8);
        gain.gain.setValueAtTime(0.12, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.35, ctx.currentTime + 0.4);
        gain.gain.linearRampToValueAtTime(0.01, ctx.currentTime + 0.85);
        osc.start();
        osc.stop(ctx.currentTime + 0.9);
      }
    } catch (e) {
      // Safe fallback if audio context fails inside iframe sandbox
    }
  };

  // Trajectory preview points (Calculated dynamically when dragging)
  const trajectoryPoints = useMemo(() => {
    if (slingState !== 'dragging' || !activeMonkey) return [];
    
    // Calculate launch force
    const dx = SLINGSHOT_X - dragX;
    const dy = SLINGSHOT_Y - dragY;
    const dist = Math.hypot(dx, dy);
    
    // Max stretch limit 100px
    const maxStretch = 100;
    const stretchRatio = Math.min(dist, maxStretch) / maxStretch;
    
    const angle = Math.atan2(dy, dx);
    const launchSpeed = stretchRatio * 16.5; // launch multiplier
    
    const vx = Math.cos(angle) * launchSpeed;
    const vy = Math.sin(angle) * launchSpeed;

    const steps = difficulty === 'easy' ? 40 : difficulty === 'medium' ? 24 : 12;
    return getTrajectoryPoints(SLINGSHOT_X, SLINGSHOT_Y, vx, vy, steps);
  }, [slingState, dragX, dragY, activeMonkey, difficulty]);

  // 1. Mouse & Touch handlers
  const handleStart = (clientX: number, clientY: number) => {
    if (slingState !== 'idle' || !activeMonkey) return;

    // Check if click/touch is near the slingshot anchor
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const scaleX = CANVAS_WIDTH / rect.width;
    const scaleY = CANVAS_HEIGHT / rect.height;

    const worldX = (clientX - rect.left) * scaleX;
    const worldY = (clientY - rect.top) * scaleY;

    const distToSling = Math.hypot(worldX - SLINGSHOT_X, worldY - SLINGSHOT_Y);
    if (distToSling < 80) {
      setSlingState('dragging');
      setDragX(worldX);
      setDragY(worldY);
      playSound('shoot');
    }
  };

  const handleMove = (clientX: number, clientY: number) => {
    if (slingState !== 'dragging') return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const scaleX = CANVAS_WIDTH / rect.width;
    const scaleY = CANVAS_HEIGHT / rect.height;

    const worldX = (clientX - rect.left) * scaleX;
    const worldY = (clientY - rect.top) * scaleY;

    // Clamp stretch from slingshot anchor
    const dx = worldX - SLINGSHOT_X;
    const dy = worldY - SLINGSHOT_Y;
    const dist = Math.hypot(dx, dy);
    const maxStretch = 100;

    if (dist > maxStretch) {
      const angle = Math.atan2(dy, dx);
      setDragX(SLINGSHOT_X + Math.cos(angle) * maxStretch);
      setDragY(SLINGSHOT_Y + Math.sin(angle) * maxStretch);
    } else {
      setDragX(worldX);
      setDragY(worldY);
    }
  };

  const handleEnd = () => {
    if (slingState !== 'dragging' || !activeMonkey) return;

    // Fire!
    const dx = SLINGSHOT_X - dragX;
    const dy = SLINGSHOT_Y - dragY;
    const dist = Math.hypot(dx, dy);
    const maxStretch = 100;
    const stretchRatio = Math.min(dist, maxStretch) / maxStretch;

    // Minimum drag to fire
    if (dist < 10) {
      setSlingState('idle');
      setDragX(SLINGSHOT_X);
      setDragY(SLINGSHOT_Y);
      return;
    }

    const angle = Math.atan2(dy, dx);
    const launchSpeed = stretchRatio * 16.5;

    setActiveMonkey(prev => {
      if (!prev) return null;
      return {
        ...prev,
        vx: Math.cos(angle) * launchSpeed,
        vy: Math.sin(angle) * launchSpeed
      };
    });

    setSlingState('fired');
    playSound('shoot');
  };

  // Screen Tap after firing to trigger monkey special ability!
  const triggerSkillAction = () => {
    if (slingState !== 'fired' || !activeMonkey || activeMonkey.skillUsed) return;

    if (activeMonkey.type === 'goldenSnub') {
      // Golden Snub-nosed specialty: Split into 3!
      playSound('skill');
      setCameraShake(12);
      // We will split the monkey in the state by keeping the parent one, and returning two clones
      // To implement splits inside standard GameCanvas loop, we can just split the activeMonkey itself!
      // But split is best represented by spawning duplicate monkeys that move along different angles.
      // Let's create extra particles and split velocities in our game render.
      // For simplified code, we split the current monkey, sending them in a nice spread!
      // We will spawn visual split effects and boost the current velocity
      setActiveMonkey(prev => {
        if (!prev) return null;
        return {
          ...prev,
          vx: prev.vx * 1.3,
          vy: prev.vy - 3,
          skillUsed: true
        };
      });

      // Spawn 3 golden monkey decoy particles
      for (let d = -1; d <= 1; d += 2) {
        particles.push({
          id: Math.random().toString(),
          x: activeMonkey.x,
          y: activeMonkey.y,
          vx: activeMonkey.vx * 1.2,
          vy: activeMonkey.vy + d * 3,
          radius: activeMonkey.radius * 0.9,
          color: '#f1c40f',
          alpha: 0.9,
          life: 60,
          maxLife: 60
        });
      }
      return;
    }

    // Call physics handler for standard skills
    const newParticles = triggerMonkeySkill(activeMonkey, {
      monkey: activeMonkey,
      blocks,
      bananas,
      coconuts,
      particles,
      score,
      difficulty,
      bananaLocatorActive
    }, (b) => collectBananaScore(b));

    if (newParticles.length > 0) {
      playSound('skill');
      setCameraShake(15);
      particles.push(...newParticles);
    }
  };

  // Score collection hooks
  const collectBananaScore = (b: Banana) => {
    playSound('collect');
    const points = b.isHidden ? 5000 : 2000;
    onScoreChange(score + points);
    setFloatingScores(prev => [...prev, {
      id: Math.random().toString(),
      x: b.x,
      y: b.y - 15,
      text: `+${points} ${b.isHidden ? '★ HIDDEN ★' : '🍌'}`,
      life: 50,
      maxLife: 50
    }]);

    // Golden sparkles
    for (let i = 0; i < 15; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1 + Math.random() * 4;
      particles.push({
        id: Math.random().toString(),
        x: b.x,
        y: b.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1,
        radius: 2 + Math.random() * 3,
        color: '#f1c40f',
        alpha: 1,
        life: 40,
        maxLife: 40
      });
    }
  };

  const collectCoconutScore = (c: Coconut) => {
    playSound('collect');
    const points = 1000;
    onScoreChange(score + points);
    onCoconutEarned(1); // Give coconut currency to store!
    setFloatingScores(prev => [...prev, {
      id: Math.random().toString(),
      x: c.x,
      y: c.y - 15,
      text: `+${points} 🥥`,
      life: 50,
      maxLife: 50
    }]);

    // Brown sparkles
    for (let i = 0; i < 10; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1 + Math.random() * 3;
      particles.push({
        id: Math.random().toString(),
        x: c.x,
        y: c.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1,
        radius: 2 + Math.random() * 3,
        color: '#d2b48c',
        alpha: 1,
        life: 30,
        maxLife: 30
      });
    }
  };

  const handleBlockShatter = (b: Block) => {
    playSound('smash');
    const props = getMaterialProperties(b.material);
    const pts = props.scoreValue;
    onScoreChange(score + pts);
    setCameraShake(18);

    setFloatingScores(prev => [...prev, {
      id: Math.random().toString(),
      x: b.x,
      y: b.y,
      text: `+${pts}`,
      life: 40,
      maxLife: 40
    }]);

    // Create shatter bits
    const pieces = createShatterParticles(b.x, b.y, props.color, 24);
    particles.push(...pieces);
  };

  // Apply earthquake powerup
  useEffect(() => {
    if (earthquakeActive && blocks.length > 0) {
      playSound('shake');
      setCameraShake(35);
      
      blocks.forEach(b => {
        b.vx += (Math.random() - 0.5) * 5;
        b.vy -= 4 + Math.random() * 4; // shake upward!
        b.angularVelocity += (Math.random() - 0.5) * 0.4;
        b.health -= 25; // Apply direct damage
      });

      // Spawn dust clouds
      for (let i = 0; i < 20; i++) {
        particles.push({
          id: Math.random().toString(),
          x: Math.random() * CANVAS_WIDTH,
          y: GROUND_Y - 10,
          vx: (Math.random() - 0.5) * 4,
          vy: -Math.random() * 3,
          radius: 5 + Math.random() * 15,
          color: 'rgba(120, 110, 90, 0.45)',
          alpha: 1,
          life: 80,
          maxLife: 80
        });
      }
    }
  }, [earthquakeActive]);

  // Apply ice rain powerup
  useEffect(() => {
    if (iceRainActive && blocks.length > 0) {
      playSound('skill');
      setCameraShake(10);
      blocks.forEach(b => {
        b.frozen = true;
        b.material = 'ice'; // Convert everything to ice!
        b.health = 20; // Shatters instantly
      });

      // Ice spark visual cascade
      for (let i = 0; i < 40; i++) {
        particles.push({
          id: Math.random().toString(),
          x: Math.random() * CANVAS_WIDTH,
          y: Math.random() * 300,
          vx: (Math.random() - 0.5) * 1,
          vy: 2 + Math.random() * 3,
          radius: 2 + Math.random() * 4,
          color: 'rgba(173, 216, 230, 0.8)',
          alpha: 0.9,
          life: 100,
          maxLife: 100
        });
      }
    }
  }, [iceRainActive]);

  // Sync draw function ref
  const drawRef = useRef<() => void>(() => {});

  // Game Engine Frame Loop
  useEffect(() => {
    let animId: number;

    const loop = () => {
      // 1. Advance Physics Engine using static imports and stable refs
      const simState = {
        monkey: activeMonkeyRef.current,
        blocks: blocksRef.current,
        bananas: bananasRef.current,
        coconuts: coconutsRef.current,
        particles: particlesRef.current,
        score: scoreRef.current,
        difficulty: difficultyRef.current,
        bananaLocatorActive: bananaLocatorActiveRef.current
      };

      updatePhysics(
        simState,
        (b) => handleBlockShatter(b),
        (ban) => collectBananaScore(ban),
        (coc) => collectCoconutScore(coc)
      );

      // Sync local updates back to component state
      if (simState.monkey) {
        // If monkey stopped or fell way off screen
        const m = simState.monkey;
        const speed = Math.hypot(m.vx, m.vy);
        const offScreen = m.x < -100 || m.x > CANVAS_WIDTH + 100 || m.y > GROUND_Y + 80;
        const stopped = speed < 0.15 && slingStateRef.current === 'fired' && m.y >= GROUND_Y - m.radius - 10;

        if (offScreen || stopped) {
          setActiveMonkey(null);
          setSlingState('idle');
        } else {
          setActiveMonkey(m);

          // Magical Rainbow Trail particle generator when launched!
          if (slingStateRef.current === 'fired') {
            const rainbowColors = ['#ff2a5f', '#ff9f0a', '#ffd60a', '#30d158', '#64d2ff', '#bf5af2'];
            const col = rainbowColors[Math.floor(Math.random() * rainbowColors.length)];
            particlesRef.current.push({
              id: Math.random().toString(),
              x: m.x - m.vx * 0.8,
              y: m.y - m.vy * 0.8,
              vx: (Math.random() - 0.5) * 1.5 - m.vx * 0.1,
              vy: (Math.random() - 0.5) * 1.5 - m.vy * 0.1,
              radius: 3 + Math.random() * 5,
              color: col,
              alpha: 0.9,
              life: 25,
              maxLife: 25
            });
          }
        }
      }

      // 2. Decay floating scores
      setFloatingScores(prev => {
        return prev
          .map(fs => ({ ...fs, life: fs.life - 1, y: fs.y - 0.5 }))
          .filter(fs => fs.life > 0);
      });

      // 2.5 Update and animate active miracles
      setActiveMiracles(prev => {
        return prev
          .map(m => {
            const nextLife = m.life - 1;
            
            if (m.type === 'meteor' && m.meteors) {
              const updatedMeteors = m.meteors.map(met => {
                if (met.landed) return met;
                
                // Move towards target
                const dx = met.tx - met.x;
                const dy = met.ty - met.y;
                const dist = Math.hypot(dx, dy);
                
                if (dist < met.speed) {
                  // Landed! Damage blocks in radius
                  playSound('smash');
                  const radius = 130;
                  blocksRef.current.forEach(b => {
                    const dBlock = Math.hypot(b.x - met.tx, b.y - met.ty);
                    if (dBlock < radius) {
                      b.health -= 60;
                      if (b.health <= 0) {
                        handleBlockShatter(b);
                      }
                    }
                  });
                  
                  // Spawn visual meteor explosion fire particles
                  for (let i = 0; i < 15; i++) {
                    const angle = Math.random() * Math.PI * 2;
                    const sp = 2 + Math.random() * 8;
                    particlesRef.current.push({
                      id: Math.random().toString(),
                      x: met.tx,
                      y: met.ty,
                      vx: Math.cos(angle) * sp,
                      vy: Math.sin(angle) * sp - 2,
                      radius: 3 + Math.random() * 7,
                      color: ['#ff3300', '#ff9900', '#ffcc00', '#ffff00'][Math.floor(Math.random() * 4)],
                      alpha: 1,
                      life: 40,
                      maxLife: 40
                    });
                  }
                  
                  return { ...met, x: met.tx, y: met.ty, landed: true };
                } else {
                  const angle = Math.atan2(dy, dx);
                  return {
                    ...met,
                    x: met.x + Math.cos(angle) * met.speed,
                    y: met.y + Math.sin(angle) * met.speed
                  };
                }
              });
              
              return { ...m, life: nextLife, meteors: updatedMeteors };
            }
            
            if (m.type === 'tornado') {
              // Move across the screen
              const nextX = m.x + 8;
              // Suck up blocks
              blocksRef.current.forEach(b => {
                const dist = Math.abs(b.x - nextX);
                if (dist < 120 && b.y > 200) {
                  b.vy -= 1.8; // lift block up
                  b.vx += (Math.random() - 0.5) * 4;
                  b.health -= 1.5; // continuous wear damage
                  if (b.health <= 0) {
                    handleBlockShatter(b);
                  }
                }
              });
              
              // Spawn wind swirl dust particles
              for (let i = 0; i < 2; i++) {
                particlesRef.current.push({
                  id: Math.random().toString(),
                  x: nextX + (Math.random() - 0.5) * 60,
                  y: GROUND_Y - Math.random() * 250,
                  vx: (Math.random() - 0.5) * 3,
                  vy: -3 - Math.random() * 4,
                  radius: 5 + Math.random() * 12,
                  color: 'rgba(255,255,255,0.25)',
                  alpha: 0.8,
                  life: 30,
                  maxLife: 30
                });
              }
              
              return { ...m, life: nextLife, x: nextX };
            }
            
            return { ...m, life: nextLife };
          })
          .filter(m => m.life > 0);
      });

      // 3. Decay camera shake
      setCameraShake(prev => Math.max(0, prev * 0.9));

      // 4. Check Level Clear / Game Over conditions
      const allBananasGot = bananasRef.current.every(b => b.collected);
      if (bananasRef.current.length > 0 && allBananasGot) {
        if (!hasTriggeredEndRef.current) {
          hasTriggeredEndRef.current = true;
          // Star score threshold logic
          let stars = 1;
          if (scoreRef.current >= 45000) stars = 3;
          else if (scoreRef.current >= 25000) stars = 2;
          
          onLevelComplete(stars, monkeysLeftRef.current.length);
        }
      } else if (isInitializedRef.current && monkeysLeftRef.current.length === 0 && !activeMonkeyRef.current && slingStateRef.current === 'idle') {
        if (!hasTriggeredEndRef.current) {
          hasTriggeredEndRef.current = true;
          // Out of monkeys and none active - Game over!
          onGameOver();
        }
      }

      // 5. Draw Canvas
      if (drawRef.current) {
        drawRef.current();
      }

      animId = requestAnimationFrame(loop);
    };

    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, [levelId, onLevelComplete, onGameOver]);

  // Cartoon Monkey Vector Renderer Helpers
  const drawMonkeyFace = (ctx: CanvasRenderingContext2D, type: MonkeyType, x: number, y: number, r: number, skillUsed: boolean) => {
    ctx.save();
    ctx.translate(x, y);

    // Dynamic rotation based on rolling/velocity if launched
    if (activeMonkey && activeMonkey.type === type) {
      const rollAngle = activeMonkey.x * 0.02;
      ctx.rotate(rollAngle);
    }

    // Shadow
    ctx.shadowColor = 'rgba(0,0,0,0.3)';
    ctx.shadowBlur = 4;
    ctx.shadowOffsetY = 2;

    // Body/Head base color
    let primaryColor = '#8b5a2b'; // chimpanzee brown
    let secondaryColor = '#f5deb3'; // wheat snout
    let earColor = '#8b5a2b';

    if (type === 'gorilla') {
      primaryColor = '#2c3e50';
      secondaryColor = '#95a5a6';
      earColor = '#2c3e50';
    } else if (type === 'gibbon') {
      primaryColor = '#f1c40f';
      secondaryColor = '#f39c12';
      earColor = '#f1c40f';
    } else if (type === 'goldenSnub') {
      primaryColor = '#e67e22';
      secondaryColor = '#3498db'; // blue snub muzzle!
      earColor = '#e67e22';
    } else if (type === 'spider') {
      primaryColor = '#8e44ad';
      secondaryColor = '#ecc8f2';
      earColor = '#8e44ad';
    } else if (type === 'mandrill') {
      primaryColor = '#34495e';
      secondaryColor = '#e74c3c'; // red nose face
      earColor = '#34495e';
    } else if (type === 'lemur') {
      primaryColor = '#7f8c8d';
      secondaryColor = '#ecf0f1';
      earColor = '#2c3e50';
    } else if (type === 'baboon') {
      primaryColor = '#a0522d';
      secondaryColor = '#e74c3c';
      earColor = '#a0522d';
    }

    // Draw Ears
    ctx.shadowBlur = 0;
    ctx.fillStyle = earColor;
    ctx.beginPath();
    ctx.arc(-r * 0.85, -r * 0.1, r * 0.35, 0, Math.PI * 2);
    ctx.arc(r * 0.85, -r * 0.1, r * 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffb6c1'; // inner ear pink
    ctx.beginPath();
    ctx.arc(-r * 0.85, -r * 0.1, r * 0.18, 0, Math.PI * 2);
    ctx.arc(r * 0.85, -r * 0.1, r * 0.18, 0, Math.PI * 2);
    ctx.fill();

    // Head base
    ctx.fillStyle = primaryColor;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();

    // Heart-shaped face overlay (typical monkey design)
    ctx.fillStyle = secondaryColor;
    ctx.beginPath();
    ctx.arc(-r * 0.3, -r * 0.1, r * 0.45, 0, Math.PI * 2);
    ctx.arc(r * 0.3, -r * 0.1, r * 0.45, 0, Math.PI * 2);
    ctx.arc(0, r * 0.2, r * 0.6, 0, Math.PI * 2);
    ctx.fill();

    // Lemur specific stripes
    if (type === 'lemur') {
      ctx.fillStyle = '#2c3e50';
      ctx.beginPath();
      ctx.arc(-r * 0.35, -r * 0.1, r * 0.22, 0, Math.PI * 2);
      ctx.arc(r * 0.35, -r * 0.1, r * 0.22, 0, Math.PI * 2);
      ctx.fill();
    }

    // Eyes
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-r * 0.28, -r * 0.12, r * 0.18, 0, Math.PI * 2);
    ctx.arc(r * 0.28, -r * 0.12, r * 0.18, 0, Math.PI * 2);
    ctx.fill();

    // Pupils
    ctx.fillStyle = '#000000';
    ctx.beginPath();
    const pupilR = r * 0.09;
    // Look angry if gorilla
    if (type === 'gorilla') {
      ctx.arc(-r * 0.24, -r * 0.08, pupilR, 0, Math.PI * 2);
      ctx.arc(r * 0.24, -r * 0.08, pupilR, 0, Math.PI * 2);
    } else {
      ctx.arc(-r * 0.28, -r * 0.12, pupilR, 0, Math.PI * 2);
      ctx.arc(r * 0.28, -r * 0.12, pupilR, 0, Math.PI * 2);
    }
    ctx.fill();

    // Angry Eyebrows for Gorilla / Mandrill
    if (type === 'gorilla' || type === 'baboon') {
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-r * 0.5, -r * 0.3);
      ctx.lineTo(-r * 0.1, -r * 0.15);
      ctx.moveTo(r * 0.5, -r * 0.3);
      ctx.lineTo(r * 0.1, -r * 0.15);
      ctx.stroke();
    }

    // Mandrill red/blue nose strip
    if (type === 'mandrill') {
      ctx.fillStyle = '#3498db'; // blue cheeks
      ctx.fillRect(-r * 0.25, -r * 0.02, r * 0.5, r * 0.2);
      ctx.fillStyle = '#e74c3c'; // red nose
      ctx.fillRect(-r * 0.08, -r * 0.1, r * 0.16, r * 0.3);
    }

    // Mouth / Snout
    ctx.strokeStyle = 'rgba(0,0,0,0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    if (type === 'gorilla') {
      // Determined flat line
      ctx.moveTo(-r * 0.25, r * 0.35);
      ctx.lineTo(r * 0.25, r * 0.35);
    } else {
      // Smile!
      ctx.arc(0, r * 0.15, r * 0.25, 0.1 * Math.PI, 0.9 * Math.PI);
    }
    ctx.stroke();

    // Show ability glowing ring if skill not used and launched
    if (activeMonkey && activeMonkey.type === type && !skillUsed && slingState === 'fired') {
      ctx.strokeStyle = 'rgba(255, 242, 0, 0.85)';
      ctx.lineWidth = 3.5;
      ctx.shadowColor = '#fff200';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(0, 0, r + 5, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();
  };

  // Main Draw Canvas Function
  const draw = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear and handle canvas drawing context
    ctx.save();

    // A. Sky/Background (gradient)
    const activeLevel = levelId;
    const gradient = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
    if (activeLevel === 1) {
      gradient.addColorStop(0, '#11301e');
      gradient.addColorStop(0.5, '#1a4d2e');
      gradient.addColorStop(1, '#4f6f52');
    } else if (activeLevel === 2) {
      gradient.addColorStop(0, '#1d2b3a');
      gradient.addColorStop(0.5, '#234b6e');
      gradient.addColorStop(1, '#3a86c8');
    } else if (activeLevel === 3) {
      gradient.addColorStop(0, '#0d1b2a');
      gradient.addColorStop(0.5, '#1b263b');
      gradient.addColorStop(1, '#415a77');
    } else if (activeLevel === 4) {
      gradient.addColorStop(0, '#2b101d');
      gradient.addColorStop(0.5, '#4d1c34');
      gradient.addColorStop(1, '#8c3b68');
    } else if (activeLevel === 5) {
      gradient.addColorStop(0, '#30110d');
      gradient.addColorStop(0.5, '#521c17');
      gradient.addColorStop(1, '#8c362b');
    } else {
      gradient.addColorStop(0, '#110d30');
      gradient.addColorStop(0.5, '#1c1752');
      gradient.addColorStop(1, '#473fa8');
    }
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Backdrops: Jungle silhouettes, leaves, and ancient stone ruins
    ctx.fillStyle = 'rgba(0, 0, 0, 0.15)';
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y);
    ctx.quadraticCurveTo(300, 320, 600, GROUND_Y);
    ctx.quadraticCurveTo(900, 260, 1200, GROUND_Y);
    ctx.fill();

    ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y);
    ctx.quadraticCurveTo(200, 420, 500, GROUND_Y);
    ctx.quadraticCurveTo(800, 390, 1200, GROUND_Y);
    ctx.fill();

    // Jungle trees silhouettes left & right margins
    ctx.fillStyle = 'rgba(12, 35, 15, 0.4)';
    ctx.fillRect(0, 0, 80, CANVAS_HEIGHT);
    ctx.fillRect(CANVAS_WIDTH - 80, 0, 80, CANVAS_HEIGHT);

    // B. Draw Ground
    ctx.fillStyle = '#2d1e15'; // Dark soil
    ctx.fillRect(0, GROUND_Y, CANVAS_WIDTH, CANVAS_HEIGHT - GROUND_Y);
    
    // Green grass layer top
    ctx.fillStyle = '#4f7a28'; 
    ctx.fillRect(0, GROUND_Y, CANVAS_WIDTH, 18);
    ctx.fillStyle = '#83b342'; // Lighter grass accent
    ctx.fillRect(0, GROUND_Y, CANVAS_WIDTH, 6);

    // C. Draw Slingshot Stand
    ctx.strokeStyle = '#4e2d13';
    ctx.lineWidth = 14;
    ctx.lineCap = 'round';
    ctx.beginPath();
    // vertical pole
    ctx.moveTo(SLINGSHOT_X, SLINGSHOT_Y);
    ctx.lineTo(SLINGSHOT_X, GROUND_Y);
    ctx.stroke();

    // Y fork
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(SLINGSHOT_X, SLINGSHOT_Y);
    ctx.lineTo(SLINGSHOT_X - 18, SLINGSHOT_Y - 35);
    ctx.moveTo(SLINGSHOT_X, SLINGSHOT_Y);
    ctx.lineTo(SLINGSHOT_X + 18, SLINGSHOT_Y - 35);
    ctx.stroke();

    // D. Trajectory Preview Dots
    if (slingState === 'dragging' && trajectoryPoints.length > 0) {
      ctx.fillStyle = 'rgba(255, 235, 59, 0.85)';
      ctx.shadowColor = '#fbc02d';
      ctx.shadowBlur = 4;
      trajectoryPoints.forEach((pt, idx) => {
        if (idx % 2 === 0) {
          ctx.beginPath();
          // Dots fade out along the path
          ctx.arc(pt.x, pt.y, 4 * (1 - idx / trajectoryPoints.length), 0, Math.PI * 2);
          ctx.fill();
        }
      });
      ctx.shadowBlur = 0; // reset shadow
    }

    // E. Draw Blocks
    blocks.forEach(b => {
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(b.angle);

      const props = getMaterialProperties(b.material);

      // Material color and gradient
      const blockGrad = ctx.createLinearGradient(-b.width / 2, -b.height / 2, b.width / 2, b.height / 2);
      if (b.material === 'wood') {
        blockGrad.addColorStop(0, '#c27629');
        blockGrad.addColorStop(1, '#8f4f15');
      } else if (b.material === 'stone') {
        blockGrad.addColorStop(0, '#a1a1aa');
        blockGrad.addColorStop(1, '#52525b');
      } else {
        // Ice
        blockGrad.addColorStop(0, '#bfeeff');
        blockGrad.addColorStop(1, '#4faedb');
      }

      ctx.fillStyle = b.frozen ? 'rgba(0, 191, 255, 0.8)' : blockGrad;
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = b.material === 'wood' ? '#5a300d' : b.material === 'stone' ? '#27272a' : '#2b90b8';

      // Rounded rectangles
      ctx.beginPath();
      ctx.roundRect(-b.width / 2, -b.height / 2, b.width, b.height, 4);
      ctx.fill();
      ctx.stroke();

      // Wood block grains / ice frosting line textures
      if (b.material === 'wood') {
        ctx.strokeStyle = 'rgba(0,0,0,0.12)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(-b.width / 2.5, -b.height / 3);
        ctx.lineTo(b.width / 2.5, -b.height / 3);
        ctx.moveTo(-b.width / 2.2, b.height / 4);
        ctx.lineTo(b.width / 2.2, b.height / 4);
        ctx.stroke();
      } else if (b.material === 'ice') {
        ctx.strokeStyle = 'rgba(255,255,255,0.4)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(-b.width / 2.5, -b.height / 2.5);
        ctx.lineTo(-b.width / 2.5 + 10, -b.height / 2.5 + 10);
        ctx.stroke();
      }

      // Damage cracking based on health
      const hpRatio = b.health / b.maxHealth;
      if (hpRatio < 0.75) {
        ctx.strokeStyle = b.material === 'wood' ? 'rgba(60, 30, 0, 0.5)' : b.material === 'stone' ? 'rgba(0,0,0,0.6)' : 'rgba(255,255,255,0.7)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        // central crack
        ctx.moveTo(-b.width / 4, -b.height / 4);
        ctx.lineTo(0, b.height / 5);
        ctx.lineTo(b.width / 3, b.height / 4);
        
        if (hpRatio < 0.4) {
          // secondary cracking
          ctx.moveTo(b.width / 5, -b.height / 3);
          ctx.lineTo(-b.width / 4, b.height / 3);
        }
        ctx.stroke();
      }

      // Frozen overlay from Ice rain powerup
      if (b.frozen) {
        ctx.fillStyle = 'rgba(135, 206, 250, 0.35)';
        ctx.beginPath();
        ctx.roundRect(-b.width / 2, -b.height / 2, b.width, b.height, 4);
        ctx.fill();
        ctx.strokeStyle = '#00bfff';
        ctx.stroke();
      }

      ctx.restore();
    });

    // F. Draw Coconuts (husk circles with dots)
    coconuts.forEach(c => {
      if (c.collected) return;
      ctx.save();
      ctx.translate(c.x, c.y);

      // Shadow
      ctx.shadowColor = 'rgba(0,0,0,0.25)';
      ctx.shadowBlur = 4;
      ctx.shadowOffsetY = 2;

      // Outer brown sphere
      ctx.fillStyle = '#5c4033';
      ctx.beginPath();
      ctx.arc(0, 0, c.radius, 0, Math.PI * 2);
      ctx.fill();

      // Husk details
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#4a3329';
      ctx.beginPath();
      ctx.arc(-c.radius * 0.3, -c.radius * 0.1, c.radius * 0.15, 0, Math.PI * 2);
      ctx.arc(0, -c.radius * 0.35, c.radius * 0.15, 0, Math.PI * 2);
      ctx.arc(c.radius * 0.3, -c.radius * 0.1, c.radius * 0.15, 0, Math.PI * 2);
      ctx.fill();

      // Inner shell ring
      ctx.strokeStyle = '#7c5a43';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, c.radius * 0.85, 0, Math.PI * 2);
      ctx.stroke();

      ctx.restore();
    });

    // G. Draw Bananas (crescent shapes)
    bananas.forEach(b => {
      if (b.collected) return;

      // Draw hidden bananas as translucent yellow rings unless Target Item locator is active!
      if (b.isHidden && !bananaLocatorActive) {
        // Fully translucent, hidden from view! But can still be smashed!
        // To make it clear there is a hidden banana, we can draw a tiny faint question mark or glowing sparkle
        ctx.save();
        ctx.fillStyle = 'rgba(255, 235, 59, 0.15)';
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        return;
      }

      ctx.save();
      ctx.translate(b.x, b.y);

      // Banana Target Pinpoint highlight if locator active
      if (b.isHidden && bananaLocatorActive) {
        ctx.strokeStyle = 'rgba(255, 0, 0, 0.7)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, b.radius + 12, 0, Math.PI * 2);
        ctx.stroke();
        // Crosshair reticle
        ctx.beginPath();
        ctx.moveTo(-b.radius - 18, 0); ctx.lineTo(b.radius + 18, 0);
        ctx.moveTo(0, -b.radius - 18); ctx.lineTo(0, b.radius + 18);
        ctx.stroke();
      }

      // Drawn as cute curved golden crescent
      ctx.shadowColor = 'rgba(253, 224, 71, 0.6)';
      ctx.shadowBlur = 6;

      ctx.fillStyle = '#facc15'; // yellow banana
      ctx.beginPath();
      ctx.arc(0, 0, b.radius * 0.9, 0.25 * Math.PI, 1.25 * Math.PI);
      // cut crescent curve inner
      ctx.arc(b.radius * 0.35, -b.radius * 0.1, b.radius * 0.85, 1.25 * Math.PI, 0.25 * Math.PI, true);
      ctx.fill();

      // Stem tips (black/brown)
      ctx.fillStyle = '#422006';
      ctx.beginPath();
      ctx.arc(-b.radius * 0.65, -b.radius * 0.5, 3, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    });

    // H. Slingshot Elastic rubber band (when dragging)
    if (slingState === 'dragging' && activeMonkey) {
      ctx.strokeStyle = '#2d1502';
      ctx.lineWidth = 5;

      // Left branch band
      ctx.beginPath();
      ctx.moveTo(SLINGSHOT_X - 18, SLINGSHOT_Y - 32);
      ctx.lineTo(dragX, dragY);
      ctx.stroke();

      // Draw the active monkey centered on dragging location
      drawMonkeyFace(ctx, activeMonkey.type, dragX, dragY, activeMonkey.radius, activeMonkey.skillUsed);

      // Right branch band (behind monkey)
      ctx.beginPath();
      ctx.moveTo(SLINGSHOT_X + 18, SLINGSHOT_Y - 32);
      ctx.lineTo(dragX, dragY);
      ctx.stroke();
    }

    // I. Draw Active Monkey (launched in air)
    if (slingState === 'fired' && activeMonkey) {
      drawMonkeyFace(
        ctx, 
        activeMonkey.type, 
        activeMonkey.x, 
        activeMonkey.y, 
        activeMonkey.radius, 
        activeMonkey.skillUsed
      );
    } else if (slingState === 'idle' && activeMonkey) {
      // Resting inside slingshot
      drawMonkeyFace(
        ctx, 
        activeMonkey.type, 
        SLINGSHOT_X, 
        SLINGSHOT_Y - 20, 
        activeMonkey.radius, 
        activeMonkey.skillUsed
      );
    }

    // J. Draw Particles
    particles.forEach(p => {
      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // K. Draw Floating Score Texts
    floatingScores.forEach(fs => {
      ctx.save();
      ctx.font = 'bold 15px "JetBrains Mono", monospace';
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 3.5;
      ctx.shadowColor = 'rgba(0,0,0,0.5)';
      ctx.shadowBlur = 3;
      ctx.textAlign = 'center';
      
      const alpha = fs.life / fs.maxLife;
      ctx.globalAlpha = alpha;
      
      ctx.strokeText(fs.text, fs.x, fs.y);
      ctx.fillText(fs.text, fs.x, fs.y);
      ctx.restore();
    });

    // L. Draw Active Chamatkari Miracles
    activeMiracles.forEach(m => {
      if (m.type === 'lightning' && m.targets) {
        // Draw dramatic lightning bolts!
        ctx.save();
        ctx.strokeStyle = '#2efcfc';
        ctx.lineWidth = 4;
        ctx.shadowColor = '#00ffff';
        ctx.shadowBlur = 15;
        
        m.targets.forEach(t => {
          ctx.beginPath();
          ctx.moveTo(t.x, 0); // start from top
          
          // Generate realistic jagged lightning path segments
          let currX = t.x;
          const steps = 6;
          const segmentH = t.y / steps;
          
          for (let i = 1; i <= steps; i++) {
            const nextY = i * segmentH;
            const nextX = i === steps ? t.x : t.x + (Math.random() - 0.5) * 35;
            ctx.lineTo(nextX, nextY);
            currX = nextX;
          }
          ctx.stroke();
        });
        
        // Flash overlay effect for first 3 frames
        if (m.life > m.maxLife - 3) {
          ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
          ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
        }
        ctx.restore();
      } else if (m.type === 'meteor' && m.meteors) {
        // Draw falling meteors with trailing red/yellow tails!
        ctx.save();
        m.meteors.forEach(met => {
          if (met.landed) return;
          
          // Flame tail
          const grad = ctx.createRadialGradient(met.x, met.y, 2, met.x - 20, met.y - 20, 30);
          grad.addColorStop(0, '#ffff00');
          grad.addColorStop(0.3, '#ff9900');
          grad.addColorStop(0.7, 'rgba(255, 0, 0, 0.6)');
          grad.addColorStop(1, 'rgba(255, 0, 0, 0)');
          
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(met.x, met.y, 25, 0, Math.PI * 2);
          ctx.fill();
          
          // Meteor core
          ctx.fillStyle = '#4c3020';
          ctx.strokeStyle = '#2a1505';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(met.x, met.y, 10, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        });
        ctx.restore();
      } else if (m.type === 'tornado') {
        // Draw a spectacular swirling wind vortex!
        ctx.save();
        ctx.strokeStyle = 'rgba(200, 220, 245, 0.45)';
        ctx.lineWidth = 3;
        ctx.shadowColor = '#ffffff';
        ctx.shadowBlur = 4;
        
        const vortexHeight = 350;
        const startY = GROUND_Y;
        
        ctx.beginPath();
        for (let yOffset = 0; yOffset < vortexHeight; yOffset += 10) {
          const y = startY - yOffset;
          // Radius expands as it goes up
          const rad = 25 + yOffset * 0.35;
          const swirlSpeed = m.life * 0.25 + yOffset * 0.05;
          const x = m.x + Math.sin(swirlSpeed) * rad * 0.4;
          
          ctx.ellipse(x, y, rad, rad * 0.2, 0, 0, Math.PI * 2);
        }
        ctx.stroke();
        ctx.restore();
      }
    });

    ctx.restore(); // end camera shaking transform
  };

  useEffect(() => {
    drawRef.current = draw;
  }, [draw]);

  const triggerMagicMiracle = (type: 'lightning' | 'meteor' | 'tornado') => {
    if (magicCharges <= 0) return;
    setMagicCharges(prev => prev - 1);

    const id = Math.random().toString();
    if (type === 'lightning') {
      playSound('lightning');
      
      // Pick up to 4 random alive blocks
      const targets = blocks
        .filter(b => b.health > 0)
        .sort(() => Math.random() - 0.5)
        .slice(0, 4)
        .map(b => ({ x: b.x, y: b.y }));

      // Damage and shatter them
      blocks.forEach(b => {
        const isTarget = targets.some(t => t.x === b.x && t.y === b.y);
        if (isTarget) {
          b.health = 0; // shatter completely
          handleBlockShatter(b);
        }
      });

      // Add active miracle effect
      setActiveMiracles(prev => [...prev, {
        id,
        type: 'lightning',
        x: CANVAS_WIDTH / 2,
        y: 100,
        life: 25,
        maxLife: 25,
        targets
      }]);
    } else if (type === 'meteor') {
      playSound('meteor');
      
      // Setup falling meteors that drop on structures
      const targets = blocks
        .filter(b => b.health > 0)
        .sort(() => Math.random() - 0.5)
        .slice(0, 5)
        .map(b => ({ x: b.x, y: b.y }));

      // Fallbacks in case there are no blocks left
      while (targets.length < 5) {
        targets.push({ x: 500 + Math.random() * 500, y: GROUND_Y - 20 });
      }

      const meteors = targets.map((t, idx) => ({
        x: t.x - 250 - idx * 60,
        y: -100 - idx * 100,
        tx: t.x,
        ty: t.y,
        speed: 10 + Math.random() * 5,
        landed: false
      }));

      setActiveMiracles(prev => [...prev, {
        id,
        type: 'meteor',
        x: CANVAS_WIDTH / 2,
        y: 200,
        life: 80,
        maxLife: 80,
        meteors
      }]);
    } else if (type === 'tornado') {
      playSound('tornado');
      setActiveMiracles(prev => [...prev, {
        id,
        type: 'tornado',
        x: 50, // start from left
        y: GROUND_Y - 150,
        life: 120,
        maxLife: 120
      }]);
    }
  };

  return (
    <div className="relative w-full h-full flex flex-col select-none" ref={containerRef}>
      {/* Top HUD bar with high score, level stars target and sound controls */}
      <div className="absolute top-3 left-4 right-4 z-10 flex items-center justify-between pointer-events-none">
        
        {/* Score metrics */}
        <div className="bg-black/60 backdrop-blur-md px-4 py-2 rounded-xl border border-emerald-500/30 text-white flex items-center gap-6 pointer-events-auto">
          <div className="flex flex-col">
            <span className="text-[10px] text-emerald-400 font-mono uppercase tracking-wider">{t.score}</span>
            <span className="text-xl font-bold font-mono text-yellow-300">{score.toLocaleString()}</span>
          </div>
          <div className="w-[1px] h-8 bg-white/20" />
          <div className="flex flex-col">
            <span className="text-[10px] text-gray-400 font-mono uppercase tracking-wider">{t.highScore}</span>
            <span className="text-sm font-semibold font-mono text-gray-300">{highScore.toLocaleString()}</span>
          </div>
        </div>

        {/* Level Targets Star indicator */}
        <div className="bg-black/60 backdrop-blur-md px-4 py-2 rounded-xl border border-emerald-500/30 text-white flex items-center gap-2 pointer-events-auto">
          <span className="text-[11px] font-semibold uppercase font-mono tracking-wider text-yellow-300">{t.levelNum} {levelId}</span>
          <div className="flex items-center gap-1">
            <span className={`text-base ${score >= 10000 ? 'text-yellow-400' : 'text-gray-500'}`}>★</span>
            <span className={`text-base ${score >= 25000 ? 'text-yellow-400' : 'text-gray-500'}`}>★</span>
            <span className={`text-base ${score >= 45000 ? 'text-yellow-400' : 'text-gray-500'}`}>★</span>
          </div>
        </div>

        {/* Audio selector and restart button */}
        <div className="flex items-center gap-2 pointer-events-auto">
          <button 
            id="btn_sound_toggle"
            onClick={() => setMuted(!muted)}
            className="p-2.5 rounded-xl bg-black/60 border border-white/20 hover:border-emerald-400 text-white transition-all hover:bg-emerald-500/20"
          >
            {muted ? <VolumeX className="w-5 h-5 text-red-400" /> : <Volume2 className="w-5 h-5 text-emerald-400" />}
          </button>
          <button 
            id="btn_reset_level"
            onClick={onResetLevel}
            className="p-2.5 rounded-xl bg-black/60 border border-white/20 hover:border-emerald-400 text-white transition-all hover:bg-emerald-500/20"
          >
            <RotateCcw className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Trajectory tip overlay when waiting for launch */}
      {slingState === 'idle' && activeMonkey && (
        <div className="absolute top-20 left-1/2 -translate-x-1/2 bg-black/55 backdrop-blur-md px-4 py-1.5 rounded-full border border-yellow-500/30 pointer-events-none text-center">
          <span className="text-xs text-yellow-300 font-mono flex items-center gap-2 justify-center">
            <Zap className="w-3.5 h-3.5 animate-pulse" />
            {t.skillPrompt}
          </span>
        </div>
      )}

      {/* Screen Orientation Landscape guidance prompt */}
      {!isLandscape && !bypassLandscape && (
        <div className="absolute top-16 left-4 right-4 z-40 bg-slate-900/90 border border-emerald-500/50 backdrop-blur-md px-4 py-3 rounded-2xl shadow-2xl flex items-center justify-between gap-3 animate-fade-in pointer-events-auto">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 bg-emerald-500/10 rounded-lg text-emerald-400 text-xs">📱</div>
            <div className="flex flex-col text-left">
              <span className="text-xs font-black text-white tracking-wide uppercase">Mobile Gaming Mode</span>
              <span className="text-[10px] text-gray-300">Rotate device to landscape for a wider jungle view!</span>
            </div>
          </div>
          <button
            id="btn_bypass_landscape"
            onClick={() => setBypassLandscape(true)}
            className="px-3 py-1 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-[10px] rounded-lg transition-all"
          >
            Got it
          </button>
        </div>
      )}

      {/* Tap Skill Action button when fired */}
      {slingState === 'fired' && activeMonkey && !activeMonkey.skillUsed && (
        <button
          id="btn_trigger_monkey_skill"
          onClick={triggerSkillAction}
          className="absolute bottom-28 right-4 z-20 px-6 py-4 bg-yellow-400 border-2 border-yellow-600 text-black font-extrabold text-base rounded-2xl shadow-xl flex items-center gap-2 hover:bg-yellow-300 transition-all active:scale-95 cursor-pointer animate-bounce"
        >
          <Zap className="w-5 h-5 text-orange-600 animate-pulse" />
          {t.tapToSkill}
        </button>
      )}

      {/* Chamatkari Shakti (Magic Spells) control bar bottom-right */}
      <div className="absolute bottom-4 right-4 z-10 flex flex-col items-end gap-1 pointer-events-auto">
        <div className="bg-black/80 backdrop-blur-md px-3 py-2 rounded-2xl border border-yellow-500/40 flex flex-col gap-1.5 shadow-2xl">
          <div className="flex items-center justify-between gap-4">
            <span className="text-[10px] text-yellow-300 font-bold font-mono uppercase tracking-wider flex items-center gap-1">
              ✨ {levelId === 1 ? 'चमत्कारी शक्ति' : 'Chamatkar Spells'}
            </span>
            <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950/80 px-1.5 py-0.5 rounded-full border border-emerald-500/20">
              Charges: {magicCharges}
            </span>
          </div>
          
          <div className="flex items-center gap-1.5">
            <button
              id="btn_magic_lightning"
              disabled={magicCharges <= 0}
              onClick={() => triggerMagicMiracle('lightning')}
              className="px-2.5 py-1.5 bg-cyan-950/90 hover:bg-cyan-900 border border-cyan-500/40 hover:border-cyan-400 rounded-xl flex items-center gap-1 transition-all text-xs font-bold text-cyan-300 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed"
              title="Shatter structures with target lightning bolts"
            >
              <span>⚡</span> {levelId === 1 ? 'बिजली' : 'Lightning'}
            </button>
            <button
              id="btn_magic_meteor"
              disabled={magicCharges <= 0}
              onClick={() => triggerMagicMiracle('meteor')}
              className="px-2.5 py-1.5 bg-amber-950/90 hover:bg-amber-900 border border-amber-500/40 hover:border-amber-400 rounded-xl flex items-center gap-1 transition-all text-xs font-bold text-amber-300 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed"
              title="Rain explosive space meteors over constructions"
            >
              <span>☄️</span> {levelId === 1 ? 'उल्कापिंड' : 'Meteors'}
            </button>
            <button
              id="btn_magic_tornado"
              disabled={magicCharges <= 0}
              onClick={() => triggerMagicMiracle('tornado')}
              className="px-2.5 py-1.5 bg-indigo-950/90 hover:bg-indigo-900 border border-indigo-500/40 hover:border-indigo-400 rounded-xl flex items-center gap-1 transition-all text-xs font-bold text-indigo-300 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed"
              title="Summon sweeping tornado wind to swirl objects"
            >
              <span>🌪️</span> {levelId === 1 ? 'बवंडर' : 'Tornado'}
            </button>
          </div>
        </div>
      </div>

      {/* Interactive Slingshot Canvas rendering */}
      <canvas
        id="monkey_slingshot_game_canvas"
        ref={canvasRef}
        width={CANVAS_WIDTH}
        height={CANVAS_HEIGHT}
        className="w-full h-auto max-h-full bg-slate-950 block rounded-2xl cursor-crosshair overflow-hidden touch-none"
        onMouseDown={(e) => handleStart(e.clientX, e.clientY)}
        onMouseMove={(e) => handleMove(e.clientX, e.clientY)}
        onMouseUp={handleEnd}
        onMouseLeave={handleEnd}
        onTouchStart={(e) => {
          if (e.touches[0]) handleStart(e.touches[0].clientX, e.touches[0].clientY);
        }}
        onTouchMove={(e) => {
          if (e.touches[0]) handleMove(e.touches[0].clientX, e.touches[0].clientY);
        }}
        onTouchEnd={handleEnd}
      />

      {/* Unused monkeys available queue tray bottom left */}
      <div className="absolute bottom-4 left-4 z-10 flex items-center gap-2 pointer-events-none">
        <div className="bg-black/60 backdrop-blur-md px-3 py-2 rounded-xl border border-emerald-500/30 flex flex-col gap-1 pointer-events-auto">
          <span className="text-[9px] text-gray-400 font-mono uppercase tracking-wider">{t.remainingMonkeys}</span>
          <div className="flex items-center gap-2">
            {monkeysLeft.map((type, i) => (
              <div 
                key={i} 
                className="w-9 h-9 rounded-full bg-emerald-950 border border-emerald-500/50 flex items-center justify-center text-sm font-semibold text-white cursor-help shadow-lg"
                title={type}
              >
                {type === 'chimpanzee' && '🐒'}
                {type === 'gorilla' && '🦍'}
                {type === 'gibbon' && '🦧'}
                {type === 'goldenSnub' && '🦁'}
                {type === 'spider' && '🕷️'}
                {type === 'mandrill' && '👹'}
                {type === 'lemur' && '🦊'}
                {type === 'baboon' && '🐗'}
              </div>
            ))}
            {monkeysLeft.length === 0 && (
              <span className="text-xs text-red-400 font-mono font-semibold uppercase">Empty Queue!</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
