import type { Lang } from "./lang";
import type { Platform } from "./testers";

/**
 * The list of testers lies in the database of Plant AI. Both values are public, every copy of the app has them too: they
 * open only what the database lets everybody do. Another project can be set in the environment.
 */
export const PLANTAI_URL = process.env.NEXT_PUBLIC_PLANTAI_SUPABASE_URL || "https://pvhfcoaqkkwbriprwkaz.supabase.co";
export const PLANTAI_KEY = process.env.NEXT_PUBLIC_PLANTAI_SUPABASE_ANON_KEY || "sb_publishable_mIgUDyUzNarNxhOZzOyCQg_yPkWISXV";

const PATIENCE_MS = 15_000;
const ANSWERS = ["ok", "invalid", "busy"] as const;

/** "failed": no answer, or one that we do not know. */
export type JoinAnswer = (typeof ANSWERS)[number] | "failed";

/** Puts somebody on the list. The database checks everything again and does not tell who was there before. */
export async function joinTest(entry: { platform: Platform; email: string; lang: Lang }): Promise<JoinAnswer> {
  try {
    const response = await fetch(`${PLANTAI_URL}/rest/v1/rpc/join_test`, {
      method: "POST",
      headers: { apikey: PLANTAI_KEY, "content-type": "application/json" },
      body: JSON.stringify({ p_app: "plant-ai", p_platform: entry.platform, p_email: entry.email, p_lang: entry.lang }),
      signal: AbortSignal.timeout(PATIENCE_MS),
    });
    if (!response.ok) return "failed";
    const answer: unknown = await response.json();
    return ANSWERS.find((known) => known === answer) ?? "failed";
  } catch {
    return "failed";
  }
}
