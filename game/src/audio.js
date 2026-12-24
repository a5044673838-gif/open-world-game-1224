// Tiny WebAudio sound effects: oscillator bleeps only, created lazily
// after the first user gesture so the page never autoplays sound.

let ctx = null;
let master = null;

export function unlockAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return;
  }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = 0.16;
    master.connect(ctx.destination);
  } catch {
    ctx = null;
  }
}

function tone(freq, dur, type = 'sine', delay = 0, slideTo = null) {
  if (!ctx || !master) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(0.9, t0 + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export const sfx = {
  coin() { tone(1180, 0.12, 'triangle'); tone(1760, 0.18, 'triangle', 0.07); },
  shard() { tone(880, 0.16, 'sine'); tone(1320, 0.22, 'sine', 0.09); tone(1760, 0.3, 'sine', 0.18); },
  talk() { tone(620, 0.09, 'triangle'); tone(740, 0.09, 'triangle', 0.08); },
  beacon() {
    [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.42, 'triangle', i * 0.13));
    tone(1568, 0.7, 'sine', 0.55);
  },
  door() { tone(340, 0.14, 'square', 0, 240); },
  engine() { tone(120, 0.35, 'sawtooth', 0, 220); },
  jump() { tone(420, 0.16, 'sine', 0, 760); },
  splash() { tone(300, 0.2, 'sine', 0, 140); },
  fanfare() {
    [523, 523, 523, 659, 784, 1046, 784, 1046].forEach((f, i) =>
      tone(f, 0.34, 'triangle', i * 0.16));
  },
};
