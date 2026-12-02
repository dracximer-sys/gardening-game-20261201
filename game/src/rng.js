// KEBUN BLOOM — rng.js
// Seeded mulberry32: seluruh permainan (cuaca, hama, dekorasi) adalah
// fungsi murni dari seed, jadi replay dan screenshot bisa direproduksi.

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function range(rng, lo, hi) {
  return lo + rng() * (hi - lo);
}

export function pickIndex(rng, count) {
  return Math.floor(rng() * count);
}
