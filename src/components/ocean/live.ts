import { rgb } from "./colour";
import type { Shot } from "./shots";

const NUMERIC = [
  "fov", "shift", "rise", "curl", "peel", "peelWidth", "amp", "flow", "night", "fog", "fogStart", "lightPower",
  "envPower", "board", "boardTilt", "boardTurn", "boardScale", "enter", "letters", "hot", "bend", "spin", "hum",
] as const;
const VECTORS = ["cam", "look", "lightDir", "boardAt", "sun", "hand"] as const;
const COLOURS = ["skyTop", "skyLow", "sunColor", "deep", "body", "light", "foam", "accent", "glow", "lightColor"] as const;

export type Live = Record<(typeof NUMERIC)[number], number> &
  Record<(typeof VECTORS)[number], number[]> &
  Record<(typeof COLOURS)[number], number[]>;

/** The picture `t` of the way from shot a to shot b. */
export function blend(a: Shot, b: Shot, t: number): Live {
  const out = {} as Live;
  const mix = (x: number, y: number) => x + (y - x) * t;
  for (const k of NUMERIC) out[k] = mix(a[k], b[k]);
  for (const k of VECTORS) out[k] = (a[k] as readonly number[]).map((v, i) => mix(v, b[k][i]));
  for (const k of COLOURS) {
    const cb = rgb(b[k]);
    out[k] = rgb(a[k]).map((v, i) => mix(v, cb[i]));
  }
  return out;
}

/** Eases the live picture towards the goal, in place: this runs every frame. */
export function chase(live: Live, goal: Live, k: number) {
  for (const key of NUMERIC) live[key] += (goal[key] - live[key]) * k;
  for (const key of [...VECTORS, ...COLOURS]) {
    const a = live[key];
    const b = goal[key];
    for (let i = 0; i < a.length; i++) a[i] += (b[i] - a[i]) * k;
  }
}
