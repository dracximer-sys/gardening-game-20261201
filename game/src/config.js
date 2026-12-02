// KEBUN BLOOM — config.js
// Semua angka tuning tinggal di sini supaya engine (game.js) murni logika.
// Taman 6 x 4 petak, satu hari = 40 detik, cuaca digulir per hari.

export const W = 1280;
export const H = 720;

// Area kebun di layar (HUD di atas, panel benih di bawah).
export const GARDEN = { x: 90, y: 110, cols: 6, rows: 4, cell: 168, cellH: 112, gap: 14 };
export const PLOT = { w: 168, h: 112 };

// Satu hari permainan (detik). Tiap 3 hari musim berganti (semi->panas->hujan).
export const DAY_LENGTH = 40;
export const SEASONS = ['Semi', 'Panas', 'Hujan'];
export function seasonOf(day) {
  return SEASONS[Math.floor((day - 1) / 3) % SEASONS.length];
}

// Tanaman: harga benih, detik tumbuh penuh, harga jual, warna, nama.
// Kunci 1-4 memilih benih di panel bawah.
export const CROPS = {
  carrot: {
    key: '1', name: 'Wortel', seed: 5, growTime: 6, sell: 12,
    leaf: '#3fae4a', body: '#ff7a29', label: 'WORTEL',
  },
  tomato: {
    key: '2', name: 'Tomat', seed: 10, growTime: 10, sell: 26,
    leaf: '#2f9e44', body: '#e5484d', label: 'TOMAT',
  },
  pumpkin: {
    key: '3', name: 'Labu', seed: 18, growTime: 16, sell: 48,
    leaf: '#2f7d32', body: '#ff9f1c', label: 'LABU',
  },
  berry: {
    key: '4', name: 'Stroberi', seed: 30, growTime: 22, sell: 85,
    leaf: '#43a047', body: '#ef476f', label: 'STROBERI',
  },
};
export const CROP_ORDER = ['carrot', 'tomato', 'pumpkin', 'berry'];
export const CHEAPEST_SEED = 5;

// Air: petak mulai 100 saat disiram; habis 8/detik; tanaman hanya
// tumbuh kalau air > 0. Kekeringan (air 0) selama DRY_LIMIT detik -> layu.
export const WATER_MAX = 100;
export const WATER_DRAIN = 8;       // per detik
export const WATER_PER_CLICK = 70;  // sekali klik siram
export const DRY_LIMIT = 8;         // detik kering sebelum layu

// Hama: ulat muncul di petak berisi tanaman. Interval mengecil tiap hari.
export function pestInterval(day) {
  return Math.max(3.5, 8 - day * 0.5);
}
export const PEST_TYPES = {
  ulat: { hp: 1, color: '#7ac74f', label: 'ULAT' },
  kutu: { hp: 2, color: '#8d6e63', label: 'KUTU' },
};
export function pestTypeFor(day, roll) {
  // Kutu (2x klik) baru muncul dari hari 3.
  if (day >= 3 && roll < 0.35) return 'kutu';
  return 'ulat';
}

// Cuaca digulir di awal tiap hari: hujan menyiram semua petak gratis.
export const WEATHER = {
  cerah: { label: 'Cerah', rain: false },
  mendung: { label: 'Mendung', rain: false },
  hujan: { label: 'Hujan', rain: true },
};
export function weatherFor(day, roll) {
  if (seasonOf(day) === 'Hujan') return roll < 0.55 ? 'hujan' : 'mendung';
  if (roll < 0.18) return 'hujan';
  if (roll < 0.45) return 'mendung';
  return 'cerah';
}

export const START_MONEY = 40;

export const KEYS = {
  seeds: ['Digit1', 'Digit2', 'Digit3', 'Digit4'],
  waterAll: ['Space'],
  start: ['Enter'],
  restart: ['KeyR'],
  mute: ['KeyM'],
  pause: ['KeyP', 'Escape'],
};

// Keadaan beku yang sepenuhnya deterministik untuk mode demo ?shot=.
// Seed sama + mode sama => piksel sama, setiap jalan.
export const SHOT_STATES = {
  menu: {
    state: 'menu', day: 1, money: 40, earned: 0,
    weather: 'cerah', dayTime: 0, plots: 'empty',
  },
  action: {
    state: 'playing', day: 2, money: 86, earned: 56,
    weather: 'cerah', dayTime: 12, harvests: 6, planted: 8, squashed: 2,
    plots: 'mixed',
  },
  pest: {
    state: 'playing', day: 3, money: 64, earned: 98,
    weather: 'mendung', dayTime: 21, harvests: 9, planted: 12, squashed: 5,
    plots: 'pests',
  },
  over: {
    state: 'over', day: 4, money: 2, earned: 216,
    weather: 'mendung', dayTime: 33, harvests: 14, planted: 18, squashed: 9,
    plots: 'wilted',
  },
};
