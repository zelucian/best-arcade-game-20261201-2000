// Boot and the frame loop. Real play runs on a fixed 120 Hz step fed by the
// player's input; a ?shot= page instead stages one deterministic scene from
// shots.js, draws it once, and stops — that is how the screenshots are taken.
import { FIELD } from './config.js';
import { createAudio } from './audio.js';
import { createInput } from './input.js';
import { makeRandom } from './random.js';
import { createWorld } from './world.js';
import { drawWorld } from './render.js';
import { drawHud, drawScreens } from './hud.js';
import { stageShot } from './shots.js';

const STEP = 1 / 120;
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = FIELD.width;
canvas.height = FIELD.height;

const audio = createAudio();
const input = createInput(canvas);
const params = new URLSearchParams(location.search);
const shot = params.get('shot');

function draw(world) {
  drawWorld(ctx, world);
  drawHud(ctx, world);
  drawScreens(ctx, world);
}

if (shot !== null) {
  const seed = Number(params.get('seed') || 7) >>> 0;
  const world = createWorld(makeRandom(seed), audio);
  stageShot(shot, world);
  draw(world);
  window.__shotDone = true;
} else {
  const world = createWorld(makeRandom((Date.now() % 2147483647) >>> 0), audio);
  const status = document.getElementById('status');
  let last = performance.now();
  let acc = 0;
  let announced = '';
  function frame(now) {
    acc += Math.min(0.1, (now - last) / 1000);
    last = now;
    while (acc >= STEP) {
      const fraction = input.pointerFraction();
      world.step(STEP, input.axis(), fraction === null ? null : fraction * FIELD.width, input);
      acc -= STEP;
    }
    draw(world);
    const line = `${world.state.screen} score ${world.state.score} wave ${world.state.wave} lives ${world.state.lives}`;
    if (line !== announced) { announced = line; if (status) status.textContent = line; }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
