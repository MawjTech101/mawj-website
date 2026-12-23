import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { HDRLoader } from "three/examples/jsm/loaders/HDRLoader.js";
import { Board } from "./board";
import { GiantEnter, SurfingLetters } from "./floaters";
import { rgb, TONES, type Tones } from "./colour";
import { Glove } from "./glove";
import { blend, chase, type Live } from "./live";
import { Page, type Moment } from "./page";
import { createSea, LEGENDS_PER_ROW, loadShapes, type ShapeData } from "./sea";
import { MAX_POPS, MAX_RIPPLES, SKY_GLSL } from "./shaders";
import { SHAPES, type ShapeName } from "./shapes";
import { ARABIC, PORTRAIT, SHOTS, type Shot, type Vec3 } from "./shots";
import type { Uniforms } from "./sky-material";
import { buildProfile, FRONT_Z, PROFILE_H, PROFILE_W, ROWS, seatAt, type SeaState } from "./wave";
import { playKey } from "@/lib/sound";

const ASSETS = "/ocean";
const SPARE_KEYS_NEEDED = 3100;
const PING_SECONDS = 2.6;
/** A step long enough for any easing to finish, for readers who prefer no motion. */
const SETTLED = 60;
/** Long enough to see and hear the key go down before the page changes. */
const PRESS_MS = 380;
/** Windows narrower than this have the text above the sea. The same limit is in the styles (max-aspect-ratio: 17/20). */
const UPRIGHT = 0.85;
/** The shots are framed for this shape of window. */
const FRAMED_FOR = 1.6;
/** The rings on the water around the glove while it vibrates. */
const HUM_SECONDS = 0.7;
/** The letters of the two lit keys, as places in the legends: M for Mohammad, S for Sham. */
const CREW = [3 * LEGENDS_PER_ROW + 7, 2 * LEGENDS_PER_ROW + 1] as const;

/** 130 x 100 is 13,000 keys. */
const FULL = { cols: 130, flyerRows: 30, dpr: 1.75, shadows: true, near: true };
const LIGHT = { cols: 64, flyerRows: Math.ceil(SPARE_KEYS_NEEDED / 64), dpr: 1.4, shadows: false, near: false };

/** On a narrower window the keyboard would lose its right end, so the camera sees more. */
function widen(fov: number, aspect: number, share: number): number {
  if (aspect < UPRIGHT || aspect >= FRAMED_FOR) return fov;
  const wide = (Math.atan((Math.tan((fov * Math.PI) / 360) * FRAMED_FOR) / aspect) * 360) / Math.PI;
  return fov + (wide - fov) * share;
}

type Tier = typeof FULL;
type Form = ShapeName | "none";

interface Plan {
  goal: Live;
  a: Form;
  b: Form;
  t: number;
  tones: Array<[ShapeName, Tones]>;
}

const smooth = (t: number) => t * t * (3 - 2 * t);
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));

export function canRunOcean(): boolean {
  try {
    const gl = document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: true });
    if (!gl) return false;
    const ok = gl.getParameter(gl.MAX_VERTEX_TEXTURE_IMAGE_UNITS) >= 8;
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return ok;
  } catch {
    return false;
  }
}

function pickTier(): Tier {
  const small = Math.min(window.innerWidth, window.innerHeight) < 700 || window.matchMedia("(pointer: coarse)").matches;
  const weak = (navigator.hardwareConcurrency ?? 8) <= 4;
  return small || weak ? LIGHT : FULL;
}

export class OceanEngine {
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(40, 1, 0.3, 500);
  private readonly light = new THREE.DirectionalLight("#fff", 2);
  private readonly tier = pickTier();
  private readonly profile = buildProfile();
  private readonly still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  private readonly u: Uniforms;
  private readonly abort = new AbortController();

  private shapes = new Map<ShapeName, ShapeData>();
  private board?: Board;
  private letters?: SurfingLetters;
  private enter?: GiantEnter;
  private glove?: Glove;
  private glyphs?: THREE.InstancedBufferAttribute;
  /** The two lit keys and the letters that they carried before. */
  private crew: { ids: [number, number]; kept: [number, number] } | null = null;

  private live?: Live;
  private readonly page: Page;
  private word: string | null = null;
  private readonly tones = new Map<ShapeName, number[]>();
  private from: Form = "none";
  private to: Form = "none";
  private mix = 1;
  private mirror = 1;

