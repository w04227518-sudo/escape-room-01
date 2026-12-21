// Tiny synthesized sound effects — no audio files, all WebAudio.
let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, when = 0, slideTo = null) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  const t0 = ac.currentTime + when;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noise(dur, gain = 0.08, when = 0, freq = 900) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  const t0 = ac.currentTime + when;
  const len = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  const amp = ac.createGain();
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  click() { tone(660, 0.06, 'triangle', 0.06); },
  pickup() { tone(880, 0.1, 'sine', 0.1); tone(1318, 0.14, 'sine', 0.09, 0.07); },
  unlock() { noise(0.08, 0.1, 0, 2400); tone(523, 0.12, 'triangle', 0.1, 0.06); tone(784, 0.18, 'triangle', 0.1, 0.14); },
  denied() { tone(196, 0.16, 'square', 0.05); tone(185, 0.2, 'square', 0.05, 0.12); },
  keypad() { tone(1046, 0.07, 'square', 0.035); },
  dial() { noise(0.05, 0.09, 0, 1600); tone(392, 0.07, 'triangle', 0.07, 0.02); },
  drawer() { noise(0.28, 0.07, 0, 420); },
  paper() { noise(0.18, 0.05, 0, 3200); },
  uv() { tone(1568, 0.25, 'sine', 0.05, 0, 2093); },
  chime() { [659, 784, 988, 1318].forEach((f, i) => tone(f, 0.5, 'sine', 0.1, i * 0.16)); },
  gear() { for (let i = 0; i < 5; i++) noise(0.04, 0.08, i * 0.11, 1100 + i * 160); },
  door() { noise(0.9, 0.12, 0, 240); tone(98, 0.9, 'sine', 0.1, 0, 65); },
  win() { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.55, 'triangle', 0.11, i * 0.14)); },
  lose() { [392, 370, 349, 311].forEach((f, i) => tone(f, 0.5, 'sine', 0.1, i * 0.22)); },
  tick() { tone(1200, 0.03, 'square', 0.02); },
};
