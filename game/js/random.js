// A tiny seeded random source (mulberry32). Real play seeds it from the clock;
// the screenshot scenes seed it with a fixed number so a staged frame is the
// same every time it is rendered.
export function makeRandom(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Random float in [min, max) from a makeRandom source. */
export function range(random, min, max) {
  return min + random() * (max - min);
}

/** Random integer in [min, max] from a makeRandom source. */
export function rangeInt(random, min, max) {
  return Math.floor(range(random, min, max + 1));
}
