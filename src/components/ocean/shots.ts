import { mixColour, mixTones, type Colour, type Tones } from "./colour";
import { BULGUR, FOODS, FROST, GLOVE, HEALTHY, HUMMING, ILL, QUINOA, SHAKSHUKA, SNOWLEX, THAW, type ShapeName } from "./shapes";

/**
 * The storyboard. A section of a page names a shot with data-shot, and the camera, the light, the colours and the shape
 * of the sea blend from one to the next with the scroll. The home page is one day at sea, from dawn to the next sunrise,
 * with snow in the afternoon and a red dusk.
 */

export type Vec3 = readonly [number, number, number];

export type Hand = readonly [number, number, number, number, number];

export interface Shot {
  cam: Vec3;
  look: Vec3;
  fov: number;
  /** Slides the picture sideways (share of the width) to leave room for text. */
  shift: number;
  /** Slides the picture up (share of the height). */
  rise: number;
  skyTop: Colour;
  skyLow: Colour;
  sunColor: Colour;
  /** Screen x, screen y, radius, strength. */
  sun: readonly [number, number, number, number];
  deep: Colour;
  body: Colour;
  light: Colour;
  foam: Colour;
  accent: Colour;
  /** What the legends shine in at night. */
  glow: Colour;
  /** 0 is a flat keyboard, 1 is a full barrel. */
  curl: number;
  /** Where along the crest the wave starts to break, and how gradually. */
  peel: number;
  peelWidth: number;
  amp: number;
  flow: number;
  night: number;
  fog: number;
  fogStart: number;
  lightDir: Vec3;
  lightColor: Colour;
  lightPower: number;
  envPower: number;
  /** How far the board, the giant Enter and the floating letters have surfaced, 0 to 1. */
  board: number;
  boardTilt: number;
  boardTurn: number;
  boardScale: number;
  boardAt: Vec3;
  enter: number;
  letters: number;
  /** How far the two lit keys stand out of the water. */
  hot: number;
  /** How far the shape has gone to its second pose. */
  bend: number;
  spin: number;
  /** How far the fingers of the glove are bent, the thumb first. */
  hand: Hand;
  /** How strongly the glove vibrates. */
  hum: number;
  shape?: ShapeName;
  tones?: Tones;
}

const DAWN: Shot = {
  cam: [-10, 3.7, 30.5],
  look: [4.6, 9.6, -2],
  fov: 41,
  shift: 0.12,
  rise: 0,
  skyTop: "#d9c6ff",
  skyLow: "#fbf2ff",
  sunColor: "#fff3e4",
  sun: [0.24, 0.42, 0.5, 0.75],
  deep: "#3a0a86",
  body: "#8a12f0",
  light: "#c48bff",
  foam: "#ffffff",
  accent: "#ff5a1c",
  glow: "#b65cff",
  curl: 1,
  peel: 9,
  peelWidth: 12,
  amp: 0.8,
  flow: 2.6,
  night: 0,
  fog: 0.016,
  fogStart: 34,
  lightDir: [-0.5, 0.85, 0.6],
  lightColor: "#fff1e6",
  lightPower: 2.6,
  envPower: 0.75,
  board: 0,
  boardTilt: 0.9,
  boardTurn: 0,
  boardScale: 1.5,
  boardAt: [0, 7.5, 4],
  enter: 0,
  letters: 1,
  hot: 0,
  bend: 0,
  spin: 0,
  hand: [0, 0, 0, 0, 0],
  hum: 0,
};

const calm: Partial<Shot> = { curl: 0, flow: 0, letters: 0, amp: 0.75 };

const shot = (base: Shot, ...changes: Partial<Shot>[]): Shot => Object.assign({}, base, ...changes);

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerp3 = (a: Vec3, b: Vec3, t: number): Vec3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
const ease = (t: number) => t * t * (3 - 2 * t);
/** 0 before `from`, 1 after `to`. */
const ramp = (p: number, from: number, to: number) => ease(clamp01((p - from) / (to - from)));

