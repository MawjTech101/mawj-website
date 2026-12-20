/** When the owner was here before, so that a page can say what is new since then. Only in this browser. */
export interface Visits {
  /** The last sign of use. */
  last: string;
  /** The end of the visit before this one. Null the first time. */
  before: string | null;
}

/** A pause longer than this begins a new visit. */
const PAUSE_MS = 30 * 60_000;
const DAY_MS = 24 * 60 * 60_000;

export function nextVisits(known: Visits | null, now: Date): Visits {
  const last = now.toISOString();
  if (!known) return { last, before: null };
  const isNew = now.getTime() - Date.parse(known.last) > PAUSE_MS;
  return { last, before: isNew ? known.last : known.before };
}

export function readVisits(text: string | null): Visits | null {
  try {
    const { last, before } = JSON.parse(text ?? "null") as Record<string, unknown>;
    const isTime = (value: unknown): value is string => typeof value === "string" && !Number.isNaN(Date.parse(value));
    return isTime(last) && (before === null || isTime(before)) ? { last, before } : null;
  } catch {
    return null;
  }
}

const startOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();

/** How many days lie between two moments, counted in nights. */
export const nightsBetween = (from: Date, to: Date): number =>
  Math.round((startOfDay(to) - startOfDay(from)) / DAY_MS);

const CLOCK = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit" });
const WEEKDAY = new Intl.DateTimeFormat("en-GB", { weekday: "long" });
const DAY = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long" });
const DAY_AND_YEAR = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric" });

/** Such as "09:20", "yesterday", "Thursday" or "4 December": to stand after "since". */
export function sinceText(moment: Date, now: Date): string {
  const nights = nightsBetween(moment, now);
  if (nights === 0) return CLOCK.format(moment);
  if (nights === 1) return "yesterday";
  return nights < 7 ? WEEKDAY.format(moment) : dayText(moment, now);
}

/** Such as "today", "yesterday" or "4 December". */
export function dayText(moment: Date, now: Date): string {
  const nights = nightsBetween(moment, now);
  if (nights === 0) return "today";
  if (nights === 1) return "yesterday";
  return (moment.getFullYear() === now.getFullYear() ? DAY : DAY_AND_YEAR).format(moment);
}
