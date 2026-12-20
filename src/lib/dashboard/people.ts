import type { Platform, Status, Tester } from "../testers";

/** The way of a person through the test, in the order in which it goes. */
export const STATIONS: { status: Status; name: string }[] = [
  { status: "new", name: "Waiting" },
  { status: "invited", name: "Invited" },
  { status: "joined", name: "Joined" },
];

/** So many people on Android have to be in the test for 14 days before Google opens its store for the app. */
export const GOAL = 12;
export const GOAL_DAYS = 14;

/** How far the test is on the way to the store. */
export function goalText(joined: number): string {
  if (joined >= GOAL) return `All ${GOAL} on Android are in. After ${GOAL_DAYS} days with them, Google lets the app into its store.`;
  const are = joined === 0 ? "None" : String(joined);
  return `${are} of ${GOAL} on Android ${joined === 1 ? "is" : "are"} in. Google wants ${GOAL} for ${GOAL_DAYS} days before the app can go public.`;
}

export const PHONES: Record<Platform, string> = { android: "Android", iphone: "iPhone" };

export const at = (testers: readonly Tester[], status: Status, platform?: Platform): Tester[] =>
  testers.filter((tester) => tester.status === status && (!platform || tester.platform === platform));

/** Whether somebody signed up after the last visit. The first time nobody is new. */
export const isSince = ({ createdAt }: Tester, before: Date | null): boolean =>
  before !== null && new Date(createdAt) > before;

export const withStatus = (testers: readonly Tester[], ids: ReadonlySet<string>, status: Status): Tester[] =>
  testers.map((tester) => (ids.has(tester.id) ? { ...tester, status } : tester));

/** "1 person", "12 people" */
export const several = (count: number, one: string, more: string): string =>
  `${count.toLocaleString("en-US")} ${count === 1 ? one : more}`;
