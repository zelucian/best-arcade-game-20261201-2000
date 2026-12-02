// Every word on the screen: the arcade HUD (score at the top, wave in the
// middle, lives in the corner) and the three screens that frame the game —
// title, the wave banner, and game over with the final score.
import { COLORS, DRONE, FIELD } from './config.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './world.js';

const FONT = '"Trebuchet MS", "Segoe UI", Verdana, sans-serif';

function text(ctx, value, x, y, size, color, align = 'left', weight = 700) {
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = color;
  ctx.fillText(value, x, y);
}

function padScore(n) { return String(Math.floor(n)).padStart(6, '0'); }

export function drawHud(ctx, world) {
  const { state } = world;
  // Score, top left, big enough to read in a thumbnail.
  text(ctx, 'SCORE', 28, 40, 17, COLORS.dim);
  text(ctx, padScore(state.score), 28, 78, 38, COLORS.text);
  if (state.best > 0) text(ctx, `BEST ${padScore(state.best)}`, 28, 104, 15, COLORS.dim);

  // Wave, top centre.
  text(ctx, `WAVE ${state.wave}`, FIELD.width / 2, 62, 34, COLORS.text, 'center');
  const waveLeft = 1 - (state.waveTime / 16);
  ctx.fillStyle = COLORS.grid;
  ctx.fillRect(FIELD.width / 2 - 70, 76, 140, 5);
  ctx.fillStyle = COLORS.drone;
  ctx.fillRect(FIELD.width / 2 - 70, 76, 140 * Math.max(0, waveLeft), 5);

  // Lives, top right, as little drone glyphs.
  text(ctx, 'LIVES', FIELD.width - 28, 40, 17, COLORS.dim, 'right');
  for (let i = 0; i < state.lives; i += 1) drawLifeGlyph(ctx, FIELD.width - 44 - i * 40, 66);

  // Combo, under the score: the multiplier is the game's risk dial, kept visible.
  const mult = world.multiplier();
  if (state.screen === SCREEN_PLAY && state.combo > 0) {
    text(ctx, `COMBO ${state.combo}`, 28, 140, 19, mult > 1 ? COLORS.good : COLORS.dim);
    if (mult > 1) text(ctx, `×${mult} POINTS`, 150, 140, 19, COLORS.good);
  }

  // Floaters rise from where the points were earned.
  for (const f of world.floaters) {
    ctx.globalAlpha = Math.max(0, 1 - f.age / f.life);
    text(ctx, f.text, f.x, f.y, 21, f.color, 'center', 800);
  }
  ctx.globalAlpha = 1;

  if (state.screen === SCREEN_PLAY && state.playTime < 6) {
    text(ctx, 'MOVE ◀ ▶ or mouse · CATCH the motes · DODGE the shards', FIELD.width / 2, FIELD.height - 12, 16, COLORS.dim, 'center', 400);
  }
  if (state.muted) text(ctx, 'MUTED', FIELD.width - 28, FIELD.height - 12, 14, COLORS.dim, 'right', 400);
}

function drawLifeGlyph(ctx, x, y) {
  ctx.save();
  ctx.strokeStyle = COLORS.scoop;
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.arc(x, y, 13, Math.PI * 1.08, Math.PI * 1.92);
  ctx.stroke();
  ctx.fillStyle = COLORS.drone;
  ctx.beginPath();
  ctx.moveTo(x - 11, y + 4);
  ctx.lineTo(x + 11, y + 4);
  ctx.lineTo(x + 6, y + 13);
  ctx.lineTo(x - 6, y + 13);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function veil(ctx, alpha) {
  ctx.fillStyle = `rgba(5, 8, 22, ${alpha})`;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
}

export function drawScreens(ctx, world) {
  const { state } = world;
  if (state.screen === SCREEN_PLAY) {
    if (state.banner > 0 && state.playTime > 0.2) {
      ctx.globalAlpha = Math.min(1, state.banner);
      text(ctx, `WAVE ${state.wave}`, FIELD.width / 2, 300, 64, COLORS.text, 'center', 800);
      ctx.globalAlpha = 1;
    }
    return;
  }
  veil(ctx, state.screen === SCREEN_TITLE ? 0.45 : 0.62);
  if (state.screen === SCREEN_TITLE) {
    text(ctx, 'MOTEFALL', FIELD.width / 2, 268, 96, COLORS.text, 'center', 800);
    text(ctx, 'the keeper of the drift', FIELD.width / 2, 312, 26, COLORS.drone, 'center', 400);
    text(ctx, 'Energy motes rain from the dark. Catch them in your scoop.', FIELD.width / 2, 396, 24, COLORS.text, 'center', 400);
    text(ctx, 'Graze the glitch shards for bonus — but never touch one.', FIELD.width / 2, 430, 24, COLORS.text, 'center', 400);
    text(ctx, 'Catch beside a shard for a DANGER CATCH at double points.', FIELD.width / 2, 464, 24, COLORS.mote, 'center', 400);
    if (Math.floor(state.time * 1.6) % 2 === 0) {
      text(ctx, 'CLICK or press SPACE to start', FIELD.width / 2, 556, 28, COLORS.good, 'center', 800);
    }
    text(ctx, '◀ ▶ / A D or mouse to move · R restart · M mute', FIELD.width / 2, 606, 18, COLORS.dim, 'center', 400);
    if (state.best > 0) text(ctx, `BEST ${padScore(state.best)}`, FIELD.width / 2, 648, 20, COLORS.dim, 'center');
    return;
  }
  // Game over: the final score is the headline, as an arcade cabinet would.
  text(ctx, 'GAME OVER', FIELD.width / 2, 262, 84, COLORS.danger, 'center', 800);
  text(ctx, 'FINAL SCORE', FIELD.width / 2, 348, 22, COLORS.dim, 'center');
  text(ctx, padScore(state.score), FIELD.width / 2, 424, 68, COLORS.text, 'center', 800);
  text(ctx, `WAVE REACHED ${state.wave}`, FIELD.width / 2, 478, 28, COLORS.text, 'center');
  if (state.score >= state.best && state.score > 0) {
    text(ctx, 'NEW BEST!', FIELD.width / 2, 522, 24, COLORS.good, 'center', 800);
  } else {
    text(ctx, `BEST ${padScore(state.best)}`, FIELD.width / 2, 522, 24, COLORS.dim, 'center');
  }
  if (Math.floor(state.time * 1.6) % 2 === 0) {
    text(ctx, 'CLICK or press R to play again', FIELD.width / 2, 592, 26, COLORS.good, 'center', 800);
  }
}
