import * as THREE from "three";
import { playKey } from "@/lib/sound";
import { degreesOf, FINGERS, type FingerJoints, GloveRig } from "./glove-rig";
import type { ShapeData } from "./sea";
import { TONE_STEP } from "./shaders";

/**
 * What a visitor can do with the glove: push a finger with the pointer, hold the hand to close it, stroke it on a phone,
 * type, or use the five keys on the page. They stand in the HTML as [data-finger="0"], the thumb first, and show in
 * [data-degrees] how far their finger is bent.
 */

/** Which finger types a key, on both hands. */
const TYPED_BY = [
  "Space",
  "KeyR KeyT KeyF KeyG KeyV KeyB KeyY KeyU KeyH KeyJ KeyN KeyM Digit4 Digit5 Digit6 Digit7",
  "KeyE KeyD KeyC KeyI KeyK Comma Digit3 Digit8",
  "KeyW KeyS KeyX KeyO KeyL Period Digit2 Digit9",
  "KeyQ KeyA KeyZ KeyP Semicolon Slash Quote Digit1 Digit0",
].map((codes) => codes.split(" "));
const TYPED_MS = 190;

/** The colours of the sensors, as places in the palette: red, and what they light up in. */
const LAYOUT = { toneStep: TONE_STEP, sensor: 3, lit: 1 };

const STIFFNESS = 210;
const DAMPING = 17;
/** How far a finger goes when it is only pointed at, and how much of that the ones next to it do. */
const NUDGE = 0.72;
const NEIGHBOUR = 0.2;
/** Pointing at a finger that is bent further than this opens it. */
const CLOSED = 0.6;
/** Half the width of a finger and of the palm, in key pitches. */
const FINGER_REACH = 1.15;
const PALM_REACH = 3.7;
/** From where to where the hand goes, below the knuckle of the middle finger: the palm and the wrist with the box. */
const PALM_FROM = 2.4;
const PALM_TO = 9.6;
/** The thumb starts deep in the hand. Only from here on it counts as a finger. */
const THUMB_FROM = 0.5;
/** Until somebody has touched it, the fingers drum from time to time. */
const DRUM_EVERY = 5;
const DRUM_DEPTH = 0.34;

export interface GloveMoment {
  /** How far the fingers are bent without the visitor, the thumb first. */
  hand: readonly number[];
  /** How much of the glove is there, 0 to 1. */
  presence: number;
  matrix: THREE.Matrix4;
  camera: THREE.PerspectiveCamera;
  time: number;
  dt: number;
  isStill: boolean;
}

interface Touch {
  finger: number;
  /** 0 to 1, less at the edge of the finger. */
  strength: number;
  isOnHand: boolean;
}

const NOWHERE: Touch = { finger: -1, strength: 0, isOnHand: false };
const clamp01 = (t: number): number => Math.min(1, Math.max(0, t));
const smooth = (t: number): number => t * t * (3 - 2 * t);

/** From a point to the line between two others. */
const distanceTo = (p: THREE.Vector3, a: THREE.Vector3, b: THREE.Vector3): number =>
  new THREE.Line3(a, b).closestPointToPoint(p, true, new THREE.Vector3()).distanceTo(p);

export class Glove {
  private readonly rig: GloveRig;
  private readonly texture: THREE.DataTexture;
  private readonly bends = new Array<number>(FINGERS).fill(0);
  private readonly speeds = new Array<number>(FINGERS).fill(0);
  private readonly typedUntil = new Array<number>(FINGERS).fill(0);
  private readonly shown = new Array<number>(FINGERS).fill(-1);
  private controls: HTMLElement[] = [];
  private pointer: { x: number; y: number } | null = null;
  private isDown = false;
  /** The finger that was last heard, so that stroking over them clicks once for each. -2 waits for the next look. */
  private pressed = -1;
  private isThere = false;
  private wasTouched = false;
  private touch = NOWHERE;
  /** The finger whose key on the page is pointed at. */
  private chosen = -1;

  constructor(
    data: ShapeData,
    fingers: readonly FingerJoints[],
    signal: AbortSignal,
    private readonly onPress: () => void,
  ) {
    this.texture = data.open;
    this.rig = new GloveRig(data.open.image.data as Float32Array, data.limbs, fingers, LAYOUT);
    this.collect();
    this.listen(signal);
  }

  /** Finds the keys of the fingers. Call it after every navigation. */
  collect(): void {
    this.controls = Array.from(document.querySelectorAll<HTMLElement>("main [data-finger]"));
    this.shown.fill(-1);
  }

