// KEBUN BLOOM — render.js
// Semua gambar digambar dengan kode di canvas: langit, kebun, tanaman
// per tahap tumbuh, hama, dan tanda air. Tanpa aset eksternal.

import { W, H, GARDEN, CROPS, seasonOf } from './config.js';
import { plotRect } from './game.js';

const FLOWER_COLORS = ['#ff8fab', '#ffd166', '#c77dff', '#ffffff', '#ff6b6b'];

function sky(ctx, g) {
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  if (g.weather === 'hujan') {
    grad.addColorStop(0, '#5b7a99'); grad.addColorStop(1, '#9db8c9');
  } else if (g.weather === 'mendung') {
    grad.addColorStop(0, '#8fb3d9'); grad.addColorStop(1, '#cfe3ef');
  } else {
    grad.addColorStop(0, '#7ec8f7'); grad.addColorStop(1, '#e8f9e0');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Matahari / awan mendung.
  if (g.weather === 'cerah') {
    ctx.fillStyle = '#fff3b0';
    ctx.beginPath(); ctx.arc(1120, 62, 42, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255, 243, 176, 0.35)';
    ctx.beginPath(); ctx.arc(1120, 62, 62, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = g.weather === 'hujan' ? '#6b7f92' : 'rgba(255,255,255,0.9)';
  for (const [cx, cy, s] of [[220, 62, 1], [520, 44, 0.8], [880, 70, 0.9]]) {
    ctx.beginPath();
    ctx.arc(cx, cy, 26 * s, 0, Math.PI * 2);
    ctx.arc(cx + 28 * s, cy - 8 * s, 20 * s, 0, Math.PI * 2);
    ctx.arc(cx + 56 * s, cy, 24 * s, 0, Math.PI * 2);
    ctx.fill();
  }

  // Bukit hijau di kejauhan + pagar kayu.
  ctx.fillStyle = '#8fce6e';
  ctx.beginPath();
  ctx.moveTo(0, 640); ctx.quadraticCurveTo(320, 580, 640, 630);
  ctx.quadraticCurveTo(960, 680, 1280, 620); ctx.lineTo(1280, 720); ctx.lineTo(0, 720);
  ctx.fill();
  ctx.fillStyle = '#b08954';
  ctx.fillRect(0, 636, W, 8);
  for (let x = 30; x < W; x += 90) ctx.fillRect(x, 614, 10, 30);

  // Dekorasi halaman bawah (bunga liar / batu) — posisi dari seed.
  for (const d of g.decor) {
    if (d.kind === 'stone') {
      ctx.fillStyle = '#9aa5a0';
      ctx.beginPath(); ctx.ellipse(d.x, d.y, 10, 6, 0, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = FLOWER_COLORS[d.hue];
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(d.x + Math.cos(a) * 5, d.y + Math.sin(a) * 5, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#ffd166';
      ctx.beginPath(); ctx.arc(d.x, d.y, 3, 0, Math.PI * 2); ctx.fill();
    }
  }

  // Hujan: garis-garis miring.
  if (g.weather === 'hujan') {
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < 40; i++) {
      const x = (i * 137) % W;
      const y = (i * 89) % 300;
      ctx.moveTo(x, y); ctx.lineTo(x - 8, y + 22);
    }
    ctx.stroke();
  }
}

function stageOf(growth) {
  if (growth >= 1) return 3;      // siap panen
  if (growth >= 0.55) return 2;   // tumbuh besar
  if (growth >= 0.18) return 1;   // kecambah
  return 0;                       // benih
}

function drawPlant(ctx, cx, baseY, crop, growth) {
  const c = CROPS[crop];
  const st = stageOf(growth);
  if (st === 0) {
    // Benih: tiga titik di tanah.
    ctx.fillStyle = '#6b4a2b';
    for (const dx of [-8, 0, 8]) {
      ctx.beginPath(); ctx.arc(cx + dx, baseY - 6, 3, 0, Math.PI * 2); ctx.fill();
    }
    return;
  }
  const h = st === 1 ? 22 : st === 2 ? 40 : 52;
  // Batang + daun.
  ctx.strokeStyle = c.leaf;
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(cx, baseY); ctx.lineTo(cx, baseY - h); ctx.stroke();
  ctx.fillStyle = c.leaf;
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(cx + dir * 14, baseY - h * 0.6, 14, 7, dir * 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Buah.
  if (st === 2) {
    ctx.fillStyle = c.body;
    ctx.beginPath(); ctx.arc(cx, baseY - h - 6, 8, 0, Math.PI * 2); ctx.fill();
  } else if (st === 3) {
    const r = crop === 'pumpkin' ? 20 : crop === 'tomato' ? 15 : 12;
    ctx.fillStyle = c.body;
    if (crop === 'carrot') {
      // Wortel: pucuk oranye menyembul dari tanah.
      ctx.beginPath();
      ctx.moveTo(cx - 10, baseY - 4); ctx.lineTo(cx + 10, baseY - 4);
      ctx.lineTo(cx, baseY - 22); ctx.closePath(); ctx.fill();
    } else if (crop === 'berry') {
      for (const [dx, dy] of [[-10, -8], [10, -10], [0, -18]]) {
        ctx.beginPath(); ctx.arc(cx + dx, baseY + dy, 7, 0, Math.PI * 2); ctx.fill();
      }
    } else {
      ctx.beginPath(); ctx.arc(cx, baseY - h - 8, r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.beginPath(); ctx.arc(cx - r * 0.3, baseY - h - 8 - r * 0.3, r * 0.3, 0, Math.PI * 2); ctx.fill();
    }
    // Kilau "siap panen".
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(cx, baseY - h - 8, r + 7, 0, Math.PI * 2); ctx.stroke();
  }
}

function drawPest(ctx, cx, cy, pest) {
  if (pest.type === 'kutu') {
    ctx.fillStyle = pest.hp > 1 ? '#8d6e63' : '#a1887f';
    ctx.beginPath(); ctx.arc(cx, cy, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3e2723';
    ctx.beginPath(); ctx.arc(cx - 4, cy - 3, 2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + 4, cy - 3, 2, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillStyle = '#7ac74f';
    ctx.beginPath(); ctx.ellipse(cx, cy, 16, 9, 0.3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#558b2f';
    ctx.beginPath(); ctx.arc(cx + 14, cy - 2, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1b5e20';
    ctx.beginPath(); ctx.arc(cx + 16, cy - 4, 1.8, 0, Math.PI * 2); ctx.fill();
  }
  // Label + sisa HP kutu.
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 11px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(pest.type === 'kutu' ? 'KUTU x' + pest.hp : 'ULAT', cx, cy - 20);
}

function drawPlot(ctx, g, col, row, p) {
  const r = plotRect(col, row);
  // Tanah petak.
  ctx.fillStyle = p.wilted ? '#8a7a63' : '#7a5230';
  ctx.beginPath();
  ctx.roundRect(r.x, r.y, r.w, r.h, 14);
  ctx.fill();
  ctx.fillStyle = p.water > 0 ? '#5d3d22' : '#8a6238';
  ctx.beginPath();
  ctx.roundRect(r.x + 8, r.y + 10, r.w - 16, r.h - 20, 10);
  ctx.fill();
  // Garis garu tanah.
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 2;
  for (let i = 1; i <= 3; i++) {
    ctx.beginPath();
    ctx.moveTo(r.x + 14, r.y + 12 + i * 24);
    ctx.lineTo(r.x + r.w - 14, r.y + 12 + i * 24);
    ctx.stroke();
  }

  const cx = r.x + r.w / 2;
  const baseY = r.y + r.h - 22;
  if (p.crop) {
    if (p.wilted) {
      // Tanaman layu: batang cokelat rebah.
      ctx.strokeStyle = '#6d4c41';
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(cx, baseY); ctx.lineTo(cx + 12, baseY - 14); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx, baseY); ctx.lineTo(cx - 14, baseY - 10); ctx.stroke();
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 11px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('LAYU — klik bersihkan', cx, r.y + 20);
    } else {
      drawPlant(ctx, cx, baseY, p.crop, p.growth);
      if (p.growth >= 1) {
        ctx.fillStyle = '#ffd166';
        ctx.font = 'bold 13px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('PANEN!', cx, r.y + 22);
      }
    }
  } else {
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.font = '12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('petak kosong', cx, r.y + r.h / 2 - 4);
    ctx.fillText('klik utk tanam', cx, r.y + r.h / 2 + 14);
  }

  // Bar air (biru) + bar tumbuh (hijau) di bawah petak.
  const barW = r.w - 24;
  const bx = r.x + 12;
  const by = r.y + r.h - 12;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(bx, by, barW, 5);
  ctx.fillStyle = '#29b6f6';
  ctx.fillRect(bx, by, barW * (p.water / 100), 5);
  if (p.crop && !p.wilted) {
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(bx, by - 8, barW, 5);
    ctx.fillStyle = '#66bb6a';
    ctx.fillRect(bx, by - 8, barW * p.growth, 5);
  }

  if (p.pest) drawPest(ctx, cx + 42, r.y + 30, p.pest);
}

export function drawWorld(ctx, g) {
  sky(ctx, g);
  // Papan nama kebun.
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.beginPath(); ctx.roundRect(90, 78, 300, 30, 8); ctx.fill();
  ctx.fillStyle = '#2e7d32';
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`Kebun Bloom — Musim ${seasonOf(g.day)}`, 102, 99);

  for (let row = 0; row < GARDEN.rows; row++) {
    for (let col = 0; col < GARDEN.cols; col++) {
      drawPlot(ctx, g, col, row, g.plots[row * GARDEN.cols + col]);
    }
  }
}
