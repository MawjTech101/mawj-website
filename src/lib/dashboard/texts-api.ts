import type { Lang } from "../lang";
import { plantAi, troubleOf, type Result } from "../plantai-admin";
import { readChanges, type Changes } from "../texts";

/** The database takes at most so many in one call. */
const AT_ONCE = 200;

export interface TextChange {
  key: string;
  lang: Lang;
  /** Null: back to the original. */
  value: string | null;
}

/** What the owner has changed so far, in both languages. */
export async function loadTexts(): Promise<Result<Record<Lang, Changes>>> {
  const { data, error, status } = await plantAi().rpc("site_texts");
  if (error) return { ok: false, trouble: troubleOf(status, error.code) };
  try {
    return { ok: true, value: readChanges(data) };
  } catch {
    return { ok: false, trouble: "failed" };
  }
}

/** In parts of 200. Each part is saved whole or not at all, so a failure leaves the parts before it saved. */
export async function saveTexts(changes: readonly TextChange[]): Promise<Result<number>> {
  let saved = 0;
  for (let i = 0; i < changes.length; i += AT_ONCE) {
    const part = changes.slice(i, i + AT_ONCE);
    const { error, status } = await plantAi().rpc("save_site_texts", { p_changes: part });
    if (error) return { ok: false, trouble: troubleOf(status, error.code) };
    saved += part.length;
  }
  return { ok: true, value: saved };
}
