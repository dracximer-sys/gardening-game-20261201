// KEBUN BLOOM — audio.js
// Semua bunyi disintesis WebAudio (tanpa file suara): tanam, siram,
// panen, basmi hama, hari baru, dan game over.

let ctx = null;
let muted = false;

export function ensureAudio() {
  if (!ctx) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
    } catch {
      ctx = null;
    }
  }
  if (ctx && ctx.state === 'suspended') void ctx.resume();
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}

function tone(freq, dur, type, vol, when = 0, slideTo = 0) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

export const sfx = {
  plant() { tone(420, 0.12, 'sine', 0.18, 0, 300); tone(640, 0.1, 'triangle', 0.12, 0.05); },
  water() { tone(900, 0.18, 'sine', 0.12, 0, 420); tone(700, 0.15, 'sine', 0.1, 0.08, 500); },
  harvest() { tone(523, 0.1, 'triangle', 0.2); tone(659, 0.1, 'triangle', 0.2, 0.08); tone(784, 0.18, 'triangle', 0.2, 0.16); },
  squash() { tone(220, 0.12, 'square', 0.14, 0, 90); },
  poor() { tone(180, 0.16, 'square', 0.1, 0, 140); },
  newDay() { tone(392, 0.12, 'sine', 0.14); tone(523, 0.16, 'sine', 0.14, 0.1); },
  rain() { tone(1200, 0.3, 'sine', 0.05, 0, 700); },
  gameOver() {
    tone(392, 0.25, 'triangle', 0.18);
    tone(330, 0.25, 'triangle', 0.18, 0.22);
    tone(262, 0.45, 'triangle', 0.18, 0.44);
  },
};