  private listen(signal: AbortSignal): void {
    const passive = { signal, passive: true };
    window.addEventListener("pointermove", (e) => this.follow(e), passive);
    window.addEventListener("pointerdown", (e) => this.press(e), passive);
    for (const type of ["pointerup", "pointercancel"] as const) window.addEventListener(type, (e) => this.release(e), passive);
    document.documentElement.addEventListener("pointerleave", () => (this.pointer = null), passive);
    window.addEventListener("blur", () => (this.isDown = false), passive);
    // A tap gives a key the focus as well, but only somebody at the keyboard stays on it.
    document.addEventListener("focusin", (e) => (this.chosen = e.target instanceof Element && e.target.matches(":focus-visible") ? this.controlOf(e.target) : -1), passive);
    document.addEventListener("focusout", () => (this.chosen = -1), passive);
    document.addEventListener("keydown", (e) => this.type(e), passive);
  }

  private controlOf(target: EventTarget | null): number {
    return target instanceof Element ? Number(target.closest<HTMLElement>("[data-finger]")?.dataset.finger ?? -1) : -1;
  }

  /** A finger on a screen only counts while it is down. */
  private follow(e: PointerEvent): void {
    if (e.pointerType === "touch" && !this.isDown) return;
    const target = e.target instanceof Element ? e.target : null;
    const isFree = this.isDown || (!!target?.closest("[data-shot]") && !target.closest("a, button, input, label, dialog"));
    this.pointer = isFree ? { x: e.clientX, y: e.clientY } : null;
    if (!this.isDown) this.chosen = this.controlOf(target);
  }

  private press(e: PointerEvent): void {
    if (!this.isThere || e.button !== 0) return;
    this.chosen = this.controlOf(e.target);
    const isOnPage = this.chosen < 0 && e.target instanceof Element && !!e.target.closest("a, button, input, label, dialog");
    if (isOnPage) return;
    this.isDown = true;
    if (this.chosen < 0) this.pointer = { x: e.clientX, y: e.clientY };
    this.pressed = -2;
  }

  private release(e: PointerEvent): void {
    this.isDown = false;
    this.pressed = -1;
    if (e.pointerType !== "touch") return;
    this.pointer = null;
    this.chosen = -1;
  }

  private type(e: KeyboardEvent): void {
    if (!this.isThere || e.metaKey || e.ctrlKey || e.altKey) return;
    const control = this.controlOf(e.target);
    const finger = control >= 0 && (e.key === "Enter" || e.key === " ") ? control : TYPED_BY.findIndex((codes) => codes.includes(e.code));
    if (finger < 0) return;
    this.typedUntil[finger] = performance.now() + TYPED_MS;
    this.wasTouched = true;
  }

  /** Bends the fingers towards what the page and the visitor want. Runs every frame while the glove is in the picture. */
  update(moment: GloveMoment): void {
    this.isThere = moment.presence > 0.7;
    this.touch = this.isThere ? this.find(moment) : NOWHERE;
    if (this.isThere) this.listenToPress();
    const now = performance.now();
    let isMoving = false;
    for (let f = 0; f < FINGERS; f++) {
      const goal = this.goalOf(f, moment, now);
      const before = this.bends[f];
      this.spring(f, goal, moment.isStill ? 0 : moment.dt);
      isMoving ||= Math.abs(this.bends[f] - before) > 1e-5;
    }
    if (isMoving) {
      this.rig.pose(this.bends, this.texture.image.data as Float32Array);
      this.texture.needsUpdate = true;
    }
    this.show();
    this.mark(this.isThere && this.touch.isOnHand);
  }

  /** Forgets the pointer when the glove has left the picture. */
  leave(): void {
    if (!this.isThere) return;
    this.isThere = this.isDown = false;
    this.touch = NOWHERE;
    this.mark(false);
  }

  private spring(f: number, goal: number, dt: number): void {
    if (dt === 0) {
      this.bends[f] = goal;
      this.speeds[f] = 0;
      return;
    }
    this.speeds[f] += ((goal - this.bends[f]) * STIFFNESS - this.speeds[f] * DAMPING) * dt;
    this.bends[f] += this.speeds[f] * dt;
  }

  private goalOf(f: number, { hand, time, isStill }: GloveMoment, now: number): number {
    const rest = hand[f] + (isStill ? 0 : this.idle(f, time) * (1 - hand[f]));
    const push = this.pushOn(f, now);
    return hand[f] > CLOSED ? rest * (1 - push) : rest + (1 - rest) * push;
  }

