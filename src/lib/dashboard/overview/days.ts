import { dateOf, listOf, numberOf, objectOf, orNull } from "../reading.ts";

/** The numbers of the chart, as the database names them: first those of the website, then those of the app. */
export const METRICS = ["visit", "store", "people", "plants_identified", "plants_saved", "problems_found", "doctor_answers"] as const;
export type Metric = (typeof METRICS)[number];

/** How many days the chart can show. */
export const LENGTHS = [7, 28, 90] as const;
export type Length = (typeof LENGTHS)[number];

/** The longest time, and as long again before it. */
export const ASKED_DAYS = 180;

const DAY_MS = 24 * 60 * 60_000;

/** One number, day by day. */
export interface Series {
  /** The first day with a count. Before it nobody has counted, which is not the same as zero. */
  since: Date | null;
  /** The oldest first, today last. */
  days: number[];
}

export interface Days {
  /** Today, in UTC. */
  last: Date;
  series: Record<Metric, Series>;
}

/** The answer of the database function overview_days. */
export function readDays(answer: unknown): Days {
  const given = objectOf(answer);
  const numbers = objectOf(given.numbers);
  const series = METRICS.map((metric): [Metric, Series] => {
    const { since, days } = objectOf(numbers[metric]);
    return [metric, { since: orNull(dateOf, since), days: listOf(days).map(numberOf) }];
  });
  return { last: dateOf(given.last), series: Object.fromEntries(series) as Record<Metric, Series> };
}

/** The day so many days before another. */
export const dayBefore = (day: Date, back: number): Date => new Date(day.getTime() - back * DAY_MS);

const sum = (days: readonly number[]): number => days.reduce((all, one) => all + one, 0);

export interface Period {
  days: number[];
  total: number;
  /** As many days before these. Null when nobody has counted yet on all of them. */
  before: { days: number[]; total: number } | null;
}

/** The last days of a number, and the days before them to compare with. */
export function periodOf({ since, days }: Series, last: Date, length: Length): Period {
  const now = days.slice(-length);
  const then = days.slice(-2 * length, -length);
  const isCounted = then.length === length && since !== null && since <= dayBefore(last, 2 * length - 1);
  return { days: now, total: sum(now), before: isCounted ? { days: then, total: sum(then) } : null };
}

/** Below this a percentage says more than there is: from 1 to 3 would be 200%. */
const ENOUGH_FOR_PERCENT = 20;

export interface Change {
  way: "up" | "down" | "same";
  /** Such as `12%` or `3`. */
  text: string;
}

/** How a number has changed against the time before. Null when there is nothing to compare with. */
export function changeOf({ total, before }: Period): Change | null {
  if (!before) return null;
  const more = total - before.total;
  const way = more > 0 ? "up" : more < 0 ? "down" : "same";
  const size = Math.abs(more);
  const text = before.total < ENOUGH_FOR_PERCENT ? size.toLocaleString("en-US") : `${Math.round((size / before.total) * 100).toLocaleString("en-US")}%`;
  return { way, text };
}

const STEPS = [1, 2, 5, 10];

/** The lines of the chart: round whole numbers from 0 to just above the highest day. */
export function ticksFor(highest: number): number[] {
  const rough = Math.max(1, highest / 4);
  const ten = 10 ** Math.floor(Math.log10(rough));
  const step = ten * (STEPS.find((one) => one * ten >= rough) ?? 10);
  const count = Math.max(2, Math.ceil(highest / step));
  return Array.from({ length: count + 1 }, (_, i) => i * step);
}

const EVERY: Record<Length, number> = { 7: 1, 28: 7, 90: 15 };

/** Which days have their date below the chart. Today always has. */
export const labelledDays = (length: Length): number[] =>
  Array.from({ length }, (_, i) => i).filter((i) => (length - 1 - i) % EVERY[length] === 0);

const SHORT = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
const LONG = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });

/** `2 Jan` */
export const shortDay = (day: Date): string => SHORT.format(day);
/** `Sat 2 Jan` */
export const longDay = (day: Date): string => LONG.format(day);
