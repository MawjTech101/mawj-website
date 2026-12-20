/** The people who want to test an app, as the functions in the Plant AI database know them. */
export const PLATFORMS = ["android", "iphone"] as const;
export type Platform = (typeof PLATFORMS)[number];

export const STATUSES = ["new", "invited", "joined"] as const;
export type Status = (typeof STATUSES)[number];

export interface Tester {
  id: string;
  platform: Platform;
  email: string;
  language: string;
  status: Status;
  /** ISO 8601 */
  createdAt: string;
}

const isOneOf = <T extends string>(list: readonly T[], value: unknown): value is T =>
  (list as readonly unknown[]).includes(value);

/** Catches slips while typing. What the database allows is stricter, and it has the last word. */
export function isAddress(text: string): boolean {
  return text.length <= 254 && /^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@,;<>".]{2,}$/.test(text);
}

function readTester(row: unknown): Tester {
  const { id, platform, email, language, status, created_at: createdAt } = (row ?? {}) as Record<string, unknown>;
  if (
    typeof id !== "string" ||
    typeof email !== "string" ||
    typeof language !== "string" ||
    typeof createdAt !== "string" ||
    Number.isNaN(Date.parse(createdAt)) ||
    !isOneOf(PLATFORMS, platform) ||
    !isOneOf(STATUSES, status)
  ) {
    throw new Error("The list has an entry that this page cannot read");
  }
  return { id, platform, email, language, status, createdAt };
}

/** The rows of the database function test_signups. One that cannot be read stops the list, so that nobody is left out unseen. */
export function readTesters(rows: unknown): Tester[] {
  if (!Array.isArray(rows)) throw new Error("The list is not a list");
  return rows.map(readTester);
}

/** The way the Play Console takes a list of testers. */
export function toAddresses(testers: Tester[]): string {
  return testers.map(({ email }) => email).join(",");
}

/** A spreadsheet would calculate a cell that starts with one of these signs. */
const cell = (value: string) => `"${(/^[=+\-@\t\r]/.test(value) ? `'${value}` : value).replaceAll('"', '""')}"`;

export function toCsv(testers: Tester[]): string {
  const rows = testers.map((t) => [t.email, t.platform, t.language, t.status, t.createdAt.slice(0, 10)]);
  return [["email", "phone", "language", "status", "signed up on"], ...rows].map((row) => row.map(cell).join(",")).join("\r\n");
}
