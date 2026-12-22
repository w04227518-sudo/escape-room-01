// Tiny WebAudio synth: every sound is generated, no audio files.
let ctx = null;
let muted = false;
let ambient = null;

export function setMuted(value) {
  muted = value;
  if (ambient) ambient.gain.gain.value = muted ? 0 : 0.035;
}
export function isMuted() { return muted; }

function ac() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur = 0.18, type = 'sine', gain = 0.16, when = 0, slide = 0) {
  if (muted) return;
  const a = ac(); if (!a) return;
  const t = a.currentTime + when;
  const osc = a.createOscillator();
  const g = a.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(a.destination);
  osc.start(t); osc.stop(t + dur + 0.05);
}

function noise(dur = 0.4, gain = 0.12, freq = 800, when = 0) {
  if (muted) return;
  const a = ac(); if (!a) return;
  const t = a.currentTime + when;
  const len = Math.floor(a.sampleRate * dur);
  const buf = a.createBuffer(1, len, a.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = a.createBufferSource(); src.buffer = buf;
  const filter = a.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = freq;
  const g = a.createGain(); g.gain.value = gain;
  src.connect(filter).connect(g).connect(a.destination);
  src.start(t);
}

export const sfx = {
  click: () => tone(620, 0.07, 'triangle', 0.08),
  hover: () => tone(880, 0.04, 'sine', 0.025),
  pickup: () => { tone(660, 0.12, 'triangle', 0.14); tone(990, 0.16, 'triangle', 0.12, 0.07); },
  locked: () => { tone(160, 0.16, 'square', 0.07); tone(140, 0.2, 'square', 0.07, 0.12); },
  unlock: () => { noise(0.12, 0.1, 2400); tone(523, 0.22, 'triangle', 0.16, 0.08); tone(784, 0.3, 'triangle', 0.16, 0.2); },
  drawer: () => noise(0.35, 0.09, 500),
  creak: () => tone(110, 0.5, 'sawtooth', 0.045, 0, 70),
  wrong: () => { tone(220, 0.2, 'square', 0.08); tone(185, 0.3, 'square', 0.08, 0.14); },
  gear: () => { tone(340, 0.09, 'square', 0.06); tone(430, 0.09, 'square', 0.06, 0.09); tone(560, 0.14, 'square', 0.06, 0.18); },
  beam: () => tone(440, 0.7, 'sine', 0.1, 0, 660),
  thunder: () => { noise(1.4, 0.16, 220); noise(0.9, 0.1, 140, 0.25); },
  bell: (i) => { const f = [523.25, 587.33, 659.25, 783.99][i % 4]; tone(f, 0.9, 'sine', 0.2); tone(f * 2.76, 0.4, 'sine', 0.05); },
  chime: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.5, 'triangle', 0.14, i * 0.13)),
  escape: () => [392, 523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.7, 'triangle', 0.16, i * 0.16)),
  fail: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.6, 'triangle', 0.14, i * 0.22)),
};

export function startAmbient() {
  const a = ac(); if (!a || ambient) return;
  const len = a.sampleRate * 3;
  const buf = a.createBuffer(1, len, a.sampleRate);
  const data = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    last = last * 0.97 + white * 0.03;
    data[i] = last * 3.2;
  }
  const src = a.createBufferSource(); src.buffer = buf; src.loop = true;
  const filter = a.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 420;
  const gain = a.createGain(); gain.gain.value = muted ? 0 : 0.035;
  const lfo = a.createOscillator(); lfo.frequency.value = 0.09;
  const lfoGain = a.createGain(); lfoGain.gain.value = 0.018;
  lfo.connect(lfoGain).connect(gain.gain);
  src.connect(filter).connect(gain).connect(a.destination);
  src.start(); lfo.start();
  ambient = { gain };
}
