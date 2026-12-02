// KEBUN BLOOM — game.js
// Engine murni: tanpa DOM, tanpa jam, tanpa Math.random. Semua acak
// lewat rng seeded, jadi simulasi Node dan browser memainkan game
// yang sama persis dari seed yang sama.
//
// Aturan game over (pasti, tertulis juga di README + SHOTS.md):
// game over saat uang < harga benih termurah (5 koin) DAN tidak ada
// lagi tanaman hidup di kebun (tanaman layu dihitung mati). Selama
// masih ada satu tanaman hidup — apalagi yang sudah siap panen —
// permainan terus berjalan.

import {
  CROPS, CROP_ORDER, CHEAPEST_SEED, START_MONEY, DAY_LENGTH,
  WATER_MAX, WATER_DRAIN, WATER_PER_CLICK, DRY_LIMIT,
  GARDEN, pestInterval, pestTypeFor, weatherFor, seasonOf,
} from './config.js';
import { mulberry32, pickIndex } from './rng.js';

export function plotRect(col, row) {
  return {
    x: GARDEN.x + col * (GARDEN.cell + GARDEN.gap),
    y: GARDEN.y + row * (GARDEN.cellH + GARDEN.gap),
    w: GARDEN.cell,
    h: GARDEN.cellH,
  };
}

export function plotAt(g, x, y) {
  for (let row = 0; row < GARDEN.rows; row++) {
    for (let col = 0; col < GARDEN.cols; col++) {
      const r = plotRect(col, row);
      if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) {
        return { col, row, plot: g.plots[row * GARDEN.cols + col] };
      }
    }
  }
  return null;
}

function emptyPlot() {
  return { crop: null, growth: 0, water: 0, dry: 0, pest: null, wilted: false };
}

export function createGame(seed) {
  const rng = mulberry32(seed);
  const g = {
    seed,
    rng,
    state: 'menu', // menu | playing | paused | over
    shotMode: null,
    day: 1,
    dayTime: 0,
    weather: 'cerah',
    money: START_MONEY,
    earned: 0,
    selected: 'carrot',
    harvests: 0,
    planted: 0,
    squashed: 0,
    watered: 0,
    plots: Array.from({ length: GARDEN.cols * GARDEN.rows }, emptyPlot),
    pestTimer: pestInterval(1),
    // Dekorasi halaman (bunga liar, batu, kupu-kupu): digulir sekali
    // dari seed, jadi tampilannya sama di setiap jalan.
    decor: [],
  };
  for (let i = 0; i < 26; i++) {
    g.decor.push({
      x: 20 + rng() * 1240,
      y: 606 + rng() * 28,
      kind: i % 5 === 0 ? 'stone' : 'flower',
      hue: pickIndex(rng, 5),
    });
  }
  return g;
}

export function score(g) {
  // Skor = uang di tangan + total hasil panen yang pernah dijual.
  return g.money + g.earned;
}

export function livingCrops(g) {
  return g.plots.filter((p) => p.crop && !p.wilted);
}

export function readyCrops(g) {
  return g.plots.filter((p) => p.crop && !p.wilted && p.growth >= 1);
}

export function checkGameOver(g) {
  if (g.state !== 'playing') return false;
  if (g.money < CHEAPEST_SEED && livingCrops(g).length === 0) {
    g.state = 'over';
    return true;
  }
  return false;
}

// --- Aksi pemain (dipanggil dari input mouse / keyboard) ---

export function plantAt(g, col, row) {
  const p = g.plots[row * GARDEN.cols + col];
  if (g.state !== 'playing' || p.crop) return null;
  const crop = CROPS[g.selected];
  if (g.money < crop.seed) return 'poor';
  g.money -= crop.seed;
  p.crop = g.selected;
  p.growth = 0;
  p.water = WATER_MAX * 0.5; // benih baru sudah lembap setengah
  p.dry = 0;
  p.pest = null;
  p.wilted = false;
  g.planted++;
  checkGameOver(g);
  return 'plant';
}

export function waterAt(g, col, row) {
  const p = g.plots[row * GARDEN.cols + col];
  if (g.state !== 'playing' || !p.crop || p.wilted) return null;
  p.water = Math.min(WATER_MAX, p.water + WATER_PER_CLICK);
  p.dry = 0;
  g.watered++;
  return 'water';
}

export function waterAll(g) {
  if (g.state !== 'playing') return 0;
  let n = 0;
  for (const p of g.plots) {
    if (p.crop && !p.wilted) {
      p.water = WATER_MAX;
      p.dry = 0;
      n++;
    }
  }
  g.watered += n;
  return n;
}

