/** Reads answers of the server piece by piece. What makes no sense throws. */

export const odd = (): never => {
  throw new Error("odd answer");
};

export const listOf = (value: unknown): unknown[] => (Array.isArray(value) ? value : odd());

export const objectOf = (value: unknown): Record<string, unknown> =>
  typeof value === "object" && value !== null ? (value as Record<string, unknown>) : odd();

export const textOf = (value: unknown): string => (typeof value === "string" ? value : odd());

export const numberOf = (value: unknown): number => (typeof value === "number" ? value : odd());

export const oneOf = <T>(known: readonly T[], value: unknown): T => known.find((item) => item === value) ?? odd();

export const orNull = <T>(read: (value: unknown) => T, value: unknown): T | null =>
  value == null ? null : read(value);

export function dateOf(value: unknown): Date {
  const date = new Date(textOf(value));
  return Number.isNaN(date.getTime()) ? odd() : date;
}
