import assert from "node:assert/strict";
import { test } from "node:test";
import { degreesOf, type FingerJoints, GloveRig } from "../src/components/ocean/glove-rig.ts";

const LAYOUT = { toneStep: 4, sensor: 3, lit: 1 };
/** A finger that stands up and bends to the back, away from the viewer, three times in the same place. */
const FINGER: FingerJoints = { joints: [[0, 10, 0], [0, 13, 0], [0, 15, 0], [0, 17, 0]], axis: [-1, 0, 0] };
const RIG = [FINGER, FINGER, FINGER, FINGER, FINGER];

const key = (x: number, y: number, z: number, tone = 0): number[] => [x, y, z, 0.4 + tone * LAYOUT.toneStep, 0, 0, 0, 1];
const glove = (keys: number[][], limbs: number[]): [GloveRig, Float32Array] => {
  const rest = new Float32Array(keys.flat());
  return [new GloveRig(rest, limbs, RIG, LAYOUT), rest.slice()];
};
const isNear = (a: number, b: number, by = 0.001): void => assert.ok(Math.abs(a - b) < by, `${a} is not ${b}`);

test("a straight finger stays as Blender made it", () => {
  const [rig, out] = glove([key(0.3, 16, 0.5), key(0, 12, -0.6)], [2, 2]);
  const before = out.slice();
  rig.pose([0, 0, 0, 0, 0], out);
  out.forEach((value, i) => isNear(value, before[i]));
});

test("a bent finger goes to the palm, and only that finger", () => {
  const [rig, out] = glove([key(0, 17, 0), key(0, 17, 0), key(0, 5, 0)], [2, 3, 0]);
  rig.pose([0, 1, 0, 0, 0], out);
  assert.ok(out[1] < 13, "the tip comes down");
  assert.ok(out[2] < -0.5, "the tip goes to the back");
  isNear(out[8 + 1], 17);
  isNear(out[16 + 1], 5);
});

test("a finger keeps its length", () => {
  const [rig] = glove([], []);
  const length = (bend: number): number => {
    const joints = rig.jointsOf(1, bend);
    return joints.slice(1).reduce((sum, p, i) => sum + Math.hypot(...p.map((c, axis) => c - joints[i][axis])), 0);
  };
  isNear(length(0), 7);
  isNear(length(0.5), 7);
  isNear(length(1), 7);
});

test("rotations stay rotations", () => {
  const [rig, out] = glove([key(0.2, 14, 0.4)], [2]);
  rig.pose([0, 0.7, 0, 0, 0], out);
  isNear(Math.hypot(out[4], out[5], out[6], out[7]), 1);
});

test("the sensors light up from the knuckle to the tip", () => {
  const toneOf = (value: number): number => Math.floor(value / LAYOUT.toneStep + 0.001);
  const [rig, out] = glove([key(0, 11, 0.8, 3), key(0, 16.5, 0.8, 3), key(0, 11, 0.8, 0)], [2, 2, 2]);
  rig.pose([0, 0.5, 0, 0, 0], out);
  assert.deepEqual([toneOf(out[3]), toneOf(out[8 + 3]), toneOf(out[16 + 3])], [1, 3, 0]);
});

test("the page shows whole degrees between straight and closed", () => {
  assert.equal(degreesOf(1, 0), 0);
  assert.equal(degreesOf(1, 0.5), 50);
  assert.equal(degreesOf(1, 1.3), 100);
  assert.equal(degreesOf(0, 1), 44);
});
