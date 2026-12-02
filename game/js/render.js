// Everything the eye sees of the world itself: the starfield deck, the drone,
// the falling motes and shards, and the particle dressing. Text — the HUD and
// the screens — is hud.js's job; this file never writes a word.
import { COLORS, DRONE, FIELD } from './config.js';
import { KIND_SHARD, KIND_TEAL } from './entities.js';

// A fixed starfield, placed once from a simple hash so it never flickers.
const STARS = [];
for (let i = 0; i < 110; i += 1) {
  STARS.push({ x: (i * 379) % FIELD.width, y: (i * 211) % (FIELD.height - 120), r: (i % 3) * 0.7 + 0.7, tw: (i % 5) * 0.4 });
}

export function drawWorld(ctx, world) {
  const { state } = world;
  ctx.save();
  if (state.shake > 0) {
    const m = state.shake * 14;
    ctx.translate((Math.sin(state.time * 91) * m) || 0, (Math.cos(state.time * 83) * m * 0.6) || 0);
  }

  const sky = ctx.createLinearGradient(0, 0, 0, FIELD.height);
  sky.addColorStop(0, COLORS.sky);
  sky.addColorStop(1, COLORS.skyLow);
  ctx.fillStyle = sky;
  ctx.fillRect(-20, -20, FIELD.width + 40, FIELD.height + 40);

  ctx.fillStyle = COLORS.star;
  for (const s of STARS) {
    ctx.globalAlpha = 0.35 + 0.3 * Math.sin(state.time * 1.7 + s.tw);
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  drawDeck(ctx, state.time);
  for (const f of world.fallers) drawFaller(ctx, f, state.time);
  drawDrone(ctx, state);
  drawParticles(ctx, world.particles);

  if (state.flash > 0) {
    ctx.fillStyle = `rgba(255, 45, 85, ${state.flash * 0.55})`;
    ctx.fillRect(-20, -20, FIELD.width + 40, FIELD.height + 40);
  }
  ctx.restore();
}

function drawDeck(ctx, time) {
  const floorY = FIELD.height - 46;
  ctx.strokeStyle = COLORS.grid;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, floorY + 14);
  ctx.lineTo(FIELD.width, floorY + 14);
  ctx.stroke();
  ctx.globalAlpha = 0.5;
  ctx.lineWidth = 1;
  for (let i = 0; i < 9; i += 1) {
    const x = ((i * 173 + time * 12) % (FIELD.width + 120)) - 60;
    ctx.beginPath();
    ctx.moveTo(x, floorY + 14);
    ctx.lineTo(x - 34, FIELD.height);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // The deck light strip pulses toward the drone's line so the floor reads at a glance.
  ctx.fillStyle = COLORS.droneDark;
  ctx.fillRect(0, floorY + 12, FIELD.width, 3);
}

function drawDrone(ctx, state) {
  const x = state.droneX;
  const y = DRONE.deckY;
  const blink = state.invulnerable > 0 && Math.floor(state.time * 14) % 2 === 0;
  ctx.save();
  if (blink) ctx.globalAlpha = 0.35;

  // Scoop: a glowing open arc the motes fall into.
  ctx.strokeStyle = COLORS.scoop;
  ctx.lineWidth = 6;
  ctx.shadowColor = COLORS.drone;
  ctx.shadowBlur = 16;
  ctx.beginPath();
  ctx.arc(x, y + 16, DRONE.width / 2, Math.PI * 1.08, Math.PI * 1.92);
  ctx.stroke();
  ctx.shadowBlur = 0;

  // Hull: a rounded wedge with a bright eye.
  ctx.fillStyle = COLORS.drone;
  ctx.beginPath();
  ctx.moveTo(x - 34, y + 26);
  ctx.lineTo(x + 34, y + 26);
  ctx.lineTo(x + 20, y + 46);
  ctx.lineTo(x - 20, y + 46);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = COLORS.droneDark;
  ctx.fillRect(x - 20, y + 40, 40, 6);
  ctx.fillStyle = '#eaffff';
  ctx.beginPath();
  ctx.arc(x, y + 33, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawFaller(ctx, f, time) {
  if (f.kind === KIND_SHARD) {
    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.rotate(f.angle);
    ctx.fillStyle = COLORS.shard;
    ctx.shadowColor = COLORS.shard;
    ctx.shadowBlur = 14;
    ctx.beginPath();
    const r = f.radius;
    ctx.moveTo(0, -r);
    ctx.lineTo(r * 0.42, -r * 0.3);
    ctx.lineTo(r, -r * 0.12);
    ctx.lineTo(r * 0.36, r * 0.34);
    ctx.lineTo(r * 0.62, r);
    ctx.lineTo(0, r * 0.52);
    ctx.lineTo(-r * 0.62, r);
    ctx.lineTo(-r * 0.36, r * 0.34);
    ctx.lineTo(-r, -r * 0.12);
    ctx.lineTo(-r * 0.42, -r * 0.3);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = COLORS.shardDark;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }
  const teal = f.kind === KIND_TEAL;
  const pulse = 1 + 0.12 * Math.sin(time * 5 + f.swayPhase);
  const r = f.radius * pulse;
  ctx.save();
  ctx.shadowColor = teal ? COLORS.teal : COLORS.mote;
  ctx.shadowBlur = 18;
  ctx.fillStyle = teal ? COLORS.teal : COLORS.mote;
  ctx.beginPath();
  ctx.arc(f.x, f.y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = teal ? COLORS.tealCore : COLORS.moteCore;
  ctx.beginPath();
  ctx.arc(f.x, f.y, r * 0.45, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawParticles(ctx, particles) {
  for (const p of particles) {
    ctx.globalAlpha = Math.max(0, 1 - p.age / p.life);
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
  }
  ctx.globalAlpha = 1;
}