const SHAPE_STAGE: Partial<Shot> = { cam: [0, 7.4, 34], look: [0, 6.6, -4], fov: 36, shift: 0.2, rise: -0.06, fog: 0.02, fogStart: 40 };

const MORNING = shot(DAWN, calm, SHAPE_STAGE, {
  cam: [0, 9.4, 36],
  look: [0, 7.6, -4],
  skyTop: "#b9e6b4",
  skyLow: "#fbf6e6",
  sun: [0.2, 0.8, 0.5, 0.75],
  sunColor: "#fffdf0",
  deep: "#033e2b",
  body: "#0f7f52",
  light: "#8fd67a",
  foam: "#fbf6e6",
  glow: "#c1ea87",
  lightColor: "#fff6d8",
  lightDir: [-0.7, 0.8, 0.6],
  shape: "plant",
});

/** The deep green of Plant AI, with every legend lit. */
const GROVE = shot(DAWN, calm, {
  cam: [0, 10, 34],
  look: [0, 3, -10],
  fov: 40,
  shift: 0,
  skyTop: "#022a1d",
  skyLow: "#0a5c40",
  sun: [0.5, 0.5, 0.6, 0.35],
  sunColor: "#12845d",
  deep: "#02261a",
  body: "#04452f",
  light: "#0d7350",
  foam: "#c1ea87",
  glow: "#a9e06a",
  amp: 1.1,
  night: 1,
  fog: 0.02,
  fogStart: 26,
  lightDir: [-0.3, 0.9, 0.5],
  lightColor: "#d9ffc4",
  lightPower: 1.2,
  envPower: 0.32,
});

const GRAIN_PALE: Partial<Shot> = { deep: "#b08a4e", body: "#ecd7a6", light: "#fbf0d3", foam: "#ffffff" };
const GRAIN_GOLD: Partial<Shot> = { deep: "#7a3f0e", body: "#d08a2c", light: "#f4c469", foam: "#fff3d6" };

const NOON = shot(DAWN, calm, SHAPE_STAGE, GRAIN_PALE, {
  cam: [0, 9.6, 37],
  look: [0, 7.4, -4],
  skyTop: "#ffe09a",
  skyLow: "#fffaf0",
  sun: [0.78, 0.86, 0.5, 0.8],
  sunColor: "#ffffff",
  lightColor: "#fff4dc",
  lightDir: [-0.45, 0.8, 0.75],
  lightPower: 2.5,
  shape: "pan",
});

/** Fresh snow on every key. */
const SNOW = shot(DAWN, calm, SHAPE_STAGE, {
  cam: [0, 9.6, 37],
  look: [0, 7.8, -4],
  skyTop: "#5fb4dc",
  skyLow: "#dff4fc",
  sun: [0.7, 0.5, 0.5, 0.45],
  sunColor: "#ffffff",
  deep: "#3f93b4",
  body: "#cdeef4",
  light: "#f3ffff",
  foam: "#ffffff",
  accent: "#12bedc",
  glow: "#8fe0f2",
  // The studio that the keys reflect is purple, so the snow gets more sun and less of it.
  lightColor: "#fbffff",
  lightDir: [-0.45, 0.7, 0.9],
  lightPower: 3,
  envPower: 0.5,
  shape: "snow",
});

/** The last light before the night, behind a black glove. */
const DUSK = shot(DAWN, calm, SHAPE_STAGE, {
  cam: [0, 10.4, 37],
  look: [0, 8.2, -4],
  skyTop: "#e07a92",
  skyLow: "#ffe6d3",
  sun: [0.74, 0.5, 0.42, 0.85],
  sunColor: "#fff1da",
  deep: "#5c2350",
  body: "#cf6f86",
  light: "#ffb7a0",
  foam: "#fff0e6",
  accent: "#ff3b2e",
  glow: "#ffb7a0",
  lightColor: "#fff0df",
  lightDir: [-0.55, 0.7, 0.85],
  lightPower: 3,
  envPower: 0.85,
  shape: "glove",
});

