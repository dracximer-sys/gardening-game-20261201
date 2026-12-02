// KEBUN BLOOM — hud.js
// HUD atas (uang, skor, hari, cuaca), panel benih bawah, dan layar
// menu / jeda / game over. Semua teks Bahasa Indonesia.

import { W, H, CROPS, CROP_ORDER, WEATHER, seasonOf } from './config.js';
import { score, readyCrops } from './game.js';

function chip(ctx, x, y, w, h, label, value) {
  ctx.fillStyle = 'rgba(20, 40, 20, 0.55)';
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 10); ctx.fill();
  ctx.fillStyle = '#c8e6c9';
  ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(label, x + 12, y + 17);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillText(String(value), x + 12, y + 40);
}

export function drawHUD(ctx, g) {
  // Bar atas.
  ctx.fillStyle = 'rgba(27, 94, 32, 0.92)';
  ctx.fillRect(0, 0, W, 64);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('🌱 KEBUN BLOOM', 20, 40);

  chip(ctx, 250, 8, 150, 48, 'UANG', g.money + ' koin');
  chip(ctx, 412, 8, 150, 48, 'SKOR', score(g));
  chip(ctx, 574, 8, 130, 48, 'HARI', g.day + ' / ' + seasonOf(g.day));
  chip(ctx, 716, 8, 150, 48, 'CUACA', WEATHER[g.weather].label);
  chip(ctx, 878, 8, 130, 48, 'PANEN', g.harvests + 'x');
  chip(ctx, 1020, 8, 130, 48, 'SIAP PANEN', readyCrops(g).length);

  // Panel benih bawah.
  ctx.fillStyle = 'rgba(27, 94, 32, 0.92)';
  ctx.beginPath(); ctx.roundRect(60, 640, 1160, 70, 14); ctx.fill();
  CROP_ORDER.forEach((key, i) => {
    const c = CROPS[key];
    const x = 80 + i * 240;
    const selected = g.selected === key;
    ctx.fillStyle = selected ? '#ffd166' : 'rgba(255,255,255,0.16)';
    ctx.beginPath(); ctx.roundRect(x, 648, 220, 54, 10); ctx.fill();
    ctx.fillStyle = selected ? '#1b5e20' : '#ffffff';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`[${c.key}] ${c.name}`, x + 12, 668);
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillText(`benih ${c.seed} · jual ${c.sell} · ${c.growTime} dtk`, x + 12, 688);
    ctx.fillStyle = c.body;
    ctx.beginPath(); ctx.arc(x + 198, 675, 11, 0, Math.PI * 2); ctx.fill();
  });
  const hint = 'Klik petak: tanam / siram / panen · Spasi: siram semua · P: jeda · R: ulang';
  ctx.font = '12px system-ui, sans-serif';
  const hw = ctx.measureText(hint).width;
  ctx.fillStyle = 'rgba(20, 40, 20, 0.55)';
  ctx.beginPath(); ctx.roundRect(1210 - hw - 16, 616, hw + 16, 22, 8); ctx.fill();
  ctx.fillStyle = '#e8f5e9';
  ctx.textAlign = 'right';
  ctx.fillText(hint, 1210 - 8, 631);
}

function overlay(ctx, title, lines, accent) {
  ctx.fillStyle = 'rgba(10, 30, 12, 0.72)';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#fffde7';
  ctx.beginPath(); ctx.roundRect(340, 120, 600, 460, 20); ctx.fill();
  ctx.fillStyle = accent;
  ctx.font = 'bold 44px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, 640, 200);
  ctx.fillStyle = '#33691e';
  ctx.font = '18px system-ui, sans-serif';
  lines.forEach((ln, i) => ctx.fillText(ln, 640, 250 + i * 32));
}

export function drawMenu(ctx, g) {
  overlay(ctx, '🌱 KEBUN BLOOM', [
    'Tanam benih, siram sampai tumbuh,',
    'panen dan jual — kembangkan kebunmu!',
    '',
    'Klik petak kosong untuk menanam · klik tanaman untuk menyiram',
    'Klik tanaman berkilau untuk memanen · klik hama untuk membasmi',
    'Tombol 1-4 pilih benih · Spasi siram semua · P jeda · R ulang',
    '',
    'Hujan menyiram gratis. Tanaman layu kalau lama tidak disiram.',
    'Game over kalau uang habis dan tidak ada tanaman hidup.',
    '',
    'Tekan ENTER atau klik untuk mulai',
  ], '#2e7d32');
}

export function drawPaused(ctx) {
  overlay(ctx, 'JEDA', [
    'Kebunmu menunggu — tanaman tidak tumbuh saat jeda.',
    '',
    'Tekan P untuk lanjut · R untuk mulai dari awal',
  ], '#558b2f');
}

export function drawGameOver(ctx, g) {
  overlay(ctx, 'KEBUN LAYU…', [
    `Skor akhir: ${score(g)}  ·  Uang: ${g.money} koin`,
    `Hari ${g.day} (${seasonOf(g.day)})  ·  Cuaca ${WEATHER[g.weather].label}`,
    `Panen: ${g.harvests}x  ·  Benih ditanam: ${g.planted}  ·  Hama dibasmi: ${g.squashed}`,
    '',
    'Uangmu di bawah harga benih termurah dan',
    'tidak ada lagi tanaman hidup di kebun.',
    '',
    'Tekan R atau klik untuk berkebun lagi',
  ], '#8d6e63');
}