export function harvestAt(g, col, row) {
  const p = g.plots[row * GARDEN.cols + col];
  if (g.state !== 'playing' || !p.crop || p.wilted || p.growth < 1) return null;
  const crop = CROPS[p.crop];
  g.money += crop.sell;
  g.earned += crop.sell;
  g.harvests++;
  g.plots[row * GARDEN.cols + col] = emptyPlot();
  return 'harvest';
}

export function squashAt(g, col, row) {
  const p = g.plots[row * GARDEN.cols + col];
  if (g.state !== 'playing' || !p.pest) return null;
  p.pest.hp--;
  if (p.pest.hp <= 0) {
    p.pest = null;
    g.squashed++;
    return 'squash';
  }
  return 'hit';
}

export function clearAt(g, col, row) {
  const p = g.plots[row * GARDEN.cols + col];
  if (g.state !== 'playing' || !p.wilted) return null;
  g.plots[row * GARDEN.cols + col] = emptyPlot();
  return 'clear';
}

// Satu klik pada petak: basmi hama dulu, lalu panen / tanam / siram.
export function clickPlot(g, x, y) {
  const hit = plotAt(g, x, y);
  if (!hit || g.state !== 'playing') return null;
  const { col, row, plot: p } = hit;
  if (p.pest) return squashAt(g, col, row);
  if (!p.crop) return plantAt(g, col, row);
  if (p.wilted) return clearAt(g, col, row);
  if (p.growth >= 1) return harvestAt(g, col, row);
  return waterAt(g, col, row);
}

export function startGame(g) {
  const fresh = createGame(g.seed);
  fresh.state = 'playing';
  // Pertahankan seed + rng yang sama, ganti seluruh isi state.
  for (const k of Object.keys(fresh)) g[k] = fresh[k];
  g.state = 'playing';
}

// --- Siklus hari & hama ---

export function newDay(g) {
  g.day++;
  g.dayTime = 0;
  g.weather = weatherFor(g.day, g.rng());
  if (g.weather === 'hujan') {
    // Hujan menyiram semua tanaman gratis.
    for (const p of g.plots) {
      if (p.crop && !p.wilted) { p.water = WATER_MAX; p.dry = 0; }
    }
  }
  g.pestTimer = pestInterval(g.day);
}

export function spawnPest(g) {
  const candidates = [];
  g.plots.forEach((p, i) => {
    if (p.crop && !p.wilted && !p.pest) candidates.push(i);
  });
  if (candidates.length === 0) return false;
  const idx = candidates[pickIndex(g.rng, candidates.length)];
  const type = pestTypeFor(g.day, g.rng());
  g.plots[idx].pest = { type, hp: type === 'kutu' ? 2 : 1 };
  return true;
}

// Satu langkah simulasi 1/60 detik. Murni: tidak membaca jam / DOM.
export function step(g, dt) {
  if (g.state !== 'playing') return;
  g.dayTime += dt;
  if (g.dayTime >= DAY_LENGTH) newDay(g);

  g.pestTimer -= dt;
  if (g.pestTimer <= 0) {
    spawnPest(g);
    g.pestTimer = pestInterval(g.day) * (0.8 + g.rng() * 0.4);
  }

  for (const p of g.plots) {
    if (!p.crop || p.wilted) continue;
    p.water = Math.max(0, p.water - WATER_DRAIN * dt);
    if (p.water > 0) {
      p.dry = 0;
      // Hama menggerogoti: tanaman berhenti tumbuh, tapi tetap haus.
      if (!p.pest) p.growth = Math.min(1, p.growth + dt / CROPS[p.crop].growTime);
    } else {
      p.dry += dt;
      if (p.dry >= DRY_LIMIT) p.wilted = true;
    }
  }
  checkGameOver(g);
}

// --- Keadaan demo beku untuk ?shot= ---

function fillPlots(g, pattern) {
  g.plots = pattern.map((cell) => {
    if (!cell) return emptyPlot();
    return {
      crop: cell.crop,
      growth: cell.growth ?? 0,
      water: cell.water ?? 80,
      dry: 0,
      pest: cell.pest ? { type: cell.pest, hp: cell.pest === 'kutu' ? 2 : 1 } : null,
      wilted: !!cell.wilted,
    };
  });
}

