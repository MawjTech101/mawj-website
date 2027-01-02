import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { readArrivals, type Arrivals } from "./dashboard/overview/arrivals";
import { ASKED_DAYS, readDays, type Days } from "./dashboard/overview/days";
import { ServerError } from "./dashboard/server";
import { PLANTAI_KEY, PLANTAI_URL } from "./plantai";
import { readTesters, type Status, type Tester } from "./testers";

/** Where the browser keeps the session. The name is the one that Supabase gives by itself. */
const SESSION = `sb-${new URL(PLANTAI_URL).hostname.split(".")[0]}-auth-token`;

let client: SupabaseClient | undefined;

/** Signs in to the Plant AI project, only on /admin. */
export function plantAi(): SupabaseClient {
  client ??= createClient(PLANTAI_URL, PLANTAI_KEY, { auth: { storageKey: SESSION } });
  return client;
}

/** Only this device: the owner may be signed in on the phone as well. Without an answer the session still goes from here. */
export async function signOut(): Promise<void> {
  const { error } = await plantAi().auth.signOut({ scope: "local" });
  if (error) localStorage.removeItem(SESSION);
}

/** "refused": signed in, but not an admin. "signed-out": the sign-in is too old. */
export type Trouble = "refused" | "signed-out" | "failed";
export type Result<T> = { ok: true; value: T } | { ok: false; trouble: Trouble };

/** What Postgres answers to somebody who may not do this. */
const INSUFFICIENT_PRIVILEGE = "42501";

export function troubleOf(status: number, code: string): Trouble {
  if (status === 401) return "signed-out";
  return code === INSUFFICIENT_PRIVILEGE ? "refused" : "failed";
}

/** Whether the database knows this account as an admin. It asks for the list of testers, without a single entry. */
export async function checkAdmin(): Promise<Result<true>> {
  const { error, status } = await plantAi().rpc("test_signups", { p_app: "plant-ai" }).limit(0);
  return error ? { ok: false, trouble: troubleOf(status, error.code) } : { ok: true, value: true };
}

/** The database hands out a long list in parts. It also says how many entries there are, so that none is missed. */
export async function loadTesters(): Promise<Result<Tester[]>> {
  let testers: Tester[] = [];
  for (;;) {
    const { data, error, count, status } = await plantAi()
      .rpc("test_signups", { p_app: "plant-ai" }, { count: "exact" })
      .range(testers.length, testers.length + 999);
    if (error) return { ok: false, trouble: troubleOf(status, error.code) };
    try {
      const part = readTesters(data);
      testers = [...testers, ...part];
      if (part.length === 0 || testers.length >= (count ?? 0)) return { ok: true, value: testers };
    } catch {
      return { ok: false, trouble: "failed" };
    }
  }
}

/** What PostgREST answers when the database does not have this function yet. */
const NO_SUCH_FUNCTION = "PGRST202";

/** Numbers of the overview that the database gives by itself. Throws, as the others do. */
async function numbersOf<T>(name: string, args: Record<string, number>, read: (data: unknown) => T): Promise<{ answer: T; readAt: Date }> {
  const { data, error, status } = await plantAi().rpc(name, args);
  if (error) throw new ServerError(status === 401 ? "unauthenticated" : error.code === NO_SUCH_FUNCTION ? "not_online" : `http_${status}`);
  return { answer: read(data), readAt: new Date() };
}

/** What happened on each day. */
export const loadDays = (): Promise<{ answer: Days; readAt: Date }> => numbersOf("overview_days", { p_days: ASKED_DAYS }, readDays);

/** Which of our links people came by in the last days. */
export const loadArrivals = (days: number): Promise<{ answer: Arrivals[]; readAt: Date }> =>
  numbersOf("website_arrivals", { p_days: days }, readArrivals);

/** The value is false when somebody else has deleted the entry in the meantime. */
async function change(name: string, args: Record<string, string>): Promise<Result<boolean>> {
  const { data, error, status } = await plantAi().rpc(name, args);
  if (error) return { ok: false, trouble: troubleOf(status, error.code) };
  return { ok: true, value: data === true };
}

export const setStatus = (id: string, status: Status) => change("set_test_signup", { p_id: id, p_status: status });
export const deleteTester = (id: string) => change("delete_test_signup", { p_id: id });
