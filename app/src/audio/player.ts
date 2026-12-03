import type { Tone } from './recipes';

// The audio edge: one lazily created context, so nothing exists before the first user gesture (autoplay policy).
let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let noise: AudioBuffer | null = null;

const noiseBuffer = (context: AudioContext): AudioBuffer => {
  if (noise) return noise;
  const buffer = context.createBuffer(1, Math.ceil(context.sampleRate * 0.1), context.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  noise = buffer;
  return buffer;
};

/** Create or resume the context. Call from a keydown or click handler. */
export const unlockAudio = (): void => {
  try {
    if (!ctx) {
      ctx = new AudioContext({ latencyHint: 'interactive' });
      master = ctx.createGain();
      master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') void ctx.resume();
  } catch {
    // Audio must never break typing.
  }
};

const source = (context: AudioContext, tone: Tone): AudioScheduledSourceNode => {
  if (tone.kind === 'osc') {
    const { wave = 'sine', freq = 440 } = tone;
    const osc = context.createOscillator();
    osc.type = wave;
    osc.frequency.value = freq;
    return osc;
  }
  const node = context.createBufferSource();
  node.buffer = noiseBuffer(context);
  return node;
};

const schedule = (context: AudioContext, out: AudioNode, tone: Tone, volume: number): void => {
  const start = context.currentTime + tone.at;
  const end = start + tone.duration;
  const env = context.createGain();
  env.gain.setValueAtTime(0, start);
  env.gain.linearRampToValueAtTime(tone.gain * volume, start + 0.002);
  env.gain.exponentialRampToValueAtTime(0.0001, end);
  env.connect(out);
  const src = source(context, tone);
  if (tone.kind === 'noise' && tone.filterHz) {
    const filter = context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = tone.filterHz;
    src.connect(filter);
    filter.connect(env);
  } else {
    src.connect(env);
  }
  src.start(start);
  src.stop(end);
};

/** Schedule tones now at `volume` (0..1). Silent before unlockAudio or when the volume is 0. */
export const playTones = (tones: readonly Tone[], volume: number): void => {
  if (volume <= 0 || !ctx || !master) return;
  try {
    for (const tone of tones) schedule(ctx, master, tone, volume);
  } catch {
    // Audio must never break typing.
  }
};
