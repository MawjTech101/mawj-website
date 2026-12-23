/** One sound, made on the spot: a key goes down. Only for keys that a visitor presses, never by itself. */

const STORED = "mawj.sound";
const VOLUME = 0.5;
const AT_LEAST_MS = 35;

let context: AudioContext | undefined;
let noise: AudioBuffer | undefined;
let lastAt = 0;
const listeners = new Set<() => void>();

export function isSoundOn(): boolean {
  try {
    return localStorage.getItem(STORED) !== "off";
  } catch {
    return true;
  }
}

export function toggleSound(): void {
  const next = isSoundOn() ? "off" : "on";
  try {
    localStorage.setItem(STORED, next);
  } catch {
    // Without storage the choice cannot be kept, and the sound stays on.
  }
  listeners.forEach((listener) => listener());
  playKey();
}

export function onSoundChange(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function makeNoise(audio: AudioContext): AudioBuffer {
  const buffer = audio.createBuffer(1, audio.sampleRate * 0.1, audio.sampleRate);
  buffer.getChannelData(0).forEach((_, i, data) => (data[i] = Math.random() * 2 - 1));
  return buffer;
}

/** A source that is loud at once and gone after `seconds`. */
function strike(audio: AudioContext, source: AudioScheduledSourceNode, loud: number, seconds: number, below: number): void {
  const now = audio.currentTime;
  const filter = new BiquadFilterNode(audio, { type: "lowpass", frequency: below });
  const gain = new GainNode(audio, { gain: 0.0001 });
  gain.gain.exponentialRampToValueAtTime(loud * VOLUME, now + 0.001);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + seconds);
  source.connect(filter).connect(gain).connect(audio.destination);
  source.start(now);
  source.stop(now + seconds + 0.02);
}

/** A mechanical switch: the clack of the plastic, then the thock of the case. No two are the same. */
export function playKey(): void {
  const now = performance.now();
  if (!isSoundOn() || now - lastAt < AT_LEAST_MS || typeof AudioContext === "undefined") return;
  lastAt = now;
  context ??= new AudioContext();
  noise ??= makeNoise(context);
  void context.resume();
  const pitch = 0.92 + Math.random() * 0.16;
  strike(context, new AudioBufferSourceNode(context, { buffer: noise }), 0.16, 0.03, 4200 * pitch);
  strike(context, new OscillatorNode(context, { frequency: 168 * pitch }), 0.3, 0.09, 900);
  strike(context, new OscillatorNode(context, { frequency: 410 * pitch }), 0.1, 0.035, 2400);
}
