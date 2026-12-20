import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { PLANTAI_KEY, PLANTAI_URL } from "./plantai";
import { readTesters, type Status, type Tester } from "./testers";

let client: SupabaseClient | undefined;

/**
 * Signs in to the Plant AI project, only on /admin. "implicit": the link in the mail then also works in another browser
 * than the one that asked for it, such as the one inside a mail app.
 */
export function plantAi(): SupabaseClient {
  client ??= createClient(PLANTAI_URL, PLANTAI_KEY, { auth: { flowType: "implicit" } });
  return client;
}

/** "refused": signed in, but not an admin. "signed-out": the sign-in is too old. */
export type Trouble = "refused" | "signed-out" | "failed";
export type Result<T> = { ok: true; value: T } | { ok: false; trouble: Trouble };

/** What Postgres answers to somebody who may not do this. */
const INSUFFICIENT_PRIVILEGE = "42501";

function troubleOf(status: number, code: string): Trouble {
  if (status === 401) return "signed-out";
  return code === INSUFFICIENT_PRIVILEGE ? "refused" : "failed";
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

/** The value is false when somebody else has deleted the entry in the meantime. */
async function change(name: string, args: Record<string, string>): Promise<Result<boolean>> {
  const { data, error, status } = await plantAi().rpc(name, args);
  if (error) return { ok: false, trouble: troubleOf(status, error.code) };
  return { ok: true, value: data === true };
}

export const setStatus = (id: string, status: Status) => change("set_test_signup", { p_id: id, p_status: status });
export const deleteTester = (id: string) => change("delete_test_signup", { p_id: id });
