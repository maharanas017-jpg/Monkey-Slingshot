/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Block, Monkey, Banana, Coconut, Particle, BlockMaterial, MonkeyType, Difficulty } from './types';

export const CANVAS_WIDTH = 1200;
export const CANVAS_HEIGHT = 700;
export const GROUND_Y = 580;
export const GRAVITY = 0.28;
export const SLINGSHOT_X = 180;
export const SLINGSHOT_Y = 480;

// Particle helper
export function createShatterParticles(
  x: number,
  y: number,
  color: string,
  count = 12
): Particle[] {
  const particles: Particle[] = [];
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 1 + Math.random() * 5;
    const life = 30 + Math.random() * 30;
    particles.push({
      id: Math.random().toString(),
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - (1 + Math.random() * 2), // upward bias
      radius: 2 + Math.random() * 5,
      color,
      alpha: 1,
      life,
      maxLife: life
    });
  }
  return particles;
}

// Generate material colors and properties
export function getMaterialProperties(material: BlockMaterial): {
  color: string;
  maxHealth: number;
  mass: number;
  scoreValue: number;
} {
  switch (material) {
    case 'ice':
      return { color: 'rgba(165, 243, 252, 0.85)', maxHealth: 30, mass: 1, scoreValue: 500 };
    case 'stone':
      return { color: 'rgba(156, 163, 175, 0.95)', maxHealth: 150, mass: 4, scoreValue: 1500 };
    case 'wood':
    default:
      return { color: 'rgba(217, 119, 6, 0.9)', maxHealth: 60, mass: 2, scoreValue: 800 };
  }
}

// Math helpers
function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

// 1. Dry run trajectory helper
export function getTrajectoryPoints(
  startX: number,
  startY: number,
  vx: number,
  vy: number,
  pointsCount = 30
): { x: number; y: number }[] {
  const points: { x: number; y: number }[] = [];
  let x = startX;
  let y = startY;
  let curVx = vx;
  let curVy = vy;

  for (let i = 0; i < pointsCount; i++) {
    points.push({ x, y });
    curVy += GRAVITY;
    x += curVx;
    y += curVy;

    // Stop at ground
    if (y >= GROUND_Y) {
      points.push({ x, y: GROUND_Y });
      break;
    }
  }
  return points;
}

