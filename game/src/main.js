// KEBUN BLOOM — main.js
// Wiring: loop fixed-step 60 Hz, input keyboard + mouse, mode demo
// ?shot= (satu frame beku, reproduktif) dan ?bench=1 probe throughput.

import { W, H, KEYS, SHOT_STATES, CROP_ORDER } from './config.js';
import {
  createGame, startGame, step, clickPlot, waterAll, applyShotState,
} from './game.js';
import { drawWorld } from './render.js';
import { drawHUD, drawMenu, drawPaused, drawGameOver } from './hud.js';
import { ensureAudio, toggleMute, sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') ?? 7) || 7;
const shotMode = params.get('shot');
const bench = params.get('bench') === '1';

const g = createGame(seed);
let prevState = g.state;
let prevDay = g.day;
let prevHarvests = 0;
let prevSquashed = 0;

function render() {
  ctx.clearRect(0, 0, W, H);
  drawWorld(ctx, g);
  if (g.state === 'menu') drawMenu(ctx, g);
  else {
    drawHUD(ctx, g);
    if (g.state === 'paused') drawPaused(ctx);
    if (g.state === 'over') drawGameOver(ctx, g);
  }
}

function playSounds() {
  if (g.harvests > prevHarvests) sfx.harvest();
  if (g.squashed > prevSquashed) sfx.squash();
  if (g.day > prevDay) {
    if (g.weather === 'hujan') sfx.rain(); else sfx.newDay();
  }
  if (g.state === 'over' && prevState !== 'over') sfx.gameOver();
  prevHarvests = g.harvests;
  prevSquashed = g.squashed;
  prevDay = g.day;
  prevState = g.state;
}

const STEP = 1 / 60;
let acc = 0;
let last = performance.now();

function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (!g.shotMode && g.state === 'playing') {
    acc += dt;
    while (acc >= STEP) {
      step(g, STEP);
      acc -= STEP;
    }
    playSounds();
  }
  render();
  if (!bench) requestAnimationFrame(frame);
}

function doClick(x, y) {
  if (g.shotMode) return;
  if (g.state === 'menu') { startGame(g); return; }
  if (g.state === 'over') { startGame(g); return; }
  if (g.state !== 'playing') return;
  const action = clickPlot(g, x, y);
  if (action === 'plant') sfx.plant();
  else if (action === 'water') sfx.water();
  else if (action === 'poor') sfx.poor();
}

window.addEventListener('keydown', (ev) => {
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(ev.code)) ev.preventDefault();
  ensureAudio();
  if (KEYS.mute.includes(ev.code)) { toggleMute(); return; }
  if (g.shotMode) return;
  const seedIdx = KEYS.seeds.indexOf(ev.code);
  if (seedIdx >= 0) { g.selected = CROP_ORDER[seedIdx]; return; }
  if (KEYS.waterAll.includes(ev.code) && g.state === 'playing') {
    if (waterAll(g) > 0) sfx.water();
    return;
  }
  if (KEYS.start.includes(ev.code) && g.state === 'menu') { startGame(g); return; }
  if (KEYS.restart.includes(ev.code) && (g.state === 'over' || g.state === 'playing')) { startGame(g); return; }
  if (KEYS.pause.includes(ev.code)) {
    if (g.state === 'playing') g.state = 'paused';
    else if (g.state === 'paused') g.state = 'playing';
  }
});

canvas.addEventListener('mousedown', (ev) => {
  ensureAudio();
  const rect = canvas.getBoundingClientRect();
  const x = (ev.clientX - rect.left) * (W / rect.width);
  const y = (ev.clientY - rect.top) * (H / rect.height);
  doClick(x, y);
});

// Mode demo / bench.
if (shotMode) {
  applyShotState(g, shotMode, SHOT_STATES);
  // Satu frame beku: gambar sekali, jangan pernah step / animasi.
  render();
} else if (bench) {
  // Probe throughput: 600 langkah sim + render, dihitung waktunya.
  startGame(g);
  const t0 = performance.now();
  for (let i = 0; i < 600; i++) {
    step(g, STEP);
    // Aksi berkala supaya bench menyerupai permainan nyata.
    if (i % 60 === 0) clickPlot(g, 150, 150);
    render();
  }
  const ms = performance.now() - t0;
  document.title = `bench ${(600 / (ms / 1000)).toFixed(0)} fps`;
  const el = document.createElement('pre');
  el.id = 'bench';
  el.textContent = `bench ${ms.toFixed(0)} ms for 600 steps+render = ${(600 / (ms / 1000)).toFixed(1)} fps`;
  document.body.appendChild(el);
} else {
  requestAnimationFrame(frame);
}