const NIGHT = shot(DAWN, calm, {
  cam: [0, 13, 30],
  look: [0, 6.4, 2],
  fov: 36,
  shift: 0.165,
  skyTop: "#12042e",
  skyLow: "#4b12a0",
  sun: [0.5, 0.36, 0.5, 0.5],
  sunColor: "#8a2cf0",
  deep: "#10042b",
  body: "#2a0a63",
  light: "#4a16a0",
  foam: "#d9c2ff",
  night: 1,
  fog: 0.022,
  fogStart: 26,
  lightDir: [-0.3, 0.9, 0.5],
  lightColor: "#c9b2ff",
  lightPower: 1.1,
  envPower: 0.32,
  board: 1,
  boardTilt: 0.72,
  boardTurn: -0.3,
  boardScale: 1.03,
});

const NIGHT_CLOSE = shot(NIGHT, { cam: [-1, 14.5, 22], look: [-1, 7.4, 1], boardTilt: 0.62, boardTurn: 0.16, shift: 0.32 });

const FIELD = shot(DAWN, calm, {
  shift: 0,
  skyTop: "#2a0a63",
  skyLow: "#4b12a0",
  sun: [0.5, 1.2, 0.5, 0],
  sunColor: "#ff9a6b",
  deep: "#1c0548",
  body: "#3a0c86",
  light: "#5a1cc0",
  foam: "#b98cff",
  lightColor: "#ffd9c2",
  lightDir: [-0.35, 0.9, 0.3],
  lightPower: 2.3,
  envPower: 0.5,
  amp: 0.35,
  hot: 1,
  fog: 0,
  fogStart: 400,
});

const SUNRISE = shot(DAWN, calm, {
  cam: [0, 4.2, 27],
  look: [0, 9.4, -10],
  fov: 42,
  shift: 0,
  skyTop: "#b9a0ff",
  skyLow: "#ffe0cf",
  sun: [0.5, 0.45, 0.4, 0.95],
  sunColor: "#fff4dc",
  light: "#ffb08a",
  rise: -0.03,
  lightDir: [0.2, 0.7, 0.7],
  lightColor: "#ffe6d2",
  enter: 1,
});

/** How far the camera has climbed away from the two keys, 0 to 1. */
const pullBack = (p: number) => Math.pow(ramp(p, 0.16, 0.86), 1.6);

/** Quinoa to bulgur, in the pan and in the whole sea. */
const TURNS_GOLD = [0.45, 0.55] as const;

/** One food after the other. Each has the pan for itself, and makes room in the last fifth of its time. */
function foodAt(p: number, steps: number): Tones {
  const time = Math.min(p * steps, steps - 0.001);
  const i = Math.floor(time);
  const next = FOODS[(i + 1) % FOODS.length];
  return i === steps - 1 ? FOODS[i % FOODS.length] : mixTones(FOODS[i % FOODS.length], next, ramp(time - i, 0.82, 1));
}

const FIST: Hand = [0.9, 1, 1, 1, 1];
const EASED: Hand = [0.1, 0.2, 0.24, 0.28, 0.32];
const THUMB_UP: Hand = [-0.25, 1, 1, 1, 1];

/** The glove of the home page: open, closed one finger after the other, at ease while it vibrates, and thumb up. */
function handAt(p: number): Hand {
  const close = (finger: number) => ramp(p, 0.2 + (4 - finger) * 0.018, 0.27 + (4 - finger) * 0.018);
  const [ease1, up] = [ramp(p, 0.47, 0.54), ramp(p, 0.72, 0.79)];
  return FIST.map((closed, f) => lerp(lerp(closed * close(f), EASED[f], ease1), THUMB_UP[f], up)) as unknown as Hand;
}

