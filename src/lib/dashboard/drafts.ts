import type { Lang } from "../lang";
import type { Changes } from "../texts";
import type { TextChange } from "./texts-api";

/** What is written but not saved, by language and key. */
export type Drafts = ReadonlyMap<string, string>;

export const draftKey = (lang: Lang, key: string) => `${lang} ${key}`;

/** One line, as the website shows it, without spaces at its ends. */
export const tidy = (text: string) => text.replace(/\s*\n\s*/g, " ");

/** What stands on the website now: the owner's text, or the original. */
export const textNow = (saved: Changes, originals: ReadonlyMap<string, string>, key: string): string =>
  saved.get(key) ?? originals.get(key) ?? "";

/**
 * The drafts after a field was changed. A text that is the same as on the website again is no draft any more, so the
 * count of changes stays true.
 */
export function withDraft(drafts: Drafts, lang: Lang, key: string, text: string, now: string): Drafts {
  const next = new Map(drafts);
  if (text === now) next.delete(draftKey(lang, key));
  else next.set(draftKey(lang, key), text);
  return next;
}

/** What goes to the database. A text that is the original again, or empty, is sent as null: the row goes. */
export function changesOf(drafts: Drafts, originals: Record<Lang, ReadonlyMap<string, string>>): TextChange[] {
  return [...drafts].map(([id, text]) => {
    const [lang, key] = id.split(" ") as [Lang, string];
    const value = text.trim();
    return { key, lang, value: value === "" || value === originals[lang].get(key)?.trim() ? null : value };
  });
}
