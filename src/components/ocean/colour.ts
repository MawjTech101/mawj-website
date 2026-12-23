/** "#rrggbb", or red, green and blue from 0 to 1. */
export type Colour = string | readonly number[];

const known = new Map<string, readonly number[]>();

export function rgb(colour: Colour): readonly number[] {
  if (typeof colour !== "string") return colour;
  let parts = known.get(colour);
  if (!parts) {
    parts = [1, 3, 5].map((i) => parseInt(colour.slice(i, i + 2), 16) / 255);
    known.set(colour, parts);
  }
  return parts;
}

export function mixColour(a: Colour, b: Colour, t: number): readonly number[] {
  const to = rgb(b);
  return rgb(a).map((v, i) => v + (to[i] - v) * t);
}

/** The six colours of a shape: body, light, deep, accent and two more that only some shapes have. */
export type Tones = readonly [Colour, Colour, Colour, Colour, Colour, Colour];
export const TONES = 6;

export function mixTones(a: Tones, b: Tones, t: number): Tones {
  return a.map((colour, i) => mixColour(colour, b[i], t)) as unknown as Tones;
}
