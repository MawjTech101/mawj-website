import { dateOf, listOf, numberOf, objectOf, orNull, textOf } from "../reading.ts";
import { type Json, oddAnswer, type Server } from "../server.ts";

const FUNCTION = "dashboard-stats";

/** Numbers, and when the server has read them. */
export interface Reading<T> {
  answer: T;
  readAt: Date;
}

/** A service whose key is missing on the server. */
export interface NotConnected {
  isNotConnected: true;
}

/** One number of what the app has done so far. */
export interface Milestone {
  what: string;
  total: number;
  last30Days: number;
  /** The total, rounded down by the server: what the app and the line show. */
  shownAs: number;
  isShown: boolean;
}

const NUMBERS = {
  people: ["guests", "accounts", "new"],
  plans: ["free", "trial", "subscription", "gift", "test"],
  month: ["identified", "diagnosed", "answers"],
  free_scans: ["today", "warning", "stop"],
} as const;
const SINGLE_NUMBERS = ["plants", "photos", "refused_photos_today", "reports"] as const;

type Groups = typeof NUMBERS;

/** Our own counts, as the server names them. */
export type Numbers = { [Group in keyof Groups]: Record<Groups[Group][number], number> } & Record<
  (typeof SINGLE_NUMBERS)[number],
  number
>;

/** From RevenueCat. Null: it did not say. */
export interface Subscriptions {
  active_subscriptions: number | null;
  active_trials: number | null;
  revenue: number | null;
  mrr: number | null;
  currency: string | null;
}

/** An open problem at Sentry. Null: it did not say. */
export interface Problem {
  title: string;
  count: number | null;
  users: number | null;
  firstSeen: Date | null;
  lastSeen: Date | null;
  version: string | null;
  url: string | null;
}

export interface StatsApi {
  milestones(): Promise<Reading<Milestone[]>>;
  /** The switch "Show in the app"; gives the numbers after it. */
  show(what: string, isShown: boolean): Promise<Reading<Milestone[]>>;
  numbers(): Promise<Reading<Numbers>>;
  subscriptions(): Promise<Reading<Subscriptions> | NotConnected>;
  problems(): Promise<Reading<Problem[]> | NotConnected>;
}

export function createStatsApi(server: Server): StatsApi {
  const ask = async <T>(body: Json, read: (answer: unknown) => T) => readingOf(await server.call(FUNCTION, body), read);
  const askService = async <T>(card: string, read: (answer: unknown) => T) => {
    const given = await server.call(FUNCTION, { action: "read", card });
    const notConnected: NotConnected = { isNotConnected: true };
    return given.not_connected === true ? notConnected : readingOf(given, read);
  };
  return {
    milestones: () => ask({ action: "read", card: "milestones" }, readAll),
    show: (number, is_shown) => ask({ action: "show", number, is_shown }, readAll),
    numbers: () => ask({ action: "read", card: "numbers" }, readNumbers),
    subscriptions: () => askService("subscriptions", readSubscriptions),
    problems: () => askService("problems", readProblems),
  };
}

function readingOf<T>({ answer, read_at }: Json, read: (answer: unknown) => T): Reading<T> {
  try {
    return { answer: read(answer), readAt: dateOf(read_at) };
  } catch {
    return oddAnswer();
  }
}

const readAll = (answer: unknown): Milestone[] =>
  listOf(answer).map((item) => {
    const row = objectOf(item);
    return {
      what: textOf(row.what),
      total: numberOf(row.total),
      last30Days: numberOf(row.last_30_days),
      shownAs: numberOf(row.shown_as),
      isShown: row.is_shown === true,
    };
  });

function readNumbers(answer: unknown): Numbers {
  const given = objectOf(answer);
  const only = (names: readonly string[], source: unknown) => {
    const numbers = objectOf(source);
    return names.map((name) => [name, numberOf(numbers[name])]);
  };
  const groups = Object.entries(NUMBERS).map(([group, names]) => [
    group,
    Object.fromEntries(only(names, given[group])),
  ]);
  return Object.fromEntries([...groups, ...only(SINGLE_NUMBERS, given)]);
}

function readSubscriptions(answer: unknown): Subscriptions {
  const given = objectOf(answer);
  return {
    active_subscriptions: orNull(numberOf, given.active_subscriptions),
    active_trials: orNull(numberOf, given.active_trials),
    revenue: orNull(numberOf, given.revenue),
    mrr: orNull(numberOf, given.mrr),
    currency: orNull(textOf, given.currency),
  };
}

const readProblems = (answer: unknown): Problem[] =>
  listOf(answer).map((item) => {
    const problem = objectOf(item);
    return {
      title: textOf(problem.title),
      count: orNull(numberOf, problem.count),
      users: orNull(numberOf, problem.users),
      firstSeen: orNull(dateOf, problem.first_seen),
      lastSeen: orNull(dateOf, problem.last_seen),
      version: orNull(textOf, problem.version),
      url: orNull(linkOf, problem.url),
    };
  });

/** The server has checked it. Once more, because a click follows it. */
function linkOf(value: unknown): string | null {
  const text = textOf(value);
  return /^https:\/\/([a-z0-9-]+\.)*sentry\.io\//.test(text) ? text : null;
}
