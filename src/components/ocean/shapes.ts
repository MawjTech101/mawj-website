import type { Tones } from "./colour";

export type ShapeName = "mawj" | "plant" | "pan" | "snow" | "glove";

export interface ShapeSpec {
  /** Packed by blender/build_shapes.py. The second file is the pose it bends to. */
  files: readonly [string, string?];
  at: readonly [number, number, number];
  scale: number;
  turn: number;
  /** How far it turns to the pointer, sideways and up. */
  follow?: readonly [number, number];
  tones: Tones;
}

/** Leaf, spine, stripes, pot, and the leaf that falls ill with its spine. */
export const HEALTHY: Tones = ["#2fb356", "#d3f28a", "#0b5a34", "#f2683a", "#2fb356", "#d3f28a"];
export const ILL: Tones = ["#2fb356", "#d3f28a", "#0b5a34", "#f2683a", "#ffc531", "#9a5a16"];

/** Pan, egg white, handle, yolk, sauce, parsley. The grains fill the same pan. */
export const SHAKSHUKA: Tones = ["#0f7a52", "#fff8ea", "#0a4a34", "#ffb01f", "#d8391b", "#3f9a35"];
export const QUINOA: Tones = ["#0f7a52", "#fbf0d6", "#0a4a34", "#efdcb2", "#e3cd9d", "#b5503a"];
const inPan = (light: string, food: string, dark: string, speck: string): Tones => ["#0f7a52", light, "#0a4a34", food, dark, speck];
/** What Native puts instead of what the market does not sell, in the order of src/content/native.ts. */
export const FOODS: readonly Tones[] = [
  inPan("#5e2418", "#45170f", "#35100b", "#8a3a24"), // pekmez
  inPan("#e2a548", "#d18f33", "#b87324", "#3f9a35"), // bulgur
  inPan("#ffffff", "#fbf7ec", "#f0e9d8", "#7fa84a"), // labneh
  inPan("#dcb67c", "#cfa56a", "#ba8c50", "#a8743a"), // tahini
  inPan("#fffaf0", "#fdf0cf", "#f3dfae", "#e9b23c"), // paneer
  inPan("#4fa045", "#2f7d32", "#1c5a26", "#8fc767"), // sukuma wiki
];
export const BULGUR: Tones = ["#0f7a52", "#e2a548", "#0a4a34", "#d18f33", "#b87324", "#3f9a35"];

/** The logo of snowLEX: core, falling snow, arms, forks, tips, inner rings. The colour grows from the core to the tips. */
export const FROST: Tones = ["#12bedc", "#e9fdff", "#a6dcee", "#bcd9f4", "#cfd2f8", "#b4e5f1"];
export const THAW: Tones = ["#12bedc", "#e9fdff", "#2bb4db", "#9cc4f0", "#c3c6f7", "#12bedc"];
export const SNOWLEX: Tones = ["#12bedc", "#e9fdff", "#2bb4db", "#679ae2", "#8988e3", "#12bedc"];

/** The glove of RMTS: cloth, lit sensors, box, sensors, board and fingertips, motors. While it vibrates the motors are lit. */
export const GLOVE: Tones = ["#232833", "#ffd84d", "#0e1118", "#ff3b2e", "#2a9de5", "#aab4c4"];
export const HUMMING: Tones = ["#232833", "#ffd84d", "#0e1118", "#ff3b2e", "#2a9de5", "#ffd84d"];

export const SHAPES: Record<ShapeName, ShapeSpec> = {
  mawj: { files: ["mawj"], at: [0, 0.3, -4], scale: 1.12, turn: 0, tones: ["#9d10ff", "#ffffff", "#5404a8", "#ff5a1c", "#9d10ff", "#ffffff"] },
  plant: { files: ["plant", "thirst"], at: [0, -0.5, -4], scale: 1, turn: 0, tones: HEALTHY },
  pan: { files: ["pan"], at: [-1.2, 0.2, -4], scale: 1.02, turn: 0, tones: SHAKSHUKA },
  snow: { files: ["snow", "snowfall"], at: [0, 0.2, -4], scale: 1, turn: 0, tones: FROST },
  glove: { files: ["glove"], at: [0, 0.5, -4], scale: 0.92, turn: 0, follow: [0.5, 0.2], tones: GLOVE },
};
