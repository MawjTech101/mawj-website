import { dayText } from "../offers/texts.ts";
import { ServerError } from "../server.ts";
import { unreachableText } from "../words.ts";
import type { Milestone, Problem } from "./stats-api.ts";

/** Below this a number can do more harm than good. */
const SMALL = 1000;

const NUMBER = new Intl.NumberFormat("en-US");

/** `12,437` */
export const numberText = (value: number | null): string => (value === null ? "Not known" : NUMBER.format(value));

/** `$2,101`: the cents would only be in the way. */
export const amountText = (value: number | null, currency: string | null): string =>
  value === null || currency === null
    ? numberText(value)
    : new Intl.NumberFormat("en-US", {
        style: "currency",
        currency,
        maximumFractionDigits: 0,
      }).format(value);

/** The name of each number, and the line to show to others. */
const MILESTONES: Record<
  string,
  {
    label: string;
    line: (number: string, appName: string) => string;
    /** What the owner should know about how it is counted. */
    note?: string;
  }
> = {
  plants_identified: {
    label: "Plants identified",
    line: (number, app) => `${number} plants identified with ${app}`,
  },
  plants_saved: {
    label: "Plants added",
    line: (number, app) => `${number} plants added to ${app}`,
  },
  problems_found: {
    label: "Problems found",
    line: (number, app) => `${number} plant problems found with ${app}`,
  },
  doctor_answers: {
    label: "Answers of Plant Doctor",
    line: (number, app) => `${number} plant questions answered with ${app}`,
  },
  people: {
    label: "People",
    line: (number, app) => `${number} people have used ${app}`,
    note: "Somebody who installs the app again as a guest counts again.",
  },
};

/** Null for a number that this page does not know. */
export const milestoneLabel = (what: string): string | null => MILESTONES[what]?.label ?? null;

export const milestoneNote = (what: string): string | null => MILESTONES[what]?.note ?? null;

/** Null when there is nothing to tell yet. */
export const copyLine = ({ what, shownAs }: Milestone, appName: string): string | null =>
  shownAs === 0 ? null : (MILESTONES[what]?.line(numberText(shownAs), appName) ?? null);

/** What to think of before the number is switched on. */
export function switchNote({ total, shownAs }: Milestone): string | null {
  if (shownAs === 0) return "The app shows it from 10 on.";
  return total < SMALL ? "Small numbers can look weak." : null;
}

/** A switch that did not turn. Without a clear answer it may have. */
export const switchProblem = (error: unknown): string =>
  error instanceof ServerError && error.mayHaveWorked
    ? "No clear answer from the server. Reload the page to see whether it is on."
    : "Could not change it. Try again.";

/** What is known about a problem, in up to three lines. */
export function problemFacts({ count, users, firstSeen, lastSeen, version }: Problem): string[] {
  const often = count === null ? null : count === 1 ? "Once" : `${numberText(count)} times`;
  // Our reports name nobody. Then Sentry counts no users, which is not "none".
  const whom = users ? `${numberText(users)} ${users === 1 ? "user" : "users"}` : null;
  const first = firstSeen && `first ${dayText(firstSeen)}`;
  const last = lastSeen && `last ${dayText(lastSeen)}`;
  return [[often, whom], [first, last], [version && `version ${version}`]]
    .map((parts) => parts.filter((part) => part !== null).join(", "))
    .filter((line) => line !== "")
    .map((line) => line[0].toUpperCase() + line.slice(1));
}

export type Service = "RevenueCat" | "Sentry";

const KEY_REFUSED: Record<Service, string> = {
  RevenueCat: "RevenueCat does not accept the key. It needs the permission charts_metrics:overview:read.",
  Sentry: "Sentry does not accept the token. It needs the permission event:read.",
};
const NOT_FOUND: Record<Service, string> = {
  RevenueCat: "RevenueCat does not know the project. Check REVENUECAT_PROJECT_ID.",
  Sentry: "Sentry does not know the project.",
};

/** Why a card has no numbers. */
export function statsProblem(error: unknown, service?: Service): string {
  const code = error instanceof ServerError ? error.code : "";
  if (code === "unreachable") return unreachableText;
  if (!service) return "Could not load these numbers.";
  if (code === "key_refused") return KEY_REFUSED[service];
  if (code === "upstream_not_found") return NOT_FOUND[service];
  return `${service} gave no answer that helps.`;
}