// 2. Main Physics Step
export function updatePhysics(
  gameState: {
    monkey: { x: number; y: number; vx: number; vy: number; radius: number; mass: number; type: MonkeyType; skillUsed: boolean } | null;
    blocks: Block[];
    bananas: Banana[];
    coconuts: Coconut[];
    particles: Particle[];
    score: number;
    difficulty: 'easy' | 'medium' | 'hard';
    bananaLocatorActive: boolean;
  },
  onBlockDestroy: (block: Block) => void,
  onBananaCollected: (banana: Banana) => void,
  onCoconutCollected: (coconut: Coconut) => void
) {
  const SUB_STEPS = 6; // High frequency sub-stepping for simulation stability
  const dt = 1 / SUB_STEPS;

  const dmgMultiplier = gameState.difficulty === 'easy' ? 1.5 : gameState.difficulty === 'hard' ? 0.75 : 1.0;

  for (let step = 0; step < SUB_STEPS; step++) {
    // A. Update Active Monkey Position & Gravity
    if (gameState.monkey) {
      const m = gameState.monkey;
      m.vy += GRAVITY * dt;
      m.x += m.vx * dt;
      m.y += m.vy * dt;

      // Special Spider Monkey Magnet behavior: pull fruit closer
      if (m.type === 'spider' && m.skillUsed) {
        // pull active bananas and coconuts
        gameState.bananas.forEach(b => {
          if (!b.collected) {
            const dx = m.x - b.x;
            const dy = m.y - b.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 280) {
              const force = (280 - dist) * 0.05 * dt;
              b.x += (dx / dist) * force;
              b.y += (dy / dist) * force;
            }
          }
        });
        gameState.coconuts.forEach(c => {
          if (!c.collected) {
            const dx = m.x - c.x;
            const dy = m.y - c.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 280) {
              const force = (280 - dist) * 0.05 * dt;
              c.x += (dx / dist) * force;
              c.y += (dy / dist) * force;
            }
          }
        });
      }

      // Monkey ground collision
      if (m.y + m.radius >= GROUND_Y) {
        m.y = GROUND_Y - m.radius;
        // Bounce a bit
        m.vy = -m.vy * 0.35;
        m.vx *= 0.85; // friction
      }

      // Screen boundaries
      if (m.x - m.radius < 0) {
        m.x = m.radius;
        m.vx = -m.vx * 0.5;
      } else if (m.x + m.radius > CANVAS_WIDTH) {
        m.x = CANVAS_WIDTH - m.radius;
        m.vx = -m.vx * 0.5;
      }
    }

    // B. Update Block Physics
    gameState.blocks.forEach(b => {
      // Apply gravity
      b.vy += GRAVITY * dt;

      // Update positions
      b.x += b.vx * dt;
      b.y += b.vy * dt;

      // Slide or apply friction
      b.vx *= Math.pow(0.98, dt);
      b.vy *= Math.pow(0.99, dt);

      // Apply angular drag / stability
      b.angle += b.angularVelocity * dt;
      b.angularVelocity *= Math.pow(0.95, dt);

      // Ground collision for blocks
      const halfH = b.height / 2;
      const bottom = b.y + halfH;
      if (bottom >= GROUND_Y) {
        const penetration = bottom - GROUND_Y;
        b.y -= penetration;
        
        // Impact on hitting ground
        if (b.vy > 1.5) {
          const dmg = b.vy * 8 * b.mass * dmgMultiplier;
          b.health -= dmg;
        }

        b.vy = -b.vy * 0.15; // little bounce
        b.vx *= 0.8; // ground friction
        b.angularVelocity *= 0.7; // angular friction
      }

      // Screen limits
      const halfW = b.width / 2;
      if (b.x - halfW < 0) {
        b.x = halfW;
        b.vx = -b.vx * 0.3;
      } else if (b.x + halfW > CANVAS_WIDTH) {
        b.x = CANVAS_WIDTH - halfW;
        b.vx = -b.vx * 0.3;
      }
    });

    // C. Collision Resolution: Monkey with Blocks
    if (gameState.monkey) {
      const m = gameState.monkey;
      gameState.blocks.forEach(b => {
        // Find closest point on block to monkey circle
        const halfW = b.width / 2;
        const halfH = b.height / 2;

        // Simple local coordinates rotation support if block has angle
        // For physics simplicity and robustness, we check axis-aligned bounding box or rotated projection.
        // A highly stable approximation for rotated boxes is using the rotated local coordinates:
        const cos = Math.cos(-b.angle);
        const sin = Math.sin(-b.angle);
        const localX = cos * (m.x - b.x) - sin * (m.y - b.y);
        const localY = sin * (m.x - b.x) + cos * (m.y - b.y);

        const closestX = clamp(localX, -halfW, halfW);
        const closestY = clamp(localY, -halfH, halfH);

        const dxLocal = localX - closestX;
        const dyLocal = localY - closestY;
        const distSq = dxLocal * dxLocal + dyLocal * dyLocal;

        if (distSq < m.radius * m.radius) {
          const dist = Math.sqrt(distSq) || 0.001;
          const overlap = m.radius - dist;

          // Convert penetration vector back to world coordinates
          const worldCos = Math.cos(b.angle);
          const worldSin = Math.sin(b.angle);
          const nx = (dxLocal / dist) * worldCos - (dyLocal / dist) * worldSin;
          const ny = (dxLocal / dist) * worldSin + (dyLocal / dist) * worldCos;

          // Push apart based on mass ratio (monkey is very strong, behaves as a dynamic bullet)
          const totalMass = m.mass + b.mass;
          const monkeyRatio = b.mass / totalMass;
          const blockRatio = m.mass / totalMass;

          m.x += nx * overlap * monkeyRatio;
          m.y += ny * overlap * monkeyRatio;
          b.x -= nx * overlap * blockRatio;
          b.y -= ny * overlap * blockRatio;

          // Velocity impulse response
          const rvx = m.vx - b.vx;
          const rvy = m.vy - b.vy;
          const velAlongNormal = rvx * nx + rvy * ny;

          if (velAlongNormal > 0) {
            // Restitution bounce factor
            const e = m.type === 'lemur' && m.skillUsed ? 1.3 : 0.45; 
            const impulseScalar = -(1 + e) * velAlongNormal / (1 / m.mass + 1 / b.mass);

            m.vx += (impulseScalar / m.mass) * nx;
            m.vy += (impulseScalar / m.mass) * ny;
            b.vx -= (impulseScalar / b.mass) * nx;
            b.vy -= (impulseScalar / b.mass) * ny;

            // Apply angular rotation to block based on where it was hit
            const contactOffsetX = (closestX / halfW); // range -1 to 1
            b.angularVelocity += -contactOffsetX * velAlongNormal * 0.08 * (m.mass / b.mass);

            // Deal health damage to block
            const impactForce = Math.abs(velAlongNormal) * m.mass;
            const dmg = impactForce * 12 * dmgMultiplier;
            b.health -= b.frozen ? dmg * 3 : dmg; // Frozen blocks take triple damage!
          }
        }
      });
    }

    // D. Collision Resolution: Block with Block (Smashes and structures collapsing)
    for (let i = 0; i < gameState.blocks.length; i++) {
      const b1 = gameState.blocks[i];
      const halfW1 = b1.width / 2;
      const halfH1 = b1.height / 2;

      for (let j = i + 1; j < gameState.blocks.length; j++) {
        const b2 = gameState.blocks[j];
        const halfW2 = b2.width / 2;
        const halfH2 = b2.height / 2;

        // Calculate overlap
        const dx = b2.x - b1.x;
        const dy = b2.y - b1.y;

        const overlapX = (halfW1 + halfW2) - Math.abs(dx);
        const overlapY = (halfH1 + halfH2) - Math.abs(dy);

        if (overlapX > 0 && overlapY > 0) {
          // Resolve along min axis
          if (overlapX < overlapY) {
            const signX = dx > 0 ? 1 : -1;
            const totalMass = b1.mass + b2.mass;

            b1.x -= signX * overlapX * (b2.mass / totalMass);
            b2.x += signX * overlapX * (b1.mass / totalMass);

            // Speed swap / impulse
            const rvx = b2.vx - b1.vx;
            const normalForceX = rvx * signX;
            if (normalForceX < 0) {
              const e = 0.15;
              const impulse = -(1 + e) * rvx / (1 / b1.mass + 1 / b2.mass);
              b1.vx -= (impulse / b1.mass);
              b2.vx += (impulse / b2.mass);

              // Little tilt damage
              if (Math.abs(rvx) > 1.2) {
                const bDmg = Math.abs(rvx) * 4 * dmgMultiplier;
                b1.health -= b1.frozen ? bDmg * 3 : bDmg;
                b2.health -= b2.frozen ? bDmg * 3 : bDmg;
              }
            }
          } else {
            const signY = dy > 0 ? 1 : -1;
            const totalMass = b1.mass + b2.mass;

            b1.y -= signY * overlapY * (b2.mass / totalMass);
            b2.y += signY * overlapY * (b1.mass / totalMass);

            // Speed swap / impulse
            const rvy = b2.vy - b1.vy;
            const normalForceY = rvy * signY;
            if (normalForceY < 0) {
              const e = 0.1;
              const impulse = -(1 + e) * rvy / (1 / b1.mass + 1 / b2.mass);
              b1.vy -= (impulse / b1.mass);
              b2.vy += (impulse / b2.mass);

              // Sliding friction
              const rvx = b2.vx - b1.vx;
              b1.vx += rvx * 0.15;
              b2.vx -= rvx * 0.15;

              // Tilt blocks slightly on vertical stacks
              const offsetRatio = (b2.x - b1.x) / (halfW1 + halfW2);
              b1.angularVelocity -= offsetRatio * 0.05;
              b2.angularVelocity += offsetRatio * 0.05;

              if (Math.abs(rvy) > 1.2) {
                const bDmg = Math.abs(rvy) * 4 * dmgMultiplier;
                b1.health -= b1.frozen ? bDmg * 3 : bDmg;
                b2.health -= b2.frozen ? bDmg * 3 : bDmg;
              }
            }
          }
        }
      }
    }

    // E. Overlap check: Fruit (Bananas/Coconuts) with Monkey and falling structures
    gameState.bananas.forEach(b => {
      if (b.collected) return;

      // 1. Check active monkey collision
      if (gameState.monkey) {
        const m = gameState.monkey;
        const dist = Math.hypot(m.x - b.x, m.y - b.y);
        if (dist < m.radius + b.radius) {
          b.collected = true;
          onBananaCollected(b);
          return;
        }
      }

      // 2. Check blocks collision - falling structures can smash/collect bananas!
      gameState.blocks.forEach(blk => {
        const halfW = blk.width / 2;
        const halfH = blk.height / 2;
        const closestX = clamp(b.x, blk.x - halfW, blk.x + halfW);
        const closestY = clamp(b.y, blk.y - halfH, blk.y + halfH);
        const dist = Math.hypot(b.x - closestX, b.y - closestY);

        if (dist < b.radius) {
          // If the block is moving or collapsing
          const speed = Math.hypot(blk.vx, blk.vy);
          if (speed > 0.8) {
            b.collected = true;
            onBananaCollected(b);
          }
        }
      });
    });

    gameState.coconuts.forEach(c => {
      if (c.collected) return;

      // 1. Check active monkey collision
      if (gameState.monkey) {
        const m = gameState.monkey;
        const dist = Math.hypot(m.x - c.x, m.y - c.y);
        if (dist < m.radius + c.radius) {
          c.collected = true;
          onCoconutCollected(c);
          return;
        }
      }

      // 2. Check blocks collision
      gameState.blocks.forEach(blk => {
        const halfW = blk.width / 2;
        const halfH = blk.height / 2;
        const closestX = clamp(c.x, blk.x - halfW, blk.x + halfW);
        const closestY = clamp(c.y, blk.y - halfH, blk.y + halfH);
        const dist = Math.hypot(c.x - closestX, c.y - closestY);

        if (dist < c.radius) {
          const speed = Math.hypot(blk.vx, blk.vy);
          if (speed > 0.6) {
            c.collected = true;
            onCoconutCollected(c);
          }
        }
      });
    });
  }

  // F. Filter out destroyed blocks & trigger achievements/score!
  const aliveBlocks: Block[] = [];
  gameState.blocks.forEach(b => {
    if (b.health <= 0) {
      onBlockDestroy(b);
    } else {
      aliveBlocks.push(b);
    }
  });
  gameState.blocks = aliveBlocks;

  // G. Update particles (Decay life and gravity)
  gameState.particles.forEach(p => {
    p.life--;
    p.vy += 0.08; // slow particles gravity
    p.x += p.vx;
    p.y += p.vy;
    p.alpha = Math.max(0, p.life / p.maxLife);
  });
  gameState.particles = gameState.particles.filter(p => p.life > 0);
}

