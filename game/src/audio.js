// Tiny synthesized sound bank — no assets, no network.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function tone(freq, dur, type = 'sine', gain = 0.08, slide = 0) {
  if (muted) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), ctx.currentTime + dur);
    amp.gain.setValueAtTime(gain, ctx.currentTime);
    amp.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    osc.connect(amp).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + dur);
  } catch { /* sound is decoration; never break the game for it */ }
}

export const sfx = {
  play: () => tone(520, 0.12, 'triangle', 0.07, 240),
  hit: () => tone(160, 0.16, 'sawtooth', 0.09, -90),
  block: () => tone(300, 0.12, 'square', 0.05),
  heal: () => { tone(440, 0.18, 'sine', 0.07); setTimeout(() => tone(660, 0.22, 'sine', 0.07), 90); },
  coin: () => { tone(880, 0.1, 'triangle', 0.07); setTimeout(() => tone(1320, 0.16, 'triangle', 0.07), 70); },
  hurt: () => tone(110, 0.22, 'sawtooth', 0.1, -50),
  win: () => [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 0.26, 'triangle', 0.08), i * 120)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.3, 'triangle', 0.08), i * 150)),
};
