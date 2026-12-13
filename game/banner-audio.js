// banner-audio.js — procedural WebAudio: footsteps, sword, bowstring,
// banner cloth, river, shrine bell. No audio files, nothing external.
let ctx = null;
let muted = false;

export function ensureAudio() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); }
    catch (e) { ctx = null; }
  }
  if (ctx && ctx.state === "suspended") ctx.resume();
  return ctx;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() { return muted; }

function tone(freq, dur, type, gain, slideTo) {
  if (muted || !ensureAudio()) return;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type || "sine";
  osc.frequency.setValueAtTime(freq, ctx.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + dur);
  amp.gain.setValueAtTime(gain || 0.08, ctx.currentTime);
  amp.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
  osc.connect(amp).connect(ctx.destination);
  osc.start(); osc.stop(ctx.currentTime + dur);
}

function noise(dur, gain, filterFreq) {
  if (muted || !ensureAudio()) return;
  const buffer = ctx.createBuffer(1, ctx.sampleRate * dur, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource(); src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass"; filter.frequency.value = filterFreq || 900;
  const amp = ctx.createGain();
  amp.gain.setValueAtTime(gain || 0.06, ctx.currentTime);
  amp.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
  src.connect(filter).connect(amp).connect(ctx.destination);
  src.start();
}

export const sfx = {
  step() { noise(0.09, 0.035, 420); },
  sword() { noise(0.16, 0.09, 2600); tone(880, 0.12, "triangle", 0.04, 320); },
  bow() { tone(180, 0.14, "sawtooth", 0.03, 720); noise(0.1, 0.04, 1800); },
  hit() { tone(140, 0.18, "square", 0.07, 70); noise(0.12, 0.07, 600); },
  push() { noise(0.22, 0.08, 500); tone(220, 0.2, "triangle", 0.05, 110); },
  splash() { noise(0.45, 0.1, 1100); tone(420, 0.3, "sine", 0.04, 180); },
  fire() { noise(0.5, 0.09, 700); tone(90, 0.4, "sawtooth", 0.04, 60); },
  heal() { tone(660, 0.35, "sine", 0.06); setTimeout(() => tone(990, 0.4, "sine", 0.05), 110); },
  bell() { tone(1180, 0.9, "sine", 0.07); tone(1770, 0.6, "sine", 0.03); },
  banner() { noise(0.35, 0.06, 1500); tone(523, 0.3, "triangle", 0.05); },
  fallen() { tone(330, 0.6, "triangle", 0.07, 165); },
  victory() {
    [523, 659, 784, 1047].forEach((f, i) =>
      setTimeout(() => tone(f, 0.5, "triangle", 0.08), i * 150));
  },
};