// 3. Ability Activation Functions
export function triggerMonkeySkill(
  monkey: { x: number; y: number; vx: number; vy: number; radius: number; mass: number; type: MonkeyType; skillUsed: boolean },
  gameState: {
    monkey: any;
    blocks: Block[];
    bananas: Banana[];
    coconuts: Coconut[];
    particles: Particle[];
    score: number;
    difficulty: Difficulty;
    bananaLocatorActive: boolean;
  },
  onBananaCollected: (banana: Banana) => void
): Particle[] {
  if (monkey.skillUsed) return [];
  monkey.skillUsed = true;

  const particles: Particle[] = [];

  switch (monkey.type) {
    case 'gorilla':
      // Heavy slam downward
      monkey.vx *= 0.2; // Halt forward speed
      monkey.vy = 22;   // Heavy fast downward speed
      monkey.mass = 12; // Increase weight for massive smash
      // Spawn dust burst
      for (let i = 0; i < 15; i++) {
        particles.push({
          id: Math.random().toString(),
          x: monkey.x,
          y: monkey.y,
          vx: (Math.random() - 0.5) * 6,
          vy: -Math.random() * 4,
          radius: 3 + Math.random() * 4,
          color: '#8b5a2b',
          alpha: 1,
          life: 40,
          maxLife: 40
        });
      }
      break;

    case 'gibbon':
      // Jet boost forward
      const currentSpeed = Math.hypot(monkey.vx, monkey.vy) || 1;
      const angle = Math.atan2(monkey.vy, monkey.vx);
      monkey.vx = Math.cos(angle) * (currentSpeed * 2.2);
      monkey.vy = Math.sin(angle) * (currentSpeed * 1.5);
      // Spawn rocket trails
      for (let i = 0; i < 20; i++) {
        particles.push({
          id: Math.random().toString(),
          x: monkey.x - Math.cos(angle) * 15,
          y: monkey.y - Math.sin(angle) * 15,
          vx: -Math.cos(angle) * (3 + Math.random() * 5) + (Math.random() - 0.5) * 2,
          vy: -Math.sin(angle) * (3 + Math.random() * 5) + (Math.random() - 0.5) * 2,
          radius: 2 + Math.random() * 3,
          color: i % 2 === 0 ? '#ff9f1c' : '#ff4757',
          alpha: 1,
          life: 25,
          maxLife: 25
        });
      }
      break;

    case 'mandrill':
      // EXPLOSION skill!
      // Shatter blocks in surrounding radius
      const explX = monkey.x;
      const explY = monkey.y;
      const radius = 180;
      const maxForce = 18;

      gameState.blocks.forEach(b => {
        const dx = b.x - explX;
        const dy = b.y - explY;
        const dist = Math.hypot(dx, dy) || 1;
        if (dist < radius) {
          const forceRatio = (radius - dist) / radius;
          const force = forceRatio * maxForce;
          b.vx += (dx / dist) * force * (1 / b.mass);
          b.vy += (dy / dist) * force * (1 / b.mass) - 3; // lift upward
          b.angularVelocity += (Math.random() - 0.5) * forceRatio * 0.5;
          b.health -= forceRatio * 180; // Heavy damage close up
        }
      });

      // Blast bananas and coconuts outward or collect
      gameState.bananas.forEach(b => {
        if (!b.collected) {
          const dist = Math.hypot(b.x - explX, b.y - explY);
          if (dist < radius + 20) {
            b.collected = true;
            onBananaCollected(b);
          }
        }
      });

      // Spawn fiery particles
      for (let i = 0; i < 40; i++) {
        const a = Math.random() * Math.PI * 2;
        const s = 2 + Math.random() * 8;
        particles.push({
          id: Math.random().toString(),
          x: explX,
          y: explY,
          vx: Math.cos(a) * s,
          vy: Math.sin(a) * s,
          radius: 4 + Math.random() * 8,
          color: i % 3 === 0 ? '#ff4757' : i % 3 === 1 ? '#ffa502' : '#ff7f50',
          alpha: 1,
          life: 45 + Math.random() * 20,
          maxLife: 65
        });
      }
      // Monkey dies on explosion
      monkey.y = GROUND_Y + 100; // remove from screen
      break;

    case 'baboon':
      // Sonic scream pushes structures forward!
      const screamAngle = Math.atan2(monkey.vy, monkey.vx);
      const coneRadius = 260;

      gameState.blocks.forEach(b => {
        const dx = b.x - monkey.x;
        const dy = b.y - monkey.y;
        const dist = Math.hypot(dx, dy) || 1;
        if (dist < coneRadius) {
          const blockAngle = Math.atan2(dy, dx);
          // Check if block is roughly in front of flight path (-45 to +45 deg)
          let angleDiff = Math.abs(blockAngle - screamAngle);
          if (angleDiff > Math.PI) angleDiff = Math.PI * 2 - angleDiff;

          if (angleDiff < Math.PI / 4) {
            const force = (coneRadius - dist) * 0.08;
            b.vx += Math.cos(blockAngle) * force;
            b.vy += Math.sin(blockAngle) * force - 1.5;
            b.health -= (coneRadius - dist) * 0.35; // scream deals sonic pressure damage
          }
        }
      });

      // Sonic visual ring particles
      for (let i = 0; i < 15; i++) {
        const sa = screamAngle + (Math.random() - 0.5) * (Math.PI / 3);
        const s = 4 + Math.random() * 6;
        particles.push({
          id: Math.random().toString(),
          x: monkey.x,
          y: monkey.y,
          vx: Math.cos(sa) * s,
          vy: Math.sin(sa) * s,
          radius: 1.5 + Math.random() * 2,
          color: 'rgba(255, 255, 255, 0.75)',
          alpha: 0.8,
          life: 30,
          maxLife: 30
        });
      }
      break;

    case 'goldenSnub':
      // Handled in parent App component by duplicating active monkeys
      break;

    case 'lemur':
      // Tail bounce boost
      monkey.vy = -14; // High bounce jump
      monkey.vx += 3;  // slight forward nudge
      for (let i = 0; i < 8; i++) {
        particles.push({
          id: Math.random().toString(),
          x: monkey.x,
          y: monkey.y + 10,
          vx: (Math.random() - 0.5) * 5,
          vy: Math.random() * 2 + 1,
          radius: 2 + Math.random() * 3,
          color: '#a4b0be',
          alpha: 1,
          life: 20,
          maxLife: 20
        });
      }
      break;

    case 'spider':
      // Spawns a beautiful purple gravity vortex visual
      for (let i = 0; i < 25; i++) {
        const a = Math.random() * Math.PI * 2;
        const r = 40 + Math.random() * 60;
        particles.push({
          id: Math.random().toString(),
          x: monkey.x + Math.cos(a) * r,
          y: monkey.y + Math.sin(a) * r,
          vx: -Math.cos(a) * 3,
          vy: -Math.sin(a) * 3,
          radius: 1.5 + Math.random() * 2,
          color: '#9b59b6',
          alpha: 0.9,
          life: 25,
          maxLife: 25
        });
      }
      break;

    default:
      break;
  }

  return particles;
}
