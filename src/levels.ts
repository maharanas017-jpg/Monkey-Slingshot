/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { LevelConfig } from './types';

export const LEVELS: LevelConfig[] = [
  {
    id: 1,
    name: "Jungle Entrance",
    background: "linear-gradient(to bottom, #11301e, #1a4d2e, #4f6f52)",
    monkeys: ['chimpanzee', 'chimpanzee', 'gibbon', 'gorilla', 'spider', 'mandrill'],
    blocks: [
      // Simple base
      { x: 800, y: 550, width: 140, height: 30, material: 'wood' },
      // Left pillar
      { x: 750, y: 470, width: 25, height: 120, material: 'wood' },
      // Right pillar
      { x: 850, y: 470, width: 25, height: 120, material: 'wood' },
      // Roof plank
      { x: 800, y: 400, width: 160, height: 20, material: 'wood' },
      // Top central box
      { x: 800, y: 350, width: 50, height: 50, material: 'wood' }
    ],
    bananas: [
      { x: 800, y: 480, isHidden: false },
      { x: 800, y: 300, isHidden: true } // Hidden high up in the sky
    ],
    coconuts: [
      { x: 650, y: 550 },
      { x: 920, y: 550 }
    ],
    threeStarScore: 35000,
    twoStarScore: 20000,
    oneStarScore: 10000
  },
  {
    id: 2,
    name: "Stone Stronghold",
    background: "linear-gradient(to bottom, #1d2b3a, #234b6e, #3a86c8)",
    monkeys: ['chimpanzee', 'gorilla', 'baboon', 'lemur', 'goldenSnub', 'mandrill'],
    blocks: [
      // Stone foundation
      { x: 820, y: 540, width: 200, height: 40, material: 'stone' },
      // Pillars
      { x: 740, y: 440, width: 30, height: 140, material: 'stone' },
      { x: 820, y: 440, width: 30, height: 140, material: 'stone' },
      { x: 900, y: 440, width: 30, height: 140, material: 'stone' },
      // Roof crossbeams
      { x: 780, y: 360, width: 120, height: 20, material: 'wood' },
      { x: 860, y: 360, width: 120, height: 20, material: 'wood' },
      // Top stone block
      { x: 820, y: 300, width: 60, height: 60, material: 'stone' }
    ],
    bananas: [
      { x: 780, y: 460, isHidden: false },
      { x: 860, y: 460, isHidden: false },
      { x: 820, y: 240, isHidden: true } // Hidden behind the main stone roof block
    ],
    coconuts: [
      { x: 600, y: 550 },
      { x: 1000, y: 550 }
    ],
    threeStarScore: 50000,
    twoStarScore: 35000,
    oneStarScore: 18000
  },
  {
    id: 3,
    name: "Slippery Ice Palace",
    background: "linear-gradient(to bottom, #0d1b2a, #1b263b, #415a77)",
    monkeys: ['gibbon', 'gibbon', 'lemur', 'mandrill', 'spider', 'baboon'],
    blocks: [
      // Base platforms
      { x: 750, y: 550, width: 100, height: 30, material: 'ice' },
      { x: 900, y: 550, width: 100, height: 30, material: 'ice' },
      // Ice columns
      { x: 720, y: 460, width: 20, height: 140, material: 'ice' },
      { x: 780, y: 460, width: 20, height: 140, material: 'ice' },
      { x: 870, y: 460, width: 20, height: 140, material: 'ice' },
      { x: 930, y: 460, width: 20, height: 140, material: 'ice' },
      // Floating bridge
      { x: 825, y: 380, width: 240, height: 15, material: 'wood' },
      // Ice pyramids on top
      { x: 750, y: 330, width: 40, height: 80, material: 'ice' },
      { x: 900, y: 330, width: 40, height: 80, material: 'ice' }
    ],
    bananas: [
      { x: 750, y: 450, isHidden: false },
      { x: 900, y: 450, isHidden: false },
      { x: 825, y: 340, isHidden: true } // Hidden right on the center bridge
    ],
    coconuts: [
      { x: 670, y: 550 },
      { x: 825, y: 550 },
      { x: 980, y: 550 }
    ],
    threeStarScore: 45000,
    twoStarScore: 28000,
    oneStarScore: 15000
  },
  {
    id: 4,
    name: "Bento Bridges",
    background: "linear-gradient(to bottom, #2b101d, #4d1c34, #8c3b68)",
    monkeys: ['goldenSnub', 'goldenSnub', 'spider', 'gorilla', 'mandrill', 'lemur'],
    blocks: [
      // Left tower
      { x: 700, y: 540, width: 120, height: 30, material: 'wood' },
      { x: 660, y: 450, width: 20, height: 140, material: 'wood' },
      { x: 740, y: 450, width: 20, height: 140, material: 'wood' },
      { x: 700, y: 370, width: 130, height: 20, material: 'ice' },
      // Right tower
      { x: 920, y: 540, width: 120, height: 30, material: 'wood' },
      { x: 880, y: 450, width: 20, height: 140, material: 'wood' },
      { x: 960, y: 450, width: 20, height: 140, material: 'wood' },
      { x: 920, y: 370, width: 130, height: 20, material: 'ice' },
      // Arch bridge connecting them
      { x: 810, y: 310, width: 120, height: 20, material: 'wood' },
      { x: 810, y: 260, width: 40, height: 60, material: 'stone' }
    ],
    bananas: [
      { x: 700, y: 450, isHidden: false },
      { x: 920, y: 450, isHidden: false },
      { x: 810, y: 190, isHidden: true } // High above the stone cap
    ],
    coconuts: [
      { x: 610, y: 550 },
      { x: 810, y: 350 },
      { x: 1010, y: 550 }
    ],
    threeStarScore: 55000,
    twoStarScore: 38000,
    oneStarScore: 20000
  },
  {
    id: 5,
    name: "TNT Volcano Junction",
    background: "linear-gradient(to bottom, #30110d, #521c17, #8c362b)",
    monkeys: ['mandrill', 'gorilla', 'spider', 'chimpanzee', 'baboon', 'goldenSnub'],
    blocks: [
      // Central volcano-like stone structure
      { x: 800, y: 540, width: 260, height: 40, material: 'stone' },
      { x: 710, y: 440, width: 40, height: 140, material: 'stone' },
      { x: 890, y: 440, width: 40, height: 140, material: 'stone' },
      // Nested interior structure (fragile)
      { x: 800, y: 480, width: 120, height: 20, material: 'ice' },
      { x: 760, y: 420, width: 15, height: 90, material: 'ice' },
      { x: 840, y: 420, width: 15, height: 90, material: 'ice' },
      // Outer flanking wood pillars
      { x: 650, y: 490, width: 20, height: 140, material: 'wood' },
      { x: 950, y: 490, width: 20, height: 140, material: 'wood' },
      // Top roof capping
      { x: 800, y: 340, width: 240, height: 20, material: 'wood' },
      { x: 800, y: 290, width: 60, height: 60, material: 'stone' }
    ],
    bananas: [
      { x: 800, y: 420, isHidden: false },
      { x: 650, y: 390, isHidden: false },
      { x: 950, y: 390, isHidden: false },
      { x: 800, y: 220, isHidden: true } // High central hidden banana
    ],
    coconuts: [
      { x: 550, y: 550 },
      { x: 1050, y: 550 }
    ],
    threeStarScore: 65000,
    twoStarScore: 45000,
    oneStarScore: 25000
  },
  {
    id: 6,
    name: "Ultimate Banana Citadel",
    background: "linear-gradient(to bottom, #110d30, #1c1752, #473fa8)",
    monkeys: ['chimpanzee', 'gorilla', 'gibbon', 'goldenSnub', 'spider', 'mandrill', 'lemur', 'baboon'],
    blocks: [
      // Base layers (stone on bottom, wood on top)
      { x: 700, y: 550, width: 140, height: 30, material: 'stone' },
      { x: 900, y: 550, width: 140, height: 30, material: 'stone' },
      // Columns (Bottom floor)
      { x: 650, y: 470, width: 25, height: 120, material: 'stone' },
      { x: 750, y: 470, width: 25, height: 120, material: 'stone' },
      { x: 850, y: 470, width: 25, height: 120, material: 'stone' },
      { x: 950, y: 470, width: 25, height: 120, material: 'stone' },
      // Middle floor platform
      { x: 800, y: 400, width: 360, height: 20, material: 'wood' },
      // Middle columns (Ice for structural instability)
      { x: 700, y: 330, width: 20, height: 110, material: 'ice' },
      { x: 800, y: 330, width: 20, height: 110, material: 'ice' },
      { x: 900, y: 330, width: 20, height: 110, material: 'ice' },
      // Top floor platform
      { x: 800, y: 260, width: 240, height: 15, material: 'wood' },
      // Top crown
      { x: 750, y: 200, width: 15, height: 90, material: 'wood' },
      { x: 850, y: 200, width: 15, height: 90, material: 'wood' },
      { x: 800, y: 140, width: 140, height: 15, material: 'ice' }
    ],
    bananas: [
      { x: 700, y: 460, isHidden: false },
      { x: 900, y: 460, isHidden: false },
      { x: 750, y: 320, isHidden: false },
      { x: 850, y: 320, isHidden: false },
      { x: 800, y: 90, isHidden: true }, // Super high hidden banana
      { x: 800, y: 200, isHidden: true } // Mid floor hidden banana
    ],
    coconuts: [
      { x: 500, y: 550 },
      { x: 1100, y: 550 },
      { x: 800, y: 360 }
    ],
    threeStarScore: 90000,
    twoStarScore: 65000,
    oneStarScore: 35000
  }
];

