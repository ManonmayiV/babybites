// Baby sounds synthesized with the Web Audio API. No audio files, so nothing to license.
let ctx: AudioContext | null = null;

function ac(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const W = window as unknown as { AudioContext?: typeof AudioContext; webkitAudioContext?: typeof AudioContext };
  const Ctor = W.AudioContext ?? W.webkitAudioContext;
  if (!Ctor) return null;
  if (!ctx) ctx = new Ctor();
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

function tone(c: AudioContext, t0: number, dur: number, f0: number, f1: number, vol: number, vibHz = 0, vibDepth = 0) {
  const osc = c.createOscillator();
  const gain = c.createGain();
  const lp = c.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 2200;
  osc.type = 'sine';
  osc.frequency.setValueAtTime(f0, t0);
  osc.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
  if (vibHz > 0) {
    const lfo = c.createOscillator();
    const lfoGain = c.createGain();
    lfo.frequency.value = vibHz;
    lfoGain.gain.value = vibDepth;
    lfo.connect(lfoGain).connect(osc.frequency);
    lfo.start(t0);
    lfo.stop(t0 + dur + 0.05);
  }
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(vol, t0 + Math.min(0.03, dur / 3));
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(lp).connect(gain).connect(c.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

/** Little "hee-hee-hee" giggle. */
export function giggle() {
  const c = ac(); if (!c) return;
  const t = c.currentTime + 0.02;
  const base = 620 + Math.random() * 120;
  [0, 1, 2, 3, 4].forEach(i => {
    const f = base * (1 + 0.18 * Math.sin(i * 0.9 + 1));
    tone(c, t + i * 0.13, 0.1, f * 1.25, f * 0.9, 0.16 - i * 0.015, 22, 25);
  });
}

/** Soft "ooh" coo. */
export function coo() {
  const c = ac(); if (!c) return;
  const t = c.currentTime + 0.02;
  tone(c, t, 0.35, 420, 640, 0.15, 6, 18);
  tone(c, t + 0.32, 0.45, 640, 470, 0.13, 6, 18);
}

/** Tiny bubble pop for taps. */
export function pop() {
  const c = ac(); if (!c) return;
  tone(c, c.currentTime + 0.01, 0.09, 700, 320, 0.12);
}
