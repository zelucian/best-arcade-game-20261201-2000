// The falling things and the short-lived dressing around them. Entities own
// spawning and motion; the world owns what happens when they meet the drone.
import { FALL, FIELD, WAVE } from './config.js';
import { range } from './random.js';

export const KIND_MOTE = 'mote';
export const KIND_TEAL = 'teal';
export const KIND_SHARD = 'shard';

/** Spawn rates and speeds for a wave, all derived from config.js numbers. */
export function waveProfile(wave) {
  const speedScale = 1 + WAVE.speedGain * (wave - 1);
  return {
    speedScale,
    spawnEvery: Math.max(WAVE.spawnFloor, WAVE.spawnStart - WAVE.spawnGain * (wave - 1)),
    shardChance: Math.min(WAVE.shardCap, WAVE.shardStart + WAVE.shardGain * (wave - 1)),
  };
}

function makeFaller(random, wave) {
  const profile = waveProfile(wave);
  const roll = random();
  const x = range(random, 40, FIELD.width - 40);
  if (roll < profile.shardChance) {
    return {
      kind: KIND_SHARD, x, y: -30, radius: FALL.shardRadius,
      speed: (FALL.shardSpeed + range(random, 0, FALL.shardSpeedSpread)) * profile.speedScale,
      spin: range(random, -2.6, 2.6), angle: range(random, 0, Math.PI * 2),
      swayPhase: 0, swayAmp: 0, grazed: false, dead: false,
    };
  }
  const teal = random() < 0.16;
  return {
    kind: teal ? KIND_TEAL : KIND_MOTE, x, y: -24, radius: FALL.moteRadius,
    speed: ((teal ? FALL.tealSpeed : FALL.moteSpeed) + range(random, 0, FALL.moteSpeedSpread)) * profile.speedScale,
    spin: 0, angle: 0,
    swayPhase: range(random, 0, Math.PI * 2), swayAmp: range(random, 8, FALL.swayAmp),
    grazed: false, dead: false,
  };
}

/** Advance every faller; returns the ones that reached the floor this step. */
export function stepFallers(fallers, dt, time) {
  const grounded = [];
  for (const f of fallers) {
    f.y += f.speed * dt;
    if (f.swayAmp > 0) f.x += Math.sin(time * FALL.swayRate + f.swayPhase) * f.swayAmp * dt;
    if (f.kind === KIND_SHARD) f.angle += f.spin * dt;
    if (f.y - f.radius > FIELD.height - 46) grounded.push(f);
  }
  return grounded;
}

/** A spawner that drips fallers at the wave's rate. */
export function createSpawner(random) {
  let timer = 0.25;
  return {
    reset() { timer = 0.25; },
    /** Add due fallers to `fallers`; call once per step. */
    update(fallers, dt, wave) {
      timer -= dt;
      if (timer > 0) return;
      fallers.push(makeFaller(random, wave));
      timer = waveProfile(wave).spawnEvery * range(random, 0.72, 1.28);
    },
  };
}

// ---- particles and floaters: pure decoration, updated and drawn, never read
// by the rules, so they can be lavish without touching the game's fairness.

export function burst(list, x, y, color, count, speed) {
  for (let i = 0; i < count; i += 1) {
    const a = (i / count) * Math.PI * 2 + (i % 3) * 0.37;
    const v = speed * (0.4 + ((i * 7919) % 10) / 14);
    list.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, life: 0.5, age: 0, color, size: 3 + (i % 3) });
  }
}

export function stepParticles(list, dt) {
  for (const p of list) {
    p.age += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 320 * dt;
  }
  return list.filter((p) => p.age < p.life);
}

export function floater(list, x, y, text, color) {
  list.push({ x, y, text, color, age: 0, life: 0.95 });
}

export function stepFloaters(list, dt) {
  for (const f of list) { f.age += dt; f.y -= 44 * dt; }
  return list.filter((f) => f.age < f.life);
}
