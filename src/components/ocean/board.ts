import * as THREE from "three";
import { dissolveIntoSky, type Uniforms } from "./sky-material";

interface BoardKey {
  code: string;
  label: string;
  ar?: string;
  w: number;
  /** Centre in key pitches from the middle of the board. */
  x: number;
  z: number;
  kind: "alpha" | "mod" | "accent" | "process";
}

type Row = Array<[code: string, label: string, width?: number, arabic?: string]>;

const letters = (latin: string, arabic: string[]): Row =>
  Array.from(latin).map((ch, i) => [ch, ch, 1, arabic[i]]);

const LAYOUT: Row[] = [
  [["Escape", "esc"], ...Array.from({ length: 12 }, (_, i): Row[number] => [`F${i + 1}`, `F${i + 1}`]), ["Delete", "del"]],
  [["`", "`"], ...letters("1234567890-=", []), ["Backspace", "back", 2]],
  [["Tab", "tab", 1.5], ...letters("QWERTYUIOP[]", Array.from("ضصثقفغعهخحجد"))],
  [["CapsLock", "caps", 1.75], ...letters("ASDFGHJKL;'\\", Array.from("شسيبلاتنمكط"))],
  [["Shift", "shift", 1.25], ["<", "<"], ...letters("ZXCVBNM,./", ["ئ", "ء", "ؤ", "ر", "لا", "ى", "ة", "و", "ز", "ظ"]), ["ShiftRight", "shift", 1.75], ["ArrowUp", "↑"]],
  [["Control", "ctrl", 1.25], ["Meta", "موج", 1.25], ["Alt", "alt", 1.25], [" ", "", 6.25], ["AltGraph", "alt"], ["Fn", "fn"], ["ArrowLeft", "←"], ["ArrowDown", "↓"], ["ArrowRight", "→"]],
];
const PROCESS = new Set(["F1", "F2", "F3", "F4", "F5"]);

function layoutKeys(): BoardKey[] {
  const keys: BoardKey[] = [];
  LAYOUT.forEach((row, r) => {
    let x = -7.5;
    for (const [code, label, w = 1, ar] of row) {
      const kind = code === "Escape" ? "accent" : PROCESS.has(code) ? "process" : code.length > 1 ? "mod" : "alpha";
      keys.push({ code, label, ar, w, x: x + w / 2, z: r - 2.5, kind });
      x += w;
    }
  });
  return keys;
}

const CELLS_X = 16;
const CELLS_Y = 8;
const CELL = 128;

function drawLegends(keys: BoardKey[], font: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = CELLS_X * CELL;
  canvas.height = CELLS_Y * CELL;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#fff";
  const put = (i: number, label: string, ar?: string) => {
    const x = (i % CELLS_X) * CELL;
    const y = Math.floor(i / CELLS_X) * CELL;
    ctx.textBaseline = "alphabetic";
    if (label.length > 1) {
      ctx.font = `600 34px ${font}`;
      ctx.textAlign = "left";
      ctx.fillText(label, x + 14, y + 74);
      return;
    }
    ctx.font = `600 62px ${font}`;
    ctx.textAlign = "left";
    ctx.fillText(label, x + 16, y + 62);
    if (ar) {
      ctx.font = `600 46px ${font}`;
      ctx.textAlign = "right";
      ctx.fillText(ar, x + CELL - 14, y + CELL - 26);
    }
  };
  keys.forEach((k, i) => put(i, k.label, k.ar));
  put(keys.length, "enter");
  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 8;
  return texture;
}

const COLORS = {
  alpha: new THREE.Color("#efe6ff"),
  mod: new THREE.Color("#9d10ff"),
  accent: new THREE.Color("#ff5a1c"),
  process: new THREE.Color("#c9a2ff"),
};

