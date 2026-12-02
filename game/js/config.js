// MOTEFALL tuning: every number the game balances on lives here, so world.js,
// entities.js and render.js all read the same field, speeds and scoring.
export const FIELD = { width: 1280, height: 800 };

// The keeper drone: a scoop that slides along the deck line near the floor.
export const DRONE = {
  width: 96,          // scoop mouth width: a mote is caught inside this span
  height: 30,         // hull height, also the shard collision box height
  deckY: 706,         // the y of the deck line the drone rides on
  speed: 1150,        // px per second, fast enough to feel same-frame
  catchLine: 690,     // a mote this high over the deck is inside the scoop
};

// Falling things. Speeds are px per second at wave 1 and scale per wave.
export const FALL = {
  moteSpeed: 178,
  moteSpeedSpread: 60,
  tealSpeed: 250,     // teal motes fall faster and pay more
  shardSpeed: 238,
  shardSpeedSpread: 70,
  swayAmp: 26,        // motes wander sideways by this much on a sine
  swayRate: 1.6,
  moteRadius: 15,
  shardRadius: 18,
};

export const WAVE = {
  seconds: 16,        // each wave lasts this long, then everything speeds up
  speedGain: 0.13,    // fall speed multiplier gained per wave
  spawnStart: 0.66,   // seconds between spawns at wave 1
  spawnGain: 0.045,   // spawn interval shrink per wave
  spawnFloor: 0.3,    // spawns never come faster than this
  shardStart: 0.20,   // fraction of spawns that are shards at wave 1
  shardGain: 0.028,   // shard fraction gained per wave
  shardCap: 0.46,
};

export const SCORE = {
  mote: 10,
  teal: 25,
  graze: 5,           // a shard passing this close without a hit pays a bonus
  grazeRange: 34,     // px beyond the hull that still counts as a graze
  dangerRange: 96,    // a catch with a shard this near pays double
  comboStep: 6,       // catches per combo multiplier step
  comboCap: 5,        // multiplier never exceeds this
};

export const LIVES = 3;
export const INVULNERABLE_SECONDS = 1.4;

// Palette: deep space navy, one hot colour per thing the eye must track.
export const COLORS = {
  sky: '#0b1026',
  skyLow: '#131c3f',
  star: '#8fa8ff',
  grid: '#22306b',
  drone: '#37e0ff',
  droneDark: '#0e7d99',
  scoop: '#bffbff',
  mote: '#ffc93c',
  moteCore: '#fff3c4',
  teal: '#2effc4',
  tealCore: '#d8fff2',
  shard: '#ff3d7e',
  shardDark: '#a11244',
  text: '#f2f6ff',
  dim: '#93a4d8',
  danger: '#ff5470',
  good: '#5dff9d',
};
