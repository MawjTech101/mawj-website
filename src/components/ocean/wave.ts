/**
 * The shape of the wave.
 *
 * The sea is a flat grid of keys: `u` runs along the crest, `v` runs from the
 * shore out to the horizon, and one unit is one key. A breaker is made by
 * bending that grid, never stretching it: the profile stores the *angle* of the
 * surface at every `v`, and scaling that angle by the curl amount `a` unrolls it
 * smoothly from a flat keyboard (a = 0) to a full barrel (a = 1).
 */

export const ROWS = 100;
/** World z of row 0, the row nearest the camera. */
export const FRONT_Z = 20;

const FACE_START = 16;
const FACE_END = 47;
const TIP_END = 50;
export const LIP_V = (FACE_END + TIP_END) / 2;
export const FACE_V: readonly [number, number] = [FACE_START, FACE_END];

const SAMPLES_PER_KEY = 4;
export const PROFILE_W = ROWS * SAMPLES_PER_KEY + 1;
export const PROFILE_H = 33;

const smooth = (t: number) => t * t * (3 - 2 * t);
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));

/** Surface angle in degrees for a full barrel: 90 is vertical, 180 is the ceiling. */
function fullAngle(v: number): number {
  if (v < FACE_START) return 0;
  if (v < FACE_END) return 228 * Math.pow((v - FACE_START) / (FACE_END - FACE_START), 1.3);
  if (v < TIP_END) return 228 - 176 * smooth((v - FACE_END) / (TIP_END - FACE_END));
  if (v < 63) return 52 * (1 - smooth((v - TIP_END) / 13));
  if (v < 74) return -40 * smooth((v - 63) / 11);
  return -40 * (1 - smooth(clamp01((v - 74) / 20)));
}

/** RGBA float table: height, forward distance, angle (radians), unused. */
export function buildProfile(): Float32Array {
  const table = new Float32Array(PROFILE_W * PROFILE_H * 4);
  const step = 1 / SAMPLES_PER_KEY;
  const angles = Array.from({ length: PROFILE_W }, (_, i) => (fullAngle(i * step) * Math.PI) / 180);

  for (let row = 0; row < PROFILE_H; row++) {
    const a = row / (PROFILE_H - 1);
    const rise = (backScale: number) =>
      angles.reduce((y, t) => y + Math.sin(a * (t < 0 ? t * backScale : t)) * step, 0);
    // Tune the back slope so the water always returns to sea level behind the wave.
    let lo = 0;
    let hi = 2.2;
    for (let i = 0; i < 40; i++) {
      const mid = (lo + hi) / 2;
      if (rise(mid) > 0) lo = mid;
      else hi = mid;
    }
    const back = a === 0 ? 0 : lo;
    let y = 0;
    let d = 0;
    for (let i = 0; i < PROFILE_W; i++) {
      const t = a * (angles[i] < 0 ? angles[i] * back : angles[i]);
      table.set([y, d, t, 0], (row * PROFILE_W + i) * 4);
      y += Math.sin(t) * step;
      d += Math.cos(t) * step;
    }
  }
  return table;
}

export interface SeaState {
  time: number;
  curl: number;
  peel: number;
  peelWidth: number;
  amp: number;
  flow: number;
  /** 1 breaks left to right; -1 breaks right to left, for Arabic. */
  mirror: number;
}

export interface Seat {
  x: number;
  y: number;
  z: number;
  /** Surface angle at this point, radians. */
  angle: number;
}

/** Four crossing swells: [du, dv, speed, height]. Mirrored in the shader. */
export const SWELLS: ReadonlyArray<readonly [number, number, number, number]> = [
  [0.21, 0.13, 0.9, 0.55],
  [-0.17, 0.29, 1.3, 0.35],
  [0.43, 0.11, -1.1, 0.2],
  [-0.35, 0.5, 1.9, 0.12],
];

export function swell(u: number, v: number, time: number) {
  let h = 0;
  let hu = 0;
  let hv = 0;
  for (const [du, dv, w, a] of SWELLS) {
    const p = du * u + dv * v + w * time;
    h += a * Math.sin(p);
    hu += a * du * Math.cos(p);
    hv += a * dv * Math.cos(p);
  }
  return { h, hu, hv };
}

export function curlAt(u: number, s: SeaState): number {
  const t = clamp01((u - (s.peel - s.peelWidth)) / (2 * s.peelWidth));
  return clamp01(s.curl * smooth(t) * (1 + 0.035 * Math.sin(u * 0.31 + s.time * 0.6)));
}

const wobble = (u: number) => 1.3 * Math.sin(u * 0.16) + 0.6 * Math.sin(u * 0.37 + 1.7);

/** Where the water surface is at (u, v), swell included. CPU twin of `seaSeat`. */
export function seatAt(
  profile: Float32Array,
  u: number,
  v: number,
  s: SeaState,
  out: Seat = { x: 0, y: 0, z: 0, angle: 0 },
): Seat {
  const along = u * s.mirror;
  const a = curlAt(along, s);
  const bend = wobble(along) * a;
  const x = Math.min(PROFILE_W - 1.001, Math.max(0, (v + bend) * SAMPLES_PER_KEY));
  const y = Math.min(PROFILE_H - 1.001, a * (PROFILE_H - 1));
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const fx = x - x0;
  const fy = y - y0;
  const at = (cx: number, cy: number, c: number) => profile[(cy * PROFILE_W + cx) * 4 + c];
  const read = (c: number) =>
    (at(x0, y0, c) * (1 - fx) + at(x0 + 1, y0, c) * fx) * (1 - fy) +
    (at(x0, y0 + 1, c) * (1 - fx) + at(x0 + 1, y0 + 1, c) * fx) * fy;
  const angle = read(2);
  const { h } = swell(u, v, s.time);
  const lift = h * s.amp;
  out.x = u;
  out.y = read(0) + Math.cos(angle) * lift;
  out.z = FRONT_Z - (read(1) - bend) + Math.sin(angle) * lift;
  out.angle = angle;
  return out;
}