function keyMaterial(shared: Uniforms, legends: THREE.Texture) {
  const material = new THREE.MeshStandardMaterial({ roughness: 0.42 });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, shared, { uBoardLegends: { value: legends } });
    dissolveIntoSky(shader);
    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        `#include <common>
        attribute float aWidth; attribute float aCell; attribute vec3 aTint; attribute float aHeat;
        varying vec4 vKey; varying vec2 vLeg; flat varying float vCell; varying vec3 vTint; varying float vHeat;`,
      )
      // Nine-slice stretch: only the middle of a wide key grows, bevels stay true.
      .replace(
        "#include <begin_vertex>",
        `vec3 transformed = position;
        float grow = (aWidth - 1.0) * 0.5;
        transformed.x += sign(position.x) * grow * step(0.2, abs(position.x));
        vKey = vec4(transformed, step(0.7, normal.y) * step(0.4, position.y));
        vLeg = vec2(transformed.x + grow, transformed.z);
        vCell = aCell; vTint = aTint; vHeat = aHeat;`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
        uniform sampler2D uBoardLegends; uniform float uNight; uniform float uTime;
        varying vec4 vKey; varying vec2 vLeg; flat varying float vCell; varying vec3 vTint; varying float vHeat;
        float boardLegend() {
          vec2 q = (vLeg + vec2(0.0, 0.03)) / 0.72 + 0.5;
          if (vKey.w < 0.99 || q.x < 0.0 || q.y < 0.0 || q.x > 1.0 || q.y > 1.0) return 0.0;
          vec2 cell = vec2(mod(vCell, ${CELLS_X}.0), floor(vCell / ${CELLS_X}.0));
          return texture2D(uBoardLegends, vec2((cell.x + q.x) / ${CELLS_X}.0, 1.0 - (cell.y + q.y) / ${CELLS_Y}.0)).r;
        }`,
      )
      .replace(
        "#include <color_fragment>",
        `float leg = boardLegend();
        vec3 hot = vec3(1.0, 0.13, 0.015);
        vec3 capCol = mix(vTint, hot, clamp(vHeat, 0.0, 1.0));
        float bright = dot(capCol, vec3(0.3, 0.55, 0.15));
        vec3 inkCol = bright > 0.4 ? vec3(0.07, 0.01, 0.2) : vec3(1.0, 0.95, 1.0);
        diffuseColor.rgb = mix(capCol, inkCol, leg);`,
      )
      .replace(
        "#include <emissivemap_fragment>",
        `float skirt = smoothstep(0.42, 0.0, vKey.y);
        vec3 under = mix(vec3(0.42, 0.03, 1.0), vec3(1.0, 0.16, 0.05), 0.5 + 0.5 * sin(vLeg.x * 0.2 - uTime * 1.1));
        totalEmissiveRadiance += under * skirt * uNight * 1.1;
        totalEmissiveRadiance += hot * vHeat * (0.45 + skirt * 1.6);`,
      )
      .replace("#include <aomap_fragment>", "float bAo = mix(0.35, 1.0, smoothstep(0.0, 0.45, vKey.y)); reflectedLight.indirectDiffuse *= bAo; reflectedLight.indirectSpecular *= bAo;");
  };
  return material;
}

const TYPE_MS = 210;
const REST_MS = 900;

/** The 75% ISO board that surfaces at night. Every key really moves. */
export class Board {
  readonly group = new THREE.Group();
  private readonly keys = layoutKeys();
  private readonly mesh: THREE.InstancedMesh;
  private readonly enter: THREE.InstancedMesh;
  private readonly knob: THREE.Mesh;
  private readonly heat: Float32Array;
  private readonly depth: Float32Array;
  private readonly down = new Set<number>();
  private readonly taps = new Map<number, number>();
  private readonly index = new Map<string, number>();
  private word: { keys: number[]; at: number; step: number } | null = null;
  private held: number | null = null;
  private readonly matrix = new THREE.Matrix4();

  constructor(parts: Record<string, THREE.BufferGeometry>, shared: Uniforms, font: string, shadows: boolean) {
    const n = this.keys.length;
    this.heat = new Float32Array(n + 1);
    this.depth = new Float32Array(n + 1);
    const legends = drawLegends(this.keys, font);
    const material = keyMaterial(shared, legends);

    const caps = parts.key_near.clone();
    const attr = (geo: THREE.BufferGeometry, name: string, data: number[] | Float32Array, size: number) =>
      geo.setAttribute(name, new THREE.InstancedBufferAttribute(new Float32Array(data), size));
    attr(caps, "aWidth", this.keys.map((k) => k.w), 1);
    attr(caps, "aCell", this.keys.map((_, i) => i), 1);
    attr(caps, "aTint", this.keys.flatMap((k) => COLORS[k.kind].toArray()), 3);
    attr(caps, "aHeat", new Float32Array(n), 1);
    this.mesh = new THREE.InstancedMesh(caps, material, n);

    const enterGeo = parts.enter.clone();
    attr(enterGeo, "aWidth", [1], 1);
    attr(enterGeo, "aCell", [n], 1);
    attr(enterGeo, "aTint", COLORS.accent.toArray(), 3);
    attr(enterGeo, "aHeat", [0], 1);
    // Seat the legend on the upper, wider half of the L.
    enterGeo.translate(0, 0, 0.5);
    this.enter = new THREE.InstancedMesh(enterGeo, material, 1);

    const metal = new THREE.MeshStandardMaterial({ color: "#5a1fb0", roughness: 0.34, metalness: 0.75 });
    metal.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, shared);
      dissolveIntoSky(shader);
    };
    const tray = new THREE.Mesh(parts.case, metal);
    tray.position.y = -0.3;
    const knobMaterial = new THREE.MeshStandardMaterial({ color: "#ffb08a", roughness: 0.25, metalness: 0.9 });
    knobMaterial.onBeforeCompile = metal.onBeforeCompile;
    this.knob = new THREE.Mesh(parts.knob, knobMaterial);
    this.knob.position.set(7, 0, -2.5);

    this.keys.forEach((k, i) => this.index.set(k.code, i));
    this.index.set("Enter", n);
    for (const mesh of [this.mesh, this.enter, tray, this.knob]) {
      mesh.frustumCulled = false;
      mesh.castShadow = mesh.receiveShadow = shadows;
      this.group.add(mesh);
    }
    this.group.visible = false;
  }

  private find(key: string): number | undefined {
    return this.index.get(key) ?? this.index.get(key.toUpperCase());
  }

  /** A quick press and release, as if someone typed it. */
  tap(key: string, now: number) {
    const i = this.find(key);
    if (i !== undefined) this.taps.set(i, now + 150);
  }

  setDown(key: string, isDown: boolean) {
    const i = this.find(key);
    if (i === undefined) return;
    if (isDown) this.down.add(i);
    else this.down.delete(i);
  }

  type(word: string | null, now: number) {
    const keys = word ? Array.from(word).map((ch) => this.find(ch)).filter((i): i is number => i !== undefined) : [];
    this.word = keys.length ? { keys, at: now + 250, step: 0 } : null;
  }

  hold(code: string | null) {
    this.held = code ? (this.find(code) ?? null) : null;
  }

  /** `now` in milliseconds, `dt` in seconds. */
  update(now: number, dt: number, still: boolean) {
    const w = this.word;
    if (w && now > w.at) {
      this.taps.set(w.keys[w.step], now + TYPE_MS * 0.8);
      w.step = (w.step + 1) % w.keys.length;
      w.at = now + (w.step === 0 ? REST_MS : TYPE_MS);
    }
    const spelled = new Set(w?.keys ?? []);
    const k = still ? 1 : 1 - Math.exp(-dt * 26);
    const cool = still ? 1 : 1 - Math.exp(-dt * 7);
    const n = this.keys.length;
    for (let i = 0; i <= n; i++) {
      const tapped = (this.taps.get(i) ?? 0) > now;
      const pressed = tapped || this.down.has(i) || this.held === i;
      this.depth[i] += ((pressed ? 1 : 0) - this.depth[i]) * k;
      const warm = pressed ? 1 : spelled.has(i) ? 0.55 : 0;
      this.heat[i] += (warm - this.heat[i]) * (pressed ? k : cool);
      const y = -this.depth[i] * 0.24;
      if (i < n) this.mesh.setMatrixAt(i, this.matrix.makeTranslation(this.keys[i].x, y, this.keys[i].z));
      else this.enter.setMatrixAt(0, this.matrix.makeTranslation(6.75, y, -0.5));
    }
    const heat = this.mesh.geometry.getAttribute("aHeat") as THREE.InstancedBufferAttribute;
    heat.array.set(this.heat.subarray(0, n));
    heat.needsUpdate = true;
    const enterHeat = this.enter.geometry.getAttribute("aHeat") as THREE.InstancedBufferAttribute;
    enterHeat.array[0] = this.heat[n];
    enterHeat.needsUpdate = true;
    this.mesh.instanceMatrix.needsUpdate = true;
    this.enter.instanceMatrix.needsUpdate = true;
    if (!still) this.knob.rotation.y = now * 0.0006;
  }
}
