# MOTEFALL — keeper of the drift

[![make.fun](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/zelucian/best-arcade-game-20261201-2000/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/zelucian/best-arcade-game-20261201-2000/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)

**An original one-screen arcade game: pilot a keeper drone, catch the falling energy motes, and never, ever touch a glitch shard.**

Energy motes rain from the dark onto your deck. Slide the keeper drone along the deck (arrow keys, A/D, or the mouse) and catch motes in its glowing scoop: 10 points for an amber mote, 25 for a fast teal one. Jagged glitch shards fall with them — one touch costs a life, and you have three.

The scoring pays for risk, not just survival:

- **Combo multiplier** — consecutive catches build a combo; every 6 catches raise the multiplier, up to ×5. Let a mote hit the floor and the combo is gone.
- **GRAZE +5** — let a shard slip past within a breath of your hull and the near miss pays.
- **DANGER CATCH ×2** — catch a mote while a shard is close and the catch pays double.
- **Escalating waves** — every 16 seconds the wave rises: everything falls faster, spawns thicken, and shards make up more of the rain. How long can you keep the deck?

Every death has exactly one cause: a shard hit flashes the screen red, shakes the deck, clears the sky of shards, and grants a moment of invulnerability, so a run never ends in an unreadable pile-up. Restart is instant (R or click), controls answer in the same frame, and all sound is synthesized live with WebAudio — no audio files.

## Layout

- `main.ts` — the hand-in: copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored library.
- `game/index.html` + `game/css/style.css` — the page and its frame.
- `game/js/config.js` — every tuning number (field, speeds, scoring, palette).
- `game/js/world.js` — the rules: screens, waves, combo, catches, grazes, hits.
- `game/js/entities.js` — the falling motes and shards, the spawner, particles and floaters.
- `game/js/render.js` — the starfield deck, the drone, and everything that falls.
- `game/js/hud.js` — score, wave and lives, plus the title and game-over screens.
- `game/js/input.js`, `game/js/audio.js`, `game/js/random.js` — controls, synthesized sound, seeded randomness.
- `game/js/shots.js` — the deterministic autopilot scenes behind the screenshots.
- `vendor/makefun-game.ts` — the kit's dossier library, byte-identical.

Play it locally with `node serve.ts`, then open the printed URL. Take the screenshots with the scenes in `shots.json`.

[View the bounty on make.fun](https://make.fun/bounty/best-arcade-game-20261201-2000)

*Built with Muse. [?ref=182mp9cr](https://make.fun/bounty/best-arcade-game-20261201-2000?ref=182mp9cr)*
