// The screenshot scenes behind ?shot=cover|wave|over&seed=N. Each scene starts
// a real run and plays it forward at a fixed step, steered by a simple pilot,
// so the frame is a genuine moment of the game — the cover and wave scenes use
// a careful pilot that dodges; the over scene uses a reckless one that chases
// motes through the shards and dies, as a greedy player does.
import { DRONE, FIELD } from './config.js';
import { KIND_SHARD } from './entities.js';
import { SCREEN_OVER } from './world.js';

const STEP = 1 / 120;
const NO_INPUT = { wasPressed: () => false };

function clampX(x) { return Math.max(60, Math.min(FIELD.width - 60, x)); }

/** Where a careful pilot wants to be: under the lowest mote, but scored
 *  against every shard lane that reaches the deck within the next moment —
 *  it stands in the candidate spot whose nearest incoming shard is farthest. */
function carefulX(world) {
  const { state } = world;
  let moteX = state.droneX;
  let lowest = -Infinity;
  for (const f of world.fallers) {
    if (f.kind !== KIND_SHARD && f.y > lowest) { lowest = f.y; moteX = f.x; }
  }
  const candidates = [moteX, state.droneX, moteX - 170, moteX + 170, moteX - 340, moteX + 340, FIELD.width / 2];
  let best = moteX;
  let bestScore = -Infinity;
  for (const c of candidates) {
    const cx = clampX(c);
    let nearest = Infinity;
    for (const f of world.fallers) {
      if (f.kind !== KIND_SHARD || f.y < 150) continue;
      if ((DRONE.deckY - f.y) / f.speed > 1.4) continue;
      nearest = Math.min(nearest, Math.abs(f.x - cx));
    }
    const score = nearest - Math.abs(cx - moteX) * 0.35;
    if (score > bestScore) { bestScore = score; best = cx; }
  }
  return best;
}

/** Where a reckless pilot wants to be: under the lowest mote, whatever falls. */
function recklessX(world) {
  const { state } = world;
  let target = state.droneX;
  let lowest = -Infinity;
  for (const f of world.fallers) {
    if (f.kind !== KIND_SHARD && f.y > lowest) { lowest = f.y; target = f.x; }
  }
  return clampX(target);
}

function playSeconds(world, seconds, pilot) {
  const steps = Math.round(seconds / STEP);
  for (let i = 0; i < steps; i += 1) {
    world.step(STEP, 0, pilot(world), NO_INPUT);
    if (world.state.screen === SCREEN_OVER) break;
  }
}

/** Keep playing until the sky is busy (or the patience runs out): a staged
 *  frame needs falling things at every height — motes and at least the given
 *  number of shards, the threat the game is about — not an empty moment. */
function playUntilBusy(world, pilot, need, patienceSeconds) {
  const steps = Math.round(patienceSeconds / STEP);
  for (let i = 0; i < steps; i += 1) {
    let shards = 0;
    for (const f of world.fallers) if (f.kind === KIND_SHARD && f.y > 140) shards += 1;
    if (world.fallers.length >= need.fallers && shards >= need.shards) break;
    world.step(STEP, 0, pilot(world), NO_INPUT);
    if (world.state.screen === SCREEN_OVER) break;
  }
}

/**
 * Stage the named scene on `world` (already built with the scene's seed).
 * Returns when the world holds the frame to draw.
 */
export function stageShot(name, world) {
  world.startRun();
  if (name === 'wave') {
    playSeconds(world, 50, carefulX);
    playUntilBusy(world, carefulX, { fallers: 6, shards: 2 }, 12);
  } else if (name === 'over') {
    playSeconds(world, 600, recklessX);
  } else {
    // Inside wave 1 on purpose (11s + at most 4.5s more): the cover shows the
    // game itself, never the wave banner that would fill the middle.
    playSeconds(world, 11, carefulX);
    playUntilBusy(world, carefulX, { fallers: 6, shards: 1 }, 4.5);
  }
}
