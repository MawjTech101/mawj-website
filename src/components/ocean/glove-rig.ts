/**
 * The joints of the glove. Blender exports it open, with the finger that every key belongs to and the points that a finger
 * bends at (see build_glove in blender/build_shapes.py). Here each finger is bent by itself.
 */

type Point = readonly [number, number, number];

export interface FingerJoints {
  /** Knuckle, the two joints after it, and the tip. */
  joints: readonly Point[];
  axis: Point;
}

/** What the rig has to know about how a key is stored: four numbers for place and size, four for its rotation. */
export interface KeyLayout {
  /** Size and colour share one number: the colour counts in steps of this. */
  toneStep: number;
  /** The colour of the sensors, and the one that they light up in. */
  sensor: number;
  lit: number;
}

export const FINGERS = 5;
const JOINTS = 3;
const VALUES = 8;
/** How far the joints of a finger turn when it is fully bent, in degrees. The thumb is the first. */
const THUMB_TURNS = [24, 44, 62] as const;
const FINGER_TURNS = [84, 100, 58] as const;
/** The bend at the middle joint is what the page shows. */
const SHOWN_JOINT = 1;
/** Half the length over which a joint is bent, so that no key breaks off. */
const SOFT = [0.95, 0.7, 0.6] as const;
const MOST_STRETCH = 1.35;
const LEAST_SQUEEZE = 0.72;

const rad = (degrees: number): number => (degrees * Math.PI) / 180;
const dot = (a: Point, b: Point): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const sub = (a: Point, b: Point): Point => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a: Point, b: Point): Point => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a: Point): Point => {
  const length = Math.hypot(...a) || 1;
  return [a[0] / length, a[1] / length, a[2] / length];
};
const clamp01 = (t: number): number => Math.min(1, Math.max(0, t));

const turnsOf = (finger: number): readonly number[] => (finger === 0 ? THUMB_TURNS : FINGER_TURNS);

/** The angle that a sensor would read, in degrees. */
export function degreesOf(finger: number, bend: number): number {
  return Math.round(turnsOf(finger)[SHOWN_JOINT] * clamp01(bend));
}

/** A finger seen from the side: `u` runs along it, `v` is where it bends to, and `axis` is what it turns around. */
interface Side {
  origin: Point;
  u: Point;
  v: Point;
  axis: Point;
  /** The joints and the tip, flat. */
  flat: (readonly [number, number])[];
  /** How far from the knuckle they are, along the finger. */
  reach: number[];
}

function sideOf({ joints, axis }: FingerJoints): Side {
  const origin = joints[0];
  const a = unit(axis);
  const along = sub(joints[1], origin);
  const u = unit(sub(along, a.map((c) => c * dot(along, a)) as unknown as Point));
  const v = cross(a, u);
  const flat = joints.map((joint) => [dot(sub(joint, origin), u), dot(sub(joint, origin), v)] as const);
  const reach = flat.reduce<number[]>((sum, [x, y], i) => [...sum, i === 0 ? 0 : sum[i - 1] + Math.hypot(x - flat[i - 1][0], y - flat[i - 1][1])], []);
  return { origin, u, v, axis: a, flat, reach };
}

/** Where a point is along the finger, and how far it is off the middle, towards the palm. */
function along({ flat, reach }: Side, x: number, y: number): { s: number; off: number } {
  let best = { s: 0, off: 0, far: Infinity };
  for (let i = 0; i < flat.length - 1; i++) {
    const [ax, ay] = flat[i];
    const length = reach[i + 1] - reach[i];
    const dx = (flat[i + 1][0] - ax) / length;
    const dy = (flat[i + 1][1] - ay) / length;
    const t = (x - ax) * dx + (y - ay) * dy;
    const held = Math.min(i === flat.length - 2 ? Infinity : length, Math.max(i === 0 ? -Infinity : 0, t));
    const far = Math.hypot(x - ax - dx * held, y - ay - dy * held);
    if (far < best.far) best = { s: reach[i] + held, off: (y - ay) * dx - (x - ax) * dy, far };
  }
  return best;
}

/** Bends a flat point, the last joint first: each one carries everything that comes after it. */
function bendFlat(side: Side, turns: readonly number[], share: (joint: number) => number, x: number, y: number): [number, number, number] {
  let angle = 0;
  for (let j = JOINTS - 1; j >= 0; j--) {
    const turn = turns[j] * share(j);
    if (turn === 0) continue;
    const [jx, jy] = side.flat[j];
    const cos = Math.cos(turn);
    const sin = Math.sin(turn);
    const px = x - jx;
    const py = y - jy;
    x = jx + px * cos - py * sin;
    y = jy + px * sin + py * cos;
    angle += turn;
  }
  return [x, y, angle];
}