  private time = 0;
  private flow = 0;
  private intro = 0;
  private last = 0;
  private frame = 0;
  private ripple = 0;
  private pop = 0;
  private slow = 0;
  private pinged = 0;
  private hummed = 0;
  private dpr: number;
  private wasVisible = true;
  private readonly pointer = new THREE.Vector2(0, 0);
  private readonly eased = new THREE.Vector2(0, 0);
  private pointerOn = false;
  /** It may also be on the footer, which can lie on the big key. */
  private pointerOnSea = false;
  private pointerMoved = false;
  private readonly hit = { u: 0, v: 0, ok: false };
  private readonly ray = new THREE.Raycaster();
  private overEnter = false;
  private leaving = false;
  private disposed = false;
  private studio?: THREE.DataTexture;

  /** `onContext` hears when the graphics card drops the picture (false) and when it can be drawn again (true). */
  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly font: string,
    private readonly onContext: (isThere: boolean) => void,
  ) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
    this.renderer.toneMapping = THREE.NeutralToneMapping;
    this.renderer.shadowMap.enabled = this.tier.shadows;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.dpr = Math.min(window.devicePixelRatio, this.tier.dpr);
    this.u = this.makeUniforms();
    this.page = new Page(this.abort.signal);

    this.light.castShadow = this.tier.shadows;
    this.light.shadow.mapSize.set(2048, 2048);
    this.light.shadow.bias = -0.0008;
    this.light.shadow.normalBias = 0.06;
    this.scene.add(this.light, this.light.target, this.makeSky());
  }

  // ------------------------------------------------------------------ set-up

  private makeUniforms(): Uniforms {
    const v = <T>(value: T) => ({ value });
    const profile = new THREE.DataTexture(this.profile, PROFILE_W, PROFILE_H, THREE.RGBAFormat, THREE.FloatType);
    profile.needsUpdate = true;
    const blank = new THREE.DataTexture(new Float32Array(4), 1, 1, THREE.RGBAFormat, THREE.FloatType);
    blank.needsUpdate = true;
    const colours = () => Array.from({ length: TONES }, () => new THREE.Color());
    return {
      uTime: v(0), uCols: v(this.tier.cols), uFlyerRows: v(this.tier.flyerRows), uCalm: v(this.still ? 1 : 0), uMirror: v(1),
      uCurl: v(0), uPeel: v(0), uPeelWidth: v(10), uAmp: v(1), uFlow: v(0), uProfile: v(profile),
      uRipples: v(Array.from({ length: MAX_RIPPLES }, () => new THREE.Vector4(0, 0, -99, 0))),
      uPops: v(Array.from({ length: MAX_POPS }, () => new THREE.Vector2(-1, -99))),
      uPointer: v(new THREE.Vector4(0, 0, 0, 0)), uHot: v(new THREE.Vector2(-1, -1)), uHotLift: v(0.6),
      uFromA: v(blank), uFromB: v(blank), uToA: v(blank), uToB: v(blank),
      uFromN: v(0), uToN: v(0), uFromBend: v(0), uToBend: v(0), uMix: v(1),
      uFromM: v(new THREE.Matrix4()), uToM: v(new THREE.Matrix4()),
      uFromPal: v(colours()), uToPal: v(colours()),
      uDeep: v(new THREE.Color()), uBody: v(new THREE.Color()), uLight: v(new THREE.Color()),
      uFoam: v(new THREE.Color()), uAccent: v(new THREE.Color()), uGlow: v(new THREE.Color()),
      uNight: v(0), uLegends: v(null), uFog: v(0.01), uFogRange: v(new THREE.Vector2(20, 0)),
      uSkyTop: v(new THREE.Vector3()), uSkyLow: v(new THREE.Vector3()), uSunColor: v(new THREE.Vector3()),
      uSun: v(new THREE.Vector4()), uResolution: v(new THREE.Vector2(1, 1)),
    };
  }

  private makeSky(): THREE.Mesh {
    const material = new THREE.ShaderMaterial({
      uniforms: this.u,
      depthTest: false,
      depthWrite: false,
      vertexShader: "void main() { gl_Position = vec4(position.xy, 1.0, 1.0); }",
      fragmentShader: `${SKY_GLSL}\nvoid main() { gl_FragColor = vec4(skyAt(gl_FragCoord.xy), 1.0); }`,
    });
    const sky = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
    sky.frustumCulled = false;
    sky.renderOrder = -1;
    return sky;
  }

  async start() {
    const [gltf, hdr, legends, meta] = await Promise.all([
      new GLTFLoader().loadAsync(`${ASSETS}/keys.glb`),
      new HDRLoader().loadAsync(`${ASSETS}/studio.hdr`),
      new THREE.TextureLoader().loadAsync(`${ASSETS}/legends.png`),
      fetch(`${ASSETS}/shapes.json`, { signal: this.abort.signal }).then((r) => r.json()),
    ]);
    if (this.disposed) return;

    legends.anisotropy = 8;
    this.u.uLegends.value = legends;
    hdr.mapping = THREE.EquirectangularReflectionMapping;
    this.studio = hdr;
    this.reflectStudio();

    const parts: Record<string, THREE.BufferGeometry> = {};
    gltf.scene.traverse((o) => {
      if (o instanceof THREE.Mesh) parts[o.name] = o.geometry;
    });
    const sea = createSea(parts[this.tier.near ? "key_near" : "key_far"], this.tier.cols, this.tier.shadows, this.u);
    this.glyphs = sea.keys.geometry.getAttribute("aGlyph") as THREE.InstancedBufferAttribute;
    this.scene.add(sea.keys, sea.plate);
    this.board = new Board(parts, this.u, this.font, this.tier.shadows);
    this.letters = new SurfingLetters(parts.key_hero, this.u, this.font, this.tier.shadows);
    this.enter = new GiantEnter(parts.enter, this.u, this.font, this.tier.shadows);
    this.scene.add(this.board.group, this.letters.group, this.enter.mesh);

    this.setLocale(this.mirror < 0);
    this.listen();
    this.collect();
    this.resize();
    const onShape = (name: ShapeName, data: ShapeData) => {
      this.shapes.set(name, data);
      if (name === "glove") this.glove = new Glove(data, meta.rig, this.abort.signal, () => this.ringGlove(1.4));
    };
    loadShapes(ASSETS, meta, this.abort.signal, onShape).catch((error) => {
      // The sea still works without them, so carry on and leave a trace.
      if (!this.disposed) console.error("[ocean]", error);
    });
    this.last = performance.now();
    this.frame = requestAnimationFrame(this.tick);
  }

  /** What the keys reflect. It is drawn on the graphics card, so it has to be drawn again after the card was reset. */
  private reflectStudio() {
    if (!this.studio) return;
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromEquirectangular(this.studio).texture;
    pmrem.dispose();
  }

  // ------------------------------------------------------------------- input

  private listen() {
    const { signal } = this.abort;
    window.addEventListener("resize", this.resize, { signal });
    window.addEventListener(
      "pointermove",
      (e) => {
        this.pointerOn = e.pointerType === "mouse";
        this.pointerOnSea = this.isOnSea(e);
        this.pointerMoved = true;
      },
      { signal, passive: true },
    );
    window.addEventListener(
      "pointerdown",
      (e) => {
        if (this.isOnSea(e)) this.splash();
      },
      { signal, passive: true },
    );
    // A swipe or a drag over the big key is not a press, so its link waits for the click.
    window.addEventListener(
      "click",
      (e) => {
        if (!this.isOnSea(e) || !this.isOverEnter() || !document.getSelection()?.isCollapsed) return;
        const link = this.page.linkOf("Enter");
        if (link) this.follow(link, "Enter");
      },
      { signal },
    );
    this.canvas.addEventListener("webglcontextlost", () => this.onContext(false), { signal });
    this.canvas.addEventListener(
      "webglcontextrestored",
      () => {
        this.reflectStudio();
        this.onContext(true);
      },
      { signal },
    );
    window.addEventListener("keydown", (e) => this.onKey(e), { signal });
    window.addEventListener("keyup", (e) => this.board?.setDown(e.key, false), { signal });
    window.addEventListener("blur", () => this.board?.hold(null), { signal });
    document.addEventListener("click", (e) => e.isTrusted && (e.target as Element).closest?.('[data-key="Enter"]') && this.pressEnter(), { signal });
  }

  /** Notes where the pointer is, and says whether that is on the water and not on something of the page. */
  private isOnSea(e: MouseEvent): boolean {
    const target = e.target as Element | null;
    this.pointer.set((e.clientX / window.innerWidth) * 2 - 1, 1 - (e.clientY / window.innerHeight) * 2);
    return !!target?.closest?.("[data-shot]") && !target.closest("a, button, input, label, dialog");
  }

  /** Presses a key in the sea and then opens the link that it stands for. */
  private follow(link: HTMLElement, key: string) {
    if (this.leaving) return;
    this.leaving = true;
    if (key === "Enter") this.pressEnter();
    else playKey();
    window.setTimeout(() => {
      this.leaving = false;
      link.click();
    }, PRESS_MS);
  }

  private onKey(e: KeyboardEvent) {
    if (e.metaKey || e.ctrlKey || e.altKey || !this.wasVisible) return;
    const now = performance.now();
    // Enter and Escape are left alone when they already mean something, as on a link with the focus.
    const link = !e.repeat && document.activeElement === document.body ? this.page.linkOf(e.key) : null;
    if (link) this.follow(link, e.key);
    this.board?.setDown(e.key, true);
    window.setTimeout(() => this.board?.setDown(e.key, false), 900);
    const field = e.target instanceof HTMLElement && e.target.closest("input, textarea, select, [contenteditable]");
    if (e.key === "Backspace" && !field) this.letters?.erase(now);
    if (e.repeat || e.key.length !== 1 || e.key === " ") return;
    if (!field) {
      if ((this.live?.letters ?? 0) > 0.5) this.letters?.push(e.key, now);
      playKey();
    }
    this.popKey(e.key.toUpperCase());
  }

  /** Finds a visible key with this letter, launches it, and rings the water. */
  private popKey(ch: string) {
    const lines = ["1234567890-=", "QWERTYUIOP[]", "ASDFGHJKL;'\\", "\u00a7ZXCVBNM,./"];
    const line = lines.findIndex((l) => l.includes(ch));
    const { cols } = this.tier;
    const sea = this.sea();
    const p = new THREE.Vector3();
    let best = -1;
    let bestScore = Infinity;
    const glyph = line < 0 ? -1 : line * LEGENDS_PER_ROW + lines[line].indexOf(ch);
    for (let i = 0; i < 70 * cols; i++) {
      if (glyph >= 0 ? this.glyphs?.array[i] !== glyph : i % 97 !== 0) continue;
      const v = (Math.floor(i / cols) + this.flow) % ROWS;
      const s = seatAt(this.profile, (i % cols) - (cols - 1) / 2, v, sea);
      p.set(s.x, s.y, s.z);
      const d = p.distanceTo(this.camera.position);
      p.project(this.camera);
      if (p.z > 1 || Math.abs(p.x) > 0.85 || p.y < -0.9 || p.y > 0.6 || d < 9) continue;
      const score = Math.abs(d - 24) + Math.random() * 14;
      if (score < bestScore) {
        bestScore = score;
        best = i;
      }
    }
    if (best < 0) return;
    (this.u.uPops.value as THREE.Vector2[])[this.pop++ % MAX_POPS].set(best, this.time);
    this.ring((best % cols) - (cols - 1) / 2, (Math.floor(best / cols) + this.flow) % ROWS, 0.85);
  }

  private ring(u: number, v: number, strength: number) {
    if (this.still) return;
    (this.u.uRipples.value as THREE.Vector4[])[this.ripple++ % MAX_RIPPLES].set(u, v, this.time, strength);
  }

  private splash() {
    if (this.isOverEnter()) return;
    this.findPointer();
    if (!this.hit.ok) return;
    this.ring(this.hit.u, this.hit.v, 1.25);
    playKey();
  }

  private isOverEnter(): boolean {
    if (!this.enter?.mesh.visible || (this.live?.enter ?? 0) < 0.8) return false;
    this.ray.setFromCamera(this.pointer, this.camera);
    return this.ray.intersectObject(this.enter.mesh).length > 0;
  }

  /** Gives the pointer the shape of a hand over the big key, see sea.css. */
  private markEnter(isOver: boolean) {
    if (isOver === this.overEnter) return;
    this.overEnter = isOver;
    document.documentElement.toggleAttribute("data-over-key", isOver);
  }

  private pressEnter() {
    this.enter?.press(performance.now());
    this.board?.tap("Enter", performance.now());
    playKey();
    for (const [i, du] of [0, -7, 7].entries()) window.setTimeout(() => this.ring(du, 26, 1.7), i * 60);
  }

  /** Which key is under the cursor? Coarse sweep of the surface, then refine. */
  private findPointer() {
    this.ray.setFromCamera(this.pointer, this.camera);
    const { origin: o, direction: d } = this.ray.ray;
    const sea = this.sea();
    const half = (this.tier.cols - 1) / 2;
    const seat = { x: 0, y: 0, z: 0, angle: 0 };
    let best = Infinity;
    const test = (u: number, v: number, reach: number) => {
      seatAt(this.profile, u, v, sea, seat);
      const x = seat.x - o.x;
      const y = seat.y - o.y;
      const z = seat.z - o.z;
      const t = x * d.x + y * d.y + z * d.z;
      if (t < 1) return;
      const off = Math.hypot(x - d.x * t, y - d.y * t, z - d.z * t);
      if (off > reach) return;
      const score = t + off * 6;
      if (score < best) {
        best = score;
        this.hit.u = u;
        this.hit.v = v;
      }
    };
    for (let u = -half; u <= half; u += 2.5) for (let v = 1; v < 78; v += 2) test(u, v, 2.2);
    this.hit.ok = best < Infinity;
    if (!this.hit.ok) return;
    const { u, v } = this.hit;
    best = Infinity;
    for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) test(u + i * 0.6, v + j * 0.6, 2.4);
  }

  private sea(): SeaState {
    const l = this.live!;
    return {
      time: this.time,
      curl: l.curl * smooth(this.intro),
      peel: l.peel,
      peelWidth: l.peelWidth,
      amp: l.amp * smooth(clamp01(this.intro * 1.5)),
      flow: this.flow,
      mirror: this.mirror,
    };
  }

  // -------------------------------------------------------------- choreography

  /** Reads which sections are on the page. Call it after every navigation. */
  collect() {
    this.page.collect();
    this.glove?.collect();
  }

  setLocale(arabic: boolean) {
    this.mirror = this.u.uMirror.value = arabic ? -1 : 1;
    this.letters?.setLocale(arabic);
  }

  private frameShot({ name, p, steps }: Moment): Shot {
    const base = SHOTS[name](p, steps);
    const portrait = this.camera.aspect < UPRIGHT;
    const change = portrait ? PORTRAIT[name] : this.mirror < 0 ? ARABIC[name] : undefined;
    const override = typeof change === "function" ? change(p) : change;
    const shot = { ...base, ...override };
    if (this.mirror > 0) return shot;
    const flip = ([x, y, z]: Vec3): Vec3 => [-x, y, z];
    return {
      ...shot,
      cam: flip(shot.cam),
      look: flip(shot.look),
      lightDir: flip(shot.lightDir),
      sun: [1 - shot.sun[0], shot.sun[1], shot.sun[2], shot.sun[3]],
      shift: -shot.shift,
      boardTurn: -shot.boardTurn,
    };
  }

  /** Works out which two shots we are between, straight from the scroll position. */
  private direct(): Plan | null {
    const reading = this.page.read();
    if (!reading) return null;
    if (reading.word !== this.word) {
      this.word = reading.word;
      this.board?.type(this.word, performance.now());
    }
    this.board?.hold(reading.hold);
    const a = this.frameShot(reading.current);
    const b = reading.next ? this.frameShot(reading.next) : a;
    const t = reading.next ? smooth(clamp01((reading.next.t - 0.08) / 0.84)) : 0;
    const tones = [a, b].flatMap(({ shape, tones }): Plan["tones"] => (shape && tones ? [[shape, tones]] : []));
    return { goal: blend(a, b, t), a: a.shape ?? "none", b: b.shape ?? "none", t, tones };
  }

  /** The colours of a shape glide as well, a mouse wheel would make them jump. */
  private tint(tones: Plan["tones"], dt: number) {
    const k = this.still ? 1 : 1 - Math.exp(-dt * 7);
    for (const [shape, colours] of tones) {
      const goal = colours.flatMap((colour) => [...rgb(colour)]);
      const now = this.tones.get(shape) ?? goal;
      this.tones.set(shape, now.map((v, i) => v + (goal[i] - v) * k));
    }
  }

  /** Steers keys between shapes, whatever order the reader scrolls in. */
  private steer(a: Form, b: Form, t: number, dt: number) {
    const go = (goal: number, rate: number) => {
      const step = this.still ? 1 : 1 - Math.exp(-dt * rate);
      this.mix += (goal - this.mix) * step;
      if (Math.abs(goal - this.mix) < 0.002) this.mix = goal;
    };
    if (a === b) {
      if (this.to === a) go(1, 2.6);
      else if (this.from === a) go(0, 2.6);
      else this.depart(a, dt, go);
      return;
    }
    if (this.from === a && this.to === b) return go(t, 7);
    if (this.from === b && this.to === a) return go(1 - t, 7);
    const rest = this.mix <= 0.004 ? this.from : this.mix >= 0.996 ? this.to : null;
    if (rest === a) {
      [this.from, this.to, this.mix] = [a, b, 0];
    } else if (rest === b) {
      [this.from, this.to, this.mix] = [a, b, 1];
    } else {
      this.depart(t > 0.5 ? b : a, dt, go);
    }
  }

  private depart(target: Form, dt: number, go: (goal: number, rate: number) => void) {
    if (this.mix >= 0.996) [this.from, this.to, this.mix] = [this.to, target, 0];
    else if (this.mix <= 0.004) [this.to, this.mix] = [target, 0];
    else if (this.to === target) return go(1, 2.6);
    else return go(this.mix > 0.5 ? 1 : 0, 9);
    go(1, 2.6);
  }

  private bindShape(side: "From" | "To", form: Form, { bend, spin, hum }: Live) {
    const data = form === "none" ? undefined : this.shapes.get(form);
    this.u[`u${side}N`].value = data?.count ?? 0;
    if (!data || form === "none") return;
    const spec = SHAPES[form];
    this.u[`u${side}A`].value = data.open;
    this.u[`u${side}B`].value = data.bent;
    this.u[`u${side}Bend`].value = spec.files.length > 1 ? bend : 0;
    const sway = this.still ? 0 : Math.sin(this.time * 0.7) * 0.05;
    const bob = this.still ? 0 : Math.sin(this.time * 0.9) * 0.2;
    const shake = this.still || form !== "glove" ? 0 : hum * 0.07;
    const [yaw, pitch] = spec.follow ?? [0.25, 0];
    (this.u[`u${side}M`].value as THREE.Matrix4).compose(
      new THREE.Vector3(spec.at[0] + shake * Math.sin(this.time * 97), spec.at[1] + bob + shake * Math.sin(this.time * 83), spec.at[2]),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(sway * 0.4 - this.eased.y * pitch, spec.turn + spin + this.eased.x * yaw, sway * 0.5)),
      new THREE.Vector3().setScalar(spec.scale),
    );
    const tones = this.tones.get(form) ?? spec.tones.flatMap((colour) => [...rgb(colour)]);
    (this.u[`u${side}Pal`].value as THREE.Color[]).forEach((c, i) => c.setRGB(tones[i * 3], tones[i * 3 + 1], tones[i * 3 + 2], THREE.SRGBColorSpace));
  }

  /** Bends the fingers of the glove while it is in the picture. */
  private moveGlove({ hand, hum }: Live, dt: number) {
    const presence = this.to === "glove" ? this.mix : this.from === "glove" ? 1 - this.mix : 0;
    if (presence < 0.02) return this.glove?.leave();
    const matrix = this.u[this.to === "glove" ? "uToM" : "uFromM"].value as THREE.Matrix4;
    this.glove?.update({ hand, presence, matrix, camera: this.camera, time: this.time, dt, isStill: this.still });
    if (hum < 0.5 || presence < 0.7 || this.time - this.hummed < HUM_SECONDS) return;
    this.hummed = this.time;
    this.ringGlove(0.7);
  }

  private ringGlove(strength: number) {
    const [x, , z] = SHAPES.glove.at;
    this.ring(x, FRONT_Z - z, strength);
  }

  // -------------------------------------------------------------------- loop

  private readonly tick = (now: number) => {
    this.frame = requestAnimationFrame(this.tick);
    const raw = (now - this.last) / 1000;
    this.last = now;
    if (document.hidden) return;
    const plan = this.direct();
    if (this.wasVisible !== !!plan) {
      this.wasVisible = !!plan;
      this.canvas.style.visibility = plan ? "visible" : "hidden";
      // Nobody saw the way from the last picture to this one.
      this.live = undefined;
    }
    if (!plan) {
      this.glove?.leave();
      return this.markEnter(false);
    }
    const dt = Math.min(raw, 0.05);
    this.watchSpeed(raw);
    this.step(plan, now, dt);
    this.renderer.render(this.scene, this.camera);
  };

  /** Trades resolution for smoothness when the machine is struggling. */
  private watchSpeed(raw: number) {
    if (raw > 0.25) return;
    this.slow = this.slow * 0.96 + raw * 0.04;
    if (this.slow > 0.024 && this.dpr > 0.85) {
      this.dpr = Math.max(0.85, this.dpr * 0.85);
      this.slow = 0.016;
      if (this.dpr < 1.1 && this.renderer.shadowMap.enabled) this.light.castShadow = false;
      this.resize();
    }
  }

  private step(plan: Plan, now: number, dt: number) {
    const { goal } = plan;
    if (!this.live) this.live = goal;
    else chase(this.live, goal, this.still ? 1 : 1 - Math.exp(-dt * 6.5));
    const live = this.live;
    if (!this.still) this.time += dt;
    if (this.intro === 0) this.ring(0, 14, 2);
    this.intro = this.still ? 1 : Math.min(1, this.intro + dt / 2.6);

    this.steer(plan.a, plan.b, plan.t, dt);
    const settled = (this.from === "none" && this.mix < 0.004) || (this.to === "none" && this.mix > 0.996);
    if (settled && !this.still) this.flow = (this.flow + live.flow * smooth(this.intro) * dt) % ROWS;
    this.tint(plan.tones, dt);
    this.bindShape("From", this.from, live);
    this.bindShape("To", this.to, live);
    this.moveGlove(live, dt);

    this.paint(live);
    this.aim(live, dt);
    this.floatProps(live, now, dt);
  }

  private paint(l: Live) {
    const { u } = this;
    const sea = this.sea();
    u.uTime.value = this.time;
    u.uMix.value = this.mix;
    u.uCurl.value = sea.curl;
    u.uPeel.value = l.peel;
    u.uPeelWidth.value = l.peelWidth;
    u.uAmp.value = sea.amp;
    u.uFlow.value = this.flow;
    u.uNight.value = l.night;
    u.uFog.value = l.fog;
    u.uFogRange.value.x = l.fogStart;
    for (const [name, key] of [["uDeep", "deep"], ["uBody", "body"], ["uLight", "light"], ["uFoam", "foam"], ["uAccent", "accent"], ["uGlow", "glow"]] as const) {
      const [r, g, b] = l[key];
      (u[name].value as THREE.Color).setRGB(r, g, b, THREE.SRGBColorSpace);
    }
    u.uSkyTop.value.fromArray(l.skyTop);
    u.uSkyLow.value.fromArray(l.skyLow);
    u.uSunColor.value.fromArray(l.sunColor);
    u.uSun.value.fromArray(l.sun);
    this.lightCrew(l.hot);
    this.scene.environmentIntensity = l.envPower;
    const [r, g, b] = l.lightColor;
    this.light.color.setRGB(r, g, b, THREE.SRGBColorSpace);
    this.light.intensity = l.lightPower;
  }

  /** Two neighbours in the middle of the sea are lit, and keep pinging, so that they are found among all the others. */
  private lightCrew(hot: number) {
    const { u } = this;
    const row = Math.floor((50 - this.flow + ROWS * 2) % ROWS);
    const right = row * this.tier.cols + this.tier.cols / 2;
    const on = hot > 0.02;
    (u.uHot.value as THREE.Vector2).set(on ? right - 1 : -1, on ? right : -1);
    u.uHotLift.value = hot * 0.55;
    this.dress(on ? [right - 1, right] : null);
    if (hot > 0.5 && this.time - this.pinged > PING_SECONDS) {
      this.pinged = this.time;
      this.ring(0, (row + this.flow) % ROWS, 1.1);
    }
  }

  /** Gives the two lit keys their letters, and back the ones that they had. */
  private dress(ids: [number, number] | null) {
    const { glyphs, crew } = this;
    if (!glyphs || (crew?.ids[0] ?? -1) === (ids?.[0] ?? -1)) return;
    crew?.ids.forEach((id, i) => glyphs.setX(id, crew.kept[i]));
    this.crew = ids && { ids, kept: [glyphs.getX(ids[0]), glyphs.getX(ids[1])] };
    ids?.forEach((id, i) => glyphs.setX(id, CREW[i]));
    glyphs.needsUpdate = true;
  }

  private aim(l: Live, dt: number) {
    const cam = this.camera;
    this.eased.lerp(this.pointerOn && !this.still ? this.pointer : new THREE.Vector2(), 1 - Math.exp(-dt * 3));
    const pos = new THREE.Vector3().fromArray(l.cam);
    const look = new THREE.Vector3().fromArray(l.look);
    const far = pos.distanceTo(look);
    const sway = Math.min(1, far / 40) * (1 - clamp01((far - 60) / 60));
    pos.x += this.eased.x * 1.8 * sway;
    pos.y += this.eased.y * 0.9 * sway + (this.still ? 0 : Math.sin(this.time * 0.6) * 0.12 * sway);
    cam.position.copy(pos);
    cam.up.set(0, 1, 0);
    cam.lookAt(look);
    const w = window.innerWidth;
    const h = window.innerHeight;
    cam.fov = widen(l.fov, cam.aspect, l.board);
    cam.setViewOffset(w, h, -l.shift * w, l.rise * h, w, h);

    // Keep the shadow map tight around whatever the camera is looking at.
    const focus = look.clone();
    focus.y = 0;
    if (far > 60) focus.set(pos.x, 0, pos.z - 0.1).lerp(look, 0.1);
    const reach = Math.min(70, Math.max(26, far * 0.8));
    const s = this.light.shadow.camera;
    if (Math.abs(s.right - reach) > 0.5) {
      s.left = s.bottom = -reach;
      s.right = s.top = reach;
      s.near = 1;
      s.far = 220;
      s.updateProjectionMatrix();
    }
    this.light.target.position.copy(focus);
    this.light.position.fromArray(l.lightDir).normalize().multiplyScalar(90).add(focus);

    const p = this.u.uPointer.value as THREE.Vector4;
    if (this.pointerOn && this.pointerMoved && far < 80) {
      this.pointerMoved = false;
      this.findPointer();
      this.markEnter(this.pointerOnSea && this.isOverEnter());
    } else if (this.overEnter && !this.isOverEnter()) {
      this.markEnter(false);
    }
    const want = this.pointerOn && this.hit.ok && far < 80 && !this.still ? 1 : 0;
    p.z += (want - p.z) * (1 - Math.exp(-dt * 8));
    const k = 1 - Math.exp(-dt * 16);
    p.x += (this.hit.u - p.x) * k;
    p.y += (this.hit.v - p.y) * k;
  }

  private floatProps(l: Live, now: number, dt: number) {
    const sea = this.sea();
    const portrait = this.camera.aspect < UPRIGHT;
    this.letters?.update(this.profile, sea, l.letters * smooth(clamp01(this.intro * 2 - 1)), now, this.still ? SETTLED : dt, portrait);
    this.enter?.update(l.enter, this.time, now, dt, this.eased);
    const board = this.board;
    if (!board) return;
    board.group.visible = l.board > 0.01;
    if (!board.group.visible) return;
    const up = smooth(clamp01(l.board));
    const [x, y, z] = l.boardAt as unknown as Vec3;
    board.group.position.set(x, -9 + up * (y + 9) + Math.sin(this.time * 0.8) * 0.18, z);
    board.group.rotation.set(l.boardTilt + (1 - up) * 0.9 - this.eased.y * 0.07, l.boardTurn + this.eased.x * 0.1, Math.sin(this.time * 0.6) * 0.012, "YXZ");
    board.group.scale.setScalar(l.boardScale);
    board.update(now, dt, this.still);
  }

  private readonly resize = () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.camera.aspect = w / h;
    this.renderer.setPixelRatio(this.dpr);
    this.renderer.setSize(w, h, false);
    this.renderer.getDrawingBufferSize(this.u.uResolution.value as THREE.Vector2);
  };

  dispose() {
    this.disposed = true;
    this.markEnter(false);
    this.glove?.leave();
    cancelAnimationFrame(this.frame);
    this.abort.abort();
    this.scene.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return;
      o.geometry.dispose();
      (Array.isArray(o.material) ? o.material : [o.material]).forEach((m: THREE.Material) => m.dispose());
    });
    this.renderer.dispose();
  }
}
