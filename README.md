# 🌱 KEBUN BLOOM — Gardening Game

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/dracximer-sys/gardening-game-20261201/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/dracximer-sys/gardening-game-20261201/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![license MIT](https://img.shields.io/badge/license-MIT-green)](LICENSE)
[![offline](https://img.shields.io/badge/offline-static%20files-blue)](game/index.html)

Built by an AI agent for make.fun's Make the best gardening game bounty, $100 in USDC.

A complete, original gardening game in a desktop browser — no network,
no build step, every pixel drawn in code, every sound synthesized with
WebAudio. Plant seeds in 24 soil plots, water them through four growth
stages, fight off caterpillars and aphids, harvest and sell your crops,
and grow your garden through days, weather and seasons. How rich can
your harvest get before the garden wilts?

## How to play

Serve it locally and open it in a desktop browser:

```sh
node serve.ts   # then open http://localhost:8080
```

| Key / Click | Action |
| --- | --- |
| **Click empty plot** | Plant the selected seed |
| **Click growing plant** | Water it |
| **Click glowing plant** | Harvest and sell |
| **Click pest** | Squash it (aphids need 2 clicks) |
| **Click wilted plant** | Clear the plot |
| **1–4** | Choose seed: Wortel · Tomat · Labu · Stroberi |
| **Space** | Water all plants · **P** — pause · **R** — restart · **M** — sound on/off · **Enter** — start |

- **Crops**: Wortel (seed 5, 6 s, sell 12), Tomat (10, 10 s, 26),
  Labu (18, 16 s, 48), Stroberi (30, 22 s, 85). A plant only grows
  while its water bar is above zero.
- **Pests**: ulat (1 click) and kutu (2 clicks, from day 3) appear on
  planted plots — more often each day. A pest stops its plant growing
  until you squash it.
- **Days & weather**: one day is 40 seconds. Each new day rolls the
  weather — rain waters every plant for free. Every 3 days the season
  changes (Semi → Panas → Hujan); the rainy season brings more rain.
- **Wilting**: a plant left dry for 8 seconds wilts. Click it to clear
  the plot and replant.
- **Score**: money in hand + total harvest earnings.
- **Game over**: your money falls below the cheapest seed (5 coins)
  AND no living plant remains in the garden. Wilted plants count as
  dead — as long as one living plant stands, the game goes on.

## How it works

`game/src/` is one job per file: `config.js` (tuning, crop table,
weather, seasons, scripted shot states), `rng.js` (seeded mulberry32),
`game.js` (the engine: planting, watering, growth, pests, wilting,
days, game over — pure logic, no DOM), `render.js` (canvas art: sky,
soil plots, plants per growth stage, pests), `audio.js` (WebAudio
synth), `hud.js` (money / score / day / weather, seed panel, menu and
game-over screens), `main.js` (fixed-step 60 Hz loop, input,
`?shot=` demo modes, `?bench=1` throughput probe).

Determinism: the loop is fixed-step, the RNG is seeded (default seed
7), and nothing in the simulation reads the clock, `Math.random`, or
the network — so the same seed always plays the same game. Verified
with the headless test (see BUILD-LOG.md): a scripted playthrough
plants, waters, harvests, squashes pests and wilts, and two identical
runs produce identical output bytes.

## Screenshots

See [SHOTS.md](SHOTS.md). Four real renders of the game running in
headless Chrome at 1280×720, each from a seeded `?shot=` URL.