/** The back of the hand has the sensors and the motors, the inside shows the fist and the thumb. */
const gloveTurn = (p: number): number => lerp(0.45, 0.1, p) + 2.35 * ramp(p, 0.2, 0.36) - 2.3 * ramp(p, 0.45, 0.57) + 2.2 * ramp(p, 0.7, 0.84);

/** `p` runs from 0 to 1 while the section crosses the screen. `steps` is how many steps it has, see page.ts. */
export const SHOTS: Record<string, (p: number, steps: number) => Shot> = {
  hero: () => DAWN,

  barrel: (p) =>
    shot(DAWN, {
      cam: lerp3([-40, 6.6, 3.2], [-12, 6.9, 2.6], p),
      look: [60, 7.4, 1.6],
      fov: 58,
      shift: 0,
      peel: -90,
      peelWidth: 10,
      letters: 0,
      amp: 0.5,
      flow: 5,
      skyTop: "#fff3ff",
      skyLow: "#ffffff",
      sun: [0.5, 0.5, 0.5, 0.6],
      sunColor: "#ffffff",
      fog: 0.014,
      fogStart: 22,
      envPower: 0.62,
      lightDir: [0.75, 0.35, 0.6],
      lightPower: 2.2,
    }),

  // The name of the studio in Arabic, spelled out in keys.
  name: (p) =>
    shot(DAWN, calm, SHAPE_STAGE, {
      cam: [0, 8.2, 35],
      look: [0, 6.6, -4],
      shift: 0.21,
      skyLow: "#ffe9f4",
      sun: [0.72, 0.5, 0.42, 0.9],
      shape: "mawj",
      spin: lerp(-0.22, 0.28, p),
    }),

  // A plant gets a name, runs dry, is watered, falls ill and recovers: the four steps of the home page.
  plant: (p) =>
    shot(MORNING, {
      spin: lerp(-0.3, 0.3, p),
      bend: ramp(p, 0.15, 0.27) - ramp(p, 0.33, 0.45),
      tones: mixTones(HEALTHY, ILL, ramp(p, 0.47, 0.56) - ramp(p, 0.76, 0.88)),
    }),
  leaf: () => shot(MORNING, { spin: -0.12 }),
  grove: () => GROVE,

  // Breakfast in a pan, then the grain that the market does not sell turns into the one it does.
  pan: (p) =>
    shot(NOON, {
      deep: mixColour(GRAIN_PALE.deep!, GRAIN_GOLD.deep!, ramp(p, ...TURNS_GOLD)),
      body: mixColour(GRAIN_PALE.body!, GRAIN_GOLD.body!, ramp(p, ...TURNS_GOLD)),
      light: mixColour(GRAIN_PALE.light!, GRAIN_GOLD.light!, ramp(p, ...TURNS_GOLD)),
      spin: lerp(-0.28, 0.22, p),
      tones:
        p < 0.42
          ? mixTones(SHAKSHUKA, QUINOA, ramp(p, 0.27, 0.36))
          : p < 0.6
            ? mixTones(QUINOA, BULGUR, ramp(p, ...TURNS_GOLD))
            : mixTones(BULGUR, SHAKSHUKA, ramp(p, 0.64, 0.74)),
    }),
  table: () => shot(NOON, GRAIN_GOLD, { spin: -0.1 }),
  foods: (p, steps) => shot(NOON, GRAIN_GOLD, { spin: lerp(-0.25, 0.25, p), tones: foodAt(p, steps) }),

  // The snowflake of snowLEX turns upright while the snow comes down, and its colour reaches the tips with the answer.
  snow: (p) =>
    shot(SNOW, {
      spin: lerp(-0.34, 0.26, p),
      bend: ramp(p, 0, 0.9),
      tones: p < 0.5 ? mixTones(FROST, THAW, ramp(p, 0.27, 0.4)) : mixTones(THAW, SNOWLEX, ramp(p, 0.6, 0.73)),
    }),

  // The glove of RMTS. What the visitor does with it comes on top, see glove.ts.
  glove: (p) => {
    const hum = ramp(p, 0.53, 0.57) - ramp(p, 0.7, 0.74);
    return shot(DUSK, {
      spin: gloveTurn(p),
      hand: handAt(p),
      hum,
      tones: mixTones(GLOVE, HUMMING, hum),
    });
  },

  night: () => NIGHT,
  process: () => NIGHT_CLOSE,
  // One lit Escape key, close enough to press.
  lost: () => NIGHT_CLOSE,
  contact: () => shot(NIGHT, { cam: [0, 14, 33], look: [0, 6.6, 2], shift: 0.18, boardTurn: -0.34, boardScale: 1.14 }),

  // Two lit keys next to each other, then the camera climbs until all 13,000 are in the picture.
  duo: (p) => {
    const far = pullBack(p);
    return shot(FIELD, {
      cam: lerp3([2.6, 5.6, -21], [0, 168, -27.5], far),
      look: lerp3([0, 0.6, -30], [0, 0, -29.5], Math.min(1, far * 4)),
      fov: lerp(34, 40, Math.sqrt(far)),
      shift: lerp(0.2, 0.12, far),
      hot: lerp(1, 5, far),
    });
  },

  sunrise: () => SUNRISE,
};