interface FingerKey {
  index: number;
  finger: number;
  x: number;
  y: number;
  /** How far it is off to the side. Bending does not change that. */
  z: number;
  share: number[];
  /** How sharply the finger is curved here, for each joint. */
  curve: number[];
  off: number;
  size: number;
  tone: number;
  /** Where a sensor key is on its row, 0 to 1. */
  level: number;
}

export class GloveRig {
  private readonly sides: Side[];
  private readonly keys: FingerKey[] = [];
  private readonly rest: Float32Array;
  private readonly layout: KeyLayout;

  /** `limbs` has the finger of every key, counted from 1. 0 is the hand itself. */
  constructor(rest: Float32Array, limbs: ArrayLike<number>, fingers: readonly FingerJoints[], layout: KeyLayout) {
    this.rest = rest.slice();
    this.layout = layout;
    this.sides = fingers.map(sideOf);
    for (let i = 0; i < limbs.length; i++) if (limbs[i] > 0) this.keys.push(this.measure(i, limbs[i] - 1));
  }

  private measure(index: number, finger: number): FingerKey {
    const { rest, layout } = this;
    const side = this.sides[finger];
    const o = index * VALUES;
    const at = sub([rest[o], rest[o + 1], rest[o + 2]], side.origin);
    const [x, y, z] = [dot(at, side.u), dot(at, side.v), dot(at, side.axis)];
    const { s, off } = along(side, x, y);
    const tone = Math.floor(rest[o + 3] / layout.toneStep + 0.001);
    const steps = SOFT.map((soft, j) => clamp01((s - side.reach[j] + soft) / (2 * soft)));
    return {
      index,
      finger,
      x,
      y,
      z,
      share: steps.map((t) => t * t * (3 - 2 * t)),
      curve: steps.map((t, j) => (6 * t * (1 - t)) / (2 * SOFT[j])),
      off,
      size: rest[o + 3] - tone * layout.toneStep,
      tone,
      level: clamp01(s / side.reach[JOINTS]),
    };
  }

  /** Writes every finger bent by its share, 0 is straight and 1 is closed. `out` has the layout of the open glove. */
  pose(bends: readonly number[], out: Float32Array): void {
    const turns = this.sides.map((_, f) => turnsOf(f).map((turn) => rad(turn) * bends[f]));
    for (const key of this.keys) this.place(key, turns[key.finger], bends[key.finger], out);
  }

  private place(key: FingerKey, turns: readonly number[], bend: number, out: Float32Array): void {
    const side = this.sides[key.finger];
    const [x, y, angle] = bendFlat(side, turns, (j) => key.share[j], key.x, key.y);
    const o = key.index * VALUES;
    for (let c = 0; c < 3; c++) out[o + c] = side.origin[c] + side.u[c] * x + side.v[c] * y + side.axis[c] * key.z;

    // Over the back of a bent joint the keys have to cover more, and on the inside there is less room for them.
    const curve = turns.reduce((sum, turn, j) => sum + turn * key.curve[j], 0);
    const room = Math.sqrt(Math.max(0.1, 1 - key.off * curve));
    const { toneStep, sensor, lit } = this.layout;
    const isLit = key.tone === sensor && bend > 0.04 && key.level <= bend;
    out[o + 3] = key.size * Math.min(MOST_STRETCH, Math.max(LEAST_SQUEEZE, room)) + (isLit ? lit : key.tone) * toneStep;

    const sin = Math.sin(angle / 2);
    const [ax, ay, az, aw] = [side.axis[0] * sin, side.axis[1] * sin, side.axis[2] * sin, Math.cos(angle / 2)];
    const [bx, by, bz, bw] = [this.rest[o + 4], this.rest[o + 5], this.rest[o + 6], this.rest[o + 7]];
    out[o + 4] = aw * bx + ax * bw + ay * bz - az * by;
    out[o + 5] = aw * by - ax * bz + ay * bw + az * bx;
    out[o + 6] = aw * bz + ax * by - ay * bx + az * bw;
    out[o + 7] = aw * bw - ax * bx - ay * by - az * bz;
  }

  /** The joints and the tip of a finger that is bent, to find it under a pointer. */
  jointsOf(finger: number, bend: number): Point[] {
    const side = this.sides[finger];
    const turns = turnsOf(finger).map((turn) => rad(turn) * bend);
    return side.flat.map(([jx, jy], i) => {
      const [x, y] = bendFlat(side, turns, (j) => (j < i ? 1 : 0), jx, jy);
      return [0, 1, 2].map((c) => side.origin[c] + side.u[c] * x + side.v[c] * y) as unknown as Point;
    });
  }
}
