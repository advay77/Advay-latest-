// Synthwave soundtrack for the Showreel, made with the Web Audio API (no audio files).
// The reel asks for one sixteenth-note step at a time, so the music stays locked to the frames:
// one step is 4 frames at 30 fps, which puts the tempo at 112.5 bpm.

const mtof = (m: number) => 440 * 2 ** ((m - 69) / 12);
const CHORDS = [[57, 60, 64], [53, 57, 60], [55, 60, 64], [55, 59, 62]]; // Am F C G
const ROOTS = [45, 41, 48, 43];

export type StepCue = {
  /** Step number from the start of the loop. */
  step: number;
  /** Length of one step in seconds. */
  len: number;
  /** A photo changes during this step. */
  cut: boolean;
  /** A new journey chapter or scene starts during this step. */
  hit: boolean;
  /** True while the intro plays: drums wait for the first downbeat after it. */
  intro: boolean;
};

export function createReelAudio() {
  const ctx = new AudioContext();
  const out = ctx.createGain();
  out.gain.value = 0.55;
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -14;
  comp.ratio.value = 4;
  out.connect(comp).connect(ctx.destination);

  const noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const nd = noiseBuf.getChannelData(0);
  for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;

  const env = (g: GainNode, t: number, attack: number, peak: number, dur: number) => {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  };

  type ToneOpts = { type?: OscillatorType; gain?: number; cutoff?: number; attack?: number; detune?: number; q?: number };
  const tone = (t: number, midi: number, dur: number, o: ToneOpts = {}) => {
    const osc = ctx.createOscillator();
    const f = ctx.createBiquadFilter();
    const g = ctx.createGain();
    osc.type = o.type ?? 'sawtooth';
    osc.frequency.value = mtof(midi);
    osc.detune.value = o.detune ?? 0;
    f.type = 'lowpass';
    f.frequency.value = o.cutoff ?? 2000;
    f.Q.value = o.q ?? 1;
    env(g, t, o.attack ?? 0.005, o.gain ?? 0.1, dur);
    osc.connect(f).connect(g).connect(out);
    osc.start(t);
    osc.stop(t + dur + 0.05);
  };

  const noise = (t: number, dur: number, gain: number, type: BiquadFilterType, freq: number, q = 1, sweepTo?: number) => {
    const s = ctx.createBufferSource();
    const f = ctx.createBiquadFilter();
    const g = ctx.createGain();
    s.buffer = noiseBuf;
    f.type = type;
    f.frequency.setValueAtTime(freq, t);
    if (sweepTo) f.frequency.exponentialRampToValueAtTime(sweepTo, t + dur);
    f.Q.value = q;
    env(g, t, sweepTo ? dur * 0.7 : 0.002, gain, dur);
    s.connect(f).connect(g).connect(out);
    s.start(t, Math.random() * 0.5);
    s.stop(t + dur + 0.05);
  };

  const kick = (t: number) => {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.frequency.setValueAtTime(150, t);
    o.frequency.exponentialRampToValueAtTime(42, t + 0.12);
    env(g, t, 0.003, 0.9, 0.32);
    o.connect(g).connect(out);
    o.start(t);
    o.stop(t + 0.4);
  };
  const snare = (t: number) => {
    noise(t, 0.18, 0.32, 'bandpass', 1900, 0.8);
    tone(t, 50, 0.08, { type: 'triangle', gain: 0.12, cutoff: 3000 });
  };
  const hat = (t: number) => noise(t, 0.04, 0.05, 'highpass', 7500);
  const crash = (t: number) => noise(t, 1.1, 0.09, 'highpass', 5000);
  const whoosh = (t: number, len: number) => noise(t, len * 2.5, 0.07, 'bandpass', 600, 2, 5000);

  /** Schedule one step of music at audio time `t`. */
  function step(t: number, c: StepCue) {
    const s = c.step % 16;
    const bar = Math.floor(c.step / 16);
    const ch = CHORDS[bar % 4];
    const r = ROOTS[bar % 4];
    const d = c.len;
    if (!c.intro) {
      if (s % 4 === 0) kick(t);
      if (s === 4 || s === 12) snare(t);
      if (s % 2 === 1) hat(t);
    }
    if (s % 2 === 0) tone(t, s % 4 === 0 ? r - 12 : r, d * 1.8, { gain: 0.15, cutoff: 700, q: 6 });
    tone(t, ch[s % 3] + 12 + (s >= 8 && s % 3 === 2 ? 12 : 0), d * 0.9, { type: 'square', gain: 0.032, cutoff: 2600 });
    if (s === 0) ch.forEach((n) => [-8, 8].forEach((dt) => tone(t, n, d * 16, { gain: 0.02, cutoff: 1800, attack: d * 5, detune: dt })));
    if (c.hit) crash(t);
    else if (c.cut) whoosh(t, d);
  }

  return {
    ctx,
    step,
    close: () => ctx.close(),
  };
}

export type ReelAudio = ReturnType<typeof createReelAudio>;
