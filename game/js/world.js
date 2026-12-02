// The game itself: screens, the drone, and every rule that scores or kills.
// One fixed step does, in order: read the move, move the drone, spawn, fall,
// then settle catches, grazes, hits and misses — so a frame is never argued
// about by two systems at once.
import { COLORS, DRONE, FIELD, INVULNERABLE_SECONDS, LIVES, SCORE, WAVE } from './config.js';
import { KIND_MOTE, KIND_SHARD, KIND_TEAL, burst, createSpawner, floater, stepFallers, stepFloaters, stepParticles } from './entities.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

const FLOOR_Y = FIELD.height - 46;

export function createWorld(random, audio) {
  const spawner = createSpawner(random);
  const state = {
    screen: SCREEN_TITLE,
    score: 0, best: 0, lives: LIVES, wave: 1,
    combo: 0, time: 0, waveTime: 0, playTime: 0,
    droneX: FIELD.width / 2, shake: 0, flash: 0, invulnerable: 0,
    banner: 0, muted: false,
  };
  let fallers = [];
  let particles = [];
  let floaters = [];

  try { state.best = Number(localStorage.getItem('motefall-best') || 0) || 0; } catch { state.best = 0; }

  function saveBest() {
    if (state.score > state.best) {
      state.best = state.score;
      try { localStorage.setItem('motefall-best', String(state.best)); } catch { /* private mode */ }
    }
  }

  function startRun() {
    state.screen = SCREEN_PLAY;
    state.score = 0; state.lives = LIVES; state.wave = 1;
    state.combo = 0; state.waveTime = 0; state.playTime = 0;
    state.droneX = FIELD.width / 2; state.invulnerable = 0; state.banner = 1.6;
    fallers = []; particles = []; floaters = [];
    spawner.reset();
    audio.start();
  }

  function gameOver() {
    state.screen = SCREEN_OVER;
    saveBest();
    audio.gameOver();
  }

  function multiplier() {
    return Math.min(SCORE.comboCap, 1 + Math.floor(state.combo / SCORE.comboStep));
  }

  function nearestShardDistance() {
    let best = Infinity;
    for (const f of fallers) {
      if (f.kind !== KIND_SHARD) continue;
      const d = Math.hypot(f.x - state.droneX, f.y - DRONE.catchLine);
      if (d < best) best = d;
    }
    return best;
  }

  function catchMote(f) {
    const base = f.kind === KIND_TEAL ? SCORE.teal : SCORE.mote;
    const danger = nearestShardDistance() < SCORE.dangerRange;
    const points = base * multiplier() * (danger ? 2 : 1);
    state.score += points;
    state.combo += 1;
    burst(particles, f.x, DRONE.catchLine, f.kind === KIND_TEAL ? COLORS.teal : COLORS.mote, 10, 170);
    if (danger) {
      floater(floaters, state.droneX, DRONE.catchLine - 64, `DANGER CATCH +${points}`, COLORS.danger);
      audio.danger();
    } else if (f.kind === KIND_TEAL) {
      floater(floaters, f.x, DRONE.catchLine - 52, `+${points}`, COLORS.teal);
      audio.teal();
    } else {
      floater(floaters, f.x, DRONE.catchLine - 52, `+${points}`, COLORS.mote);
      audio.catch(state.combo);
    }
    f.dead = true;
  }

  function hitShard(f) {
    f.dead = true;
    state.lives -= 1;
    state.combo = 0;
    state.shake = 0.45;
    state.flash = 0.5;
    state.invulnerable = INVULNERABLE_SECONDS;
    burst(particles, f.x, DRONE.deckY - 10, COLORS.shard, 22, 300);
    floater(floaters, state.droneX, DRONE.deckY - 92, 'SHARD HIT', COLORS.danger);
    // A hit clears the sky: the death always has one clear cause, never a pile-up.
    for (const other of fallers) if (other.kind === KIND_SHARD) other.dead = true;
    audio.shardHit();
    if (state.lives <= 0) gameOver();
  }

  function settle(f) {
    const dx = Math.abs(f.x - state.droneX);
    if (f.kind === KIND_SHARD) {
      const inHull = dx < DRONE.width / 2 + f.radius * 0.55 && f.y > DRONE.catchLine - 6 && f.y < DRONE.deckY + DRONE.height;
      if (inHull) {
        if (state.invulnerable <= 0) hitShard(f);
        else f.dead = true;
        return;
      }
      // A graze: the shard slips past within a breath of the hull, unpaid risk until now.
      if (!f.grazed && f.y > DRONE.deckY && dx >= DRONE.width / 2 + f.radius * 0.55 && dx < DRONE.width / 2 + SCORE.grazeRange + f.radius) {
        f.grazed = true;
        state.score += SCORE.graze;
        floater(floaters, f.x, DRONE.deckY - 58, `GRAZE +${SCORE.graze}`, COLORS.text);
        audio.graze();
      }
      return;
    }
    if (f.y >= DRONE.catchLine && f.y <= DRONE.deckY + 8 && dx < DRONE.width / 2) catchMote(f);
  }

  function missFaller(f) {
    f.dead = true;
    if (f.kind === KIND_SHARD) return;
    if (state.combo > 0) floater(floaters, f.x, FLOOR_Y - 26, 'COMBO LOST', COLORS.dim);
    state.combo = 0;
    burst(particles, f.x, FLOOR_Y + 8, COLORS.dim, 5, 90);
    audio.floorMiss();
  }

  /** Advance the game by dt seconds. `move` is -1..1, `targetX` a pointer x or null. */
  function step(dt, move, targetX, input) {
    state.time += dt;
    if (state.shake > 0) state.shake = Math.max(0, state.shake - dt);
    if (state.flash > 0) state.flash = Math.max(0, state.flash - dt);
    if (state.banner > 0) state.banner = Math.max(0, state.banner - dt);
    particles = stepParticles(particles, dt);
    floaters = stepFloaters(floaters, dt);

    if (input.wasPressed('KeyM')) state.muted = audio.toggleMute();

    if (state.screen !== SCREEN_PLAY) {
      if (input.wasPressed('Space') || input.wasPressed('Enter') || input.wasPressed('Pointer') || input.wasPressed('KeyR')) startRun();
      return;
    }
    if (input.wasPressed('KeyR')) { startRun(); return; }

    state.playTime += dt;
    state.waveTime += dt;
    if (state.waveTime >= WAVE.seconds) {
      state.waveTime -= WAVE.seconds;
      state.wave += 1;
      state.banner = 1.6;
      floater(floaters, FIELD.width / 2, 210, `WAVE ${state.wave}`, COLORS.text);
      audio.waveUp();
    }
    if (state.invulnerable > 0) state.invulnerable = Math.max(0, state.invulnerable - dt);

    // Move: keys steer directly; otherwise the drone runs at the pointer.
    if (move !== 0) {
      state.droneX += move * DRONE.speed * dt;
    } else if (targetX !== null) {
      const delta = targetX - state.droneX;
      const stepMax = DRONE.speed * 1.6 * dt;
      state.droneX += Math.max(-stepMax, Math.min(stepMax, delta));
    }
    state.droneX = Math.max(DRONE.width / 2 + 6, Math.min(FIELD.width - DRONE.width / 2 - 6, state.droneX));

    spawner.update(fallers, dt, state.wave);
    const grounded = stepFallers(fallers, dt, state.time);
    for (const f of fallers) if (!f.dead) settle(f);
    for (const f of grounded) if (!f.dead) missFaller(f);
    fallers = fallers.filter((f) => !f.dead);
  }

  return {
    state,
    startRun,
    step,
    multiplier,
    get fallers() { return fallers; },
    get particles() { return particles; },
    get floaters() { return floaters; },
  };
}
