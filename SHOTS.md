# SHOTS — KEBUN BLOOM

Four real renders of the game running in headless Chromium at
1280×720, each from a seeded `?shot=` URL (seed 7). No mock-ups:
every screenshot is the game itself, frozen on one frame.

| File | URL | Isi |
| --- | --- | --- |
| 1-menu.jpg | `?shot=menu&seed=7` | Title screen: KEBUN BLOOM, how to play, controls, 24 empty plots |
| 2-action.jpg | `?shot=action&seed=7` | Day 2 mid-play: money 86 coins, score 142, 4 plants ready to harvest (PANEN!), mixed growth stages, water + growth bars, seed panel |
| 3-pest.jpg | `?shot=pest&seed=7` | Day 3, cloudy: money 64, score 162, ULAT on 2 plots, KUTU x2 on a tomato, 1 plant ready |
| 4-over.jpg | `?shot=over&seed=7` | Game over: final score 218, money 2 coins, day 4, 14 harvests, 18 seeds planted, 9 pests squashed — all remaining plants wilted |

Game-over rule (exact, also in README): game over when money is
below the cheapest seed (5 coins) AND no living plant remains in the
garden. In shot 4, money is 2 coins and every planted crop is wilted,
so the garden is over — score 218 = 2 money + 216 harvest earnings.

All four are 1280×720 JPEGs, each ≤ 256 KiB (90 / 134 / 129 / 81 KiB).