  /** Breathing, and a drum roll that shows that the fingers can move. */
  private idle(f: number, time: number): number {
    const breath = 0.045 + 0.03 * Math.sin(time * 1.2 + f * 0.8);
    if (this.wasTouched) return breath;
    const beat = ((time % DRUM_EVERY) - 0.4 - (FINGERS - f) * 0.1) / 0.13;
    return breath + DRUM_DEPTH * Math.exp(-beat * beat);
  }

  private pushOn(f: number, now: number): number {
    if (now < this.typedUntil[f]) return 1;
    const { finger, strength, isOnHand } = this.touch;
    const isHeld = this.isDown && this.chosen < 0 && isOnHand && finger < 0;
    if (isHeld) return 1;
    const [who, how] = this.chosen >= 0 ? [this.chosen, 1] : [finger, strength];
    if (who < 0) return 0;
    const depth = how * (this.isDown ? 1 : NUDGE);
    if (f === who) return depth;
    // The thumb goes its own way, the others pull each other along.
    return f > 0 && who > 0 && Math.abs(f - who) === 1 ? depth * NEIGHBOUR : 0;
  }

  /** What the pointer is on. It looks at where the fingers would be without it, or they would flee from it and come back. */
  private find({ hand, matrix, camera }: GloveMoment): Touch {
    if (!this.pointer || this.chosen >= 0) return NOWHERE;
    const at = new THREE.Vector3(this.pointer.x, this.pointer.y, 0);
    const toScreen = (p: readonly number[]): THREE.Vector3 => {
      const v = new THREE.Vector3(p[0], p[1], p[2]).applyMatrix4(matrix).project(camera);
      return v.set(((v.x + 1) / 2) * window.innerWidth, ((1 - v.y) / 2) * window.innerHeight, 0);
    };
    let best = { finger: -1, off: Infinity };
    let unit = 1;
    for (let f = 0; f < FINGERS; f++) {
      const joints = this.rig.jointsOf(f, hand[f]);
      const flat = joints.map(toScreen);
      if (f === 0) flat[0].lerp(flat[1], THUMB_FROM);
      if (f === 2) unit = this.unitAt(joints[0], toScreen);
      for (let i = 0; i < flat.length - 1; i++) {
        const off = distanceTo(at, flat[i], flat[i + 1]);
        if (off < best.off) best = { finger: f, off };
      }
    }
    const [kx, ky, kz] = this.rig.jointsOf(2, 0)[0];
    const isOnPalm = distanceTo(at, toScreen([kx, ky - PALM_FROM, kz]), toScreen([kx, ky - PALM_TO, kz])) < PALM_REACH * unit;
    const strength = smooth(clamp01(1.6 - best.off / (FINGER_REACH * unit)));
    if (strength < 0.05) return isOnPalm ? { ...NOWHERE, isOnHand: true } : NOWHERE;
    return { finger: best.finger, strength, isOnHand: true };
  }

  /** How many pixels a key pitch has at the knuckles. */
  private unitAt([x, y, z]: readonly number[], toScreen: (p: readonly number[]) => THREE.Vector3): number {
    return Math.max(1, toScreen([x, y - 1, z]).distanceTo(toScreen([x, y, z])));
  }

  private listenToPress(): void {
    const at = this.chosen >= 0 ? this.chosen : this.touch.finger;
    if (this.chosen >= 0 || this.touch.isOnHand) this.wasTouched = true;
    if (!this.isDown || at === this.pressed || (this.chosen < 0 && !this.touch.isOnHand)) return;
    const isFirst = this.pressed === -2;
    this.pressed = at;
    playKey();
    if (isFirst) this.onPress();
  }

  private show(): void {
    for (const control of this.controls) {
      const f = Number(control.dataset.finger);
      const degrees = degreesOf(f, this.bends[f]);
      if (degrees === this.shown[f]) continue;
      this.shown[f] = degrees;
      control.style.setProperty("--bend", clamp01(this.bends[f]).toFixed(3));
      const text = control.querySelector("[data-degrees]");
      if (text) text.textContent = `${degrees}°`;
    }
  }

  /** Gives the pointer the shape of a hand over the glove, see sea.css. */
  private mark(isOver: boolean): void {
    const state = !isOver ? null : this.isDown ? "held" : "over";
    const root = document.documentElement;
    if ((root.dataset.glove ?? null) === state) return;
    if (state) root.dataset.glove = state;
    else delete root.dataset.glove;
  }
}