export function getLevelConfig(levelId: number): LevelConfig {
  const staticConfig = LEVELS.find(l => l.id === levelId);
  if (staticConfig) return staticConfig;

  // Procedural generator for dynamic levels > 6
  const seedRandom = (offset: number) => {
    const x = Math.sin(levelId * 12.9898 + offset * 78.233) * 43758.5453;
    return x - Math.floor(x);
  };

  const name = `Jungle Canopy Lvl ${levelId}`;
  const bgHue = (levelId * 45) % 360;
  const background = `linear-gradient(to bottom, hsl(${bgHue}, 35%, 10%), hsl(${bgHue}, 30%, 18%), hsl(${bgHue}, 25%, 30%))`;

  const possibleMonkeys: ('chimpanzee' | 'gorilla' | 'gibbon' | 'goldenSnub' | 'spider' | 'mandrill' | 'lemur' | 'baboon')[] = [
    'chimpanzee', 'gorilla', 'gibbon', 'goldenSnub', 'spider', 'mandrill', 'lemur', 'baboon'
  ];

  const monkeysCount = 6;
  const monkeys: ('chimpanzee' | 'gorilla' | 'gibbon' | 'goldenSnub' | 'spider' | 'mandrill' | 'lemur' | 'baboon')[] = [];
  for (let i = 0; i < monkeysCount; i++) {
    const idx = Math.floor(seedRandom(i * 12) * possibleMonkeys.length);
    monkeys.push(possibleMonkeys[idx]);
  }

  const blocks: any[] = [];
  const rows = 2 + Math.min(4, Math.floor((levelId - 6) / 3));
  const centerX = 800 + (seedRandom(99) - 0.5) * 120;
  const baseY = 550;

  const materials: ('wood' | 'stone' | 'ice')[] = ['wood', 'stone', 'ice'];

  for (let r = 0; r < rows; r++) {
    const rowY = baseY - r * 95;
    const cols = Math.max(1, 4 - r);
    const material = materials[Math.floor(seedRandom(r * 33) * materials.length)];
    const w = 45 + Math.floor(seedRandom(r * 22) * 50);
    const h = 25 + Math.floor(seedRandom(r * 55) * 60);

    for (let c = 0; c < cols; c++) {
      const offset = (c - (cols - 1) / 2) * (w + 35);
      blocks.push({
        x: centerX + offset,
        y: rowY,
        width: w,
        height: h,
        material
      });
    }
  }

  const bananas: any[] = [];
  const bananasCount = 2 + Math.min(3, Math.floor((levelId - 6) / 4));
  for (let i = 0; i < bananasCount; i++) {
    const isHidden = seedRandom(i * 90) > 0.6;
    let bX = centerX + (seedRandom(i * 45) - 0.5) * 220;
    let bY = baseY - 120 - i * 65;
    if (isHidden) {
      bY -= 110;
    }
    bananas.push({ x: bX, y: bY, isHidden });
  }

  const coconuts: any[] = [];
  const coconutsCount = 2 + Math.min(2, Math.floor((levelId - 6) / 6));
  for (let i = 0; i < coconutsCount; i++) {
    coconuts.push({
      x: centerX - 200 + i * 150 + (seedRandom(i * 88) - 0.5) * 60,
      y: baseY
    });
  }

  const oneStarScore = 15000 + (levelId - 6) * 4000;
  const twoStarScore = 30000 + (levelId - 6) * 8000;
  const threeStarScore = 50000 + (levelId - 6) * 12000;

  return {
    id: levelId,
    name,
    background,
    monkeys,
    blocks,
    bananas,
    coconuts,
    threeStarScore,
    twoStarScore,
    oneStarScore
  };
};