type Override = Partial<Shot> | ((p: number) => Partial<Shot>);

const TALL_NIGHT: Partial<Shot> = { cam: [0, 17, 52], look: [0, 17, 2], shift: 0, fov: 40, boardTurn: 0 };

/** On a phone the text stands above and the picture below. */
export const PORTRAIT: Record<string, Override> = {
  hero: { cam: [-9, 5, 48], look: [6.5, 21, -2], shift: 0, fov: 50, peel: 5 },
  barrel: { fov: 62 },
  name: { cam: [0, 9, 45], look: [0, 15.5, -4], shift: 0, rise: -0.05, fov: 57, fogStart: 50 },
  plant: { cam: [0, 11, 54], look: [0, 15.5, -4], shift: 0, rise: 0, fov: 42 },
  leaf: { cam: [0, 12, 66], look: [0, 24, -4], shift: 0, rise: 0, fov: 42 },
  pan: { cam: [0, 10.5, 53], look: [0, 15, -4], shift: 0, rise: 0, fov: 42 },
  table: { cam: [0, 12, 66], look: [0, 22.8, -4], shift: 0, rise: 0, fov: 42 },
  foods: { cam: [0, 10.5, 53], look: [0, 15, -4], shift: 0, rise: 0, fov: 42 },
  snow: { cam: [0, 10.5, 56], look: [0, 16, -4], shift: 0, rise: 0, fov: 42 },
  glove: { cam: [0, 12, 58], look: [0, 16.4, -4], shift: 0, rise: 0, fov: 42 },
  night: TALL_NIGHT,
  process: TALL_NIGHT,
  lost: { cam: [-7.5, 15, 27], look: [-6.4, 10.4, 2], shift: 0, fov: 40, boardTurn: 0.12 },
  contact: { cam: [0, 17, 60], look: [0, 21, 2], shift: 0, fov: 40, boardTurn: 0 },
  duo: (p) => ({ cam: lerp3([1.6, 6.8, -19], [0, 126, -28.5], pullBack(p)), look: lerp3([0, 2.4, -30], [0, 0, -29.5], Math.min(1, pullBack(p) * 4)), shift: 0, fov: 40 }),
  sunrise: { cam: [0, 5, 36.5], look: [0, 13.2, -10], rise: 0, fov: 48, fogStart: 62 },
};

/**
 * In Arabic the whole sea is mirrored, so the wave breaks from right to left. The keyboard itself is not, so the shots
 * of its upper row are framed for themselves.
 */
export const ARABIC: Record<string, Partial<Shot>> = {
  process: { shift: 0.17, boardScale: 0.98 },
  lost: { shift: 0.17, boardScale: 0.98 },
};