const MIXED = [
  { crop: 'carrot', growth: 0.35, water: 55 }, { crop: 'tomato', growth: 0.7, water: 70 },
  { crop: 'pumpkin', growth: 0.5, water: 40 }, null,
  { crop: 'berry', growth: 1, water: 90 }, { crop: 'carrot', growth: 1, water: 65 },
  { crop: 'tomato', growth: 0.15, water: 85 }, { crop: 'carrot', growth: 0.55, water: 30 },
  null, { crop: 'pumpkin', growth: 0.85, water: 75 },
  { crop: 'berry', growth: 0.45, water: 60 }, { crop: 'tomato', growth: 1, water: 50 },
  null, null, { crop: 'carrot', growth: 0.9, water: 45 },
  { crop: 'pumpkin', growth: 0.25, water: 80 }, { crop: 'berry', growth: 0.65, water: 35 },
  { crop: 'tomato', growth: 0.4, water: 95 }, null,
  { crop: 'carrot', growth: 0.6, water: 20 }, { crop: 'pumpkin', growth: 1, water: 70 },
  null, { crop: 'berry', growth: 0.2, water: 88 }, { crop: 'tomato', growth: 0.75, water: 55 },
];

const PESTS = [
  { crop: 'carrot', growth: 0.5, water: 60, pest: 'ulat' }, { crop: 'tomato', growth: 0.7, water: 70, pest: 'kutu' },
  { crop: 'pumpkin', growth: 0.4, water: 45 }, null,
  { crop: 'berry', growth: 0.8, water: 80 }, { crop: 'carrot', growth: 0.3, water: 50, pest: 'ulat' },
  { crop: 'tomato', growth: 0.6, water: 65 }, { crop: 'carrot', growth: 0.9, water: 40 },
  null, { crop: 'pumpkin', growth: 0.55, water: 75 },
  { crop: 'berry', growth: 0.35, water: 60 }, { crop: 'tomato', growth: 1, water: 50 },
  null, null, { crop: 'carrot', growth: 0.65, water: 45 },
  { crop: 'pumpkin', growth: 0.2, water: 80 }, { crop: 'berry', growth: 0.5, water: 35 },
  { crop: 'tomato', growth: 0.45, water: 95 }, null,
  { crop: 'carrot', growth: 0.75, water: 20 }, { crop: 'pumpkin', growth: 0.95, water: 70 },
  null, { crop: 'berry', growth: 0.15, water: 88 }, { crop: 'tomato', growth: 0.6, water: 55 },
];

const WILTED = [
  { crop: 'carrot', growth: 0.4, water: 0, wilted: true }, { crop: 'tomato', growth: 0.6, water: 0, wilted: true },
  { crop: 'pumpkin', growth: 0.3, water: 0, wilted: true }, { crop: 'berry', growth: 0.7, water: 0, wilted: true },
  { crop: 'carrot', growth: 0.5, water: 0, wilted: true }, { crop: 'tomato', growth: 0.2, water: 0, wilted: true },
  { crop: 'pumpkin', growth: 0.8, water: 0, wilted: true }, { crop: 'berry', growth: 0.4, water: 0, wilted: true },
  { crop: 'carrot', growth: 0.6, water: 0, wilted: true }, { crop: 'tomato', growth: 0.9, water: 0, wilted: true },
  { crop: 'pumpkin', growth: 0.45, water: 0, wilted: true }, { crop: 'berry', growth: 0.55, water: 0, wilted: true },
  null, null, { crop: 'carrot', growth: 0.35, water: 0, wilted: true },
  { crop: 'tomato', growth: 0.65, water: 0, wilted: true }, { crop: 'pumpkin', growth: 0.25, water: 0, wilted: true },
  { crop: 'berry', growth: 0.85, water: 0, wilted: true }, null,
  { crop: 'carrot', growth: 0.5, water: 0, wilted: true }, { crop: 'pumpkin', growth: 0.7, water: 0, wilted: true },
  null, { crop: 'berry', growth: 0.3, water: 0, wilted: true }, { crop: 'tomato', growth: 0.75, water: 0, wilted: true },
];

export function applyShotState(g, mode, states) {
  const s = states[mode];
  if (!s) return false;
  g.shotMode = mode;
  g.state = s.state;
  g.day = s.day;
  g.dayTime = s.dayTime;
  g.weather = s.weather;
  g.money = s.money;
  g.earned = s.earned ?? 0;
  g.harvests = s.harvests ?? 0;
  g.planted = s.planted ?? 0;
  g.squashed = s.squashed ?? 0;
  if (s.plots === 'empty') fillPlots(g, Array(24).fill(null));
  else if (s.plots === 'mixed') fillPlots(g, MIXED);
  else if (s.plots === 'pests') fillPlots(g, PESTS);
  else if (s.plots === 'wilted') fillPlots(g, WILTED);
  return true;
}

export { seasonOf };
