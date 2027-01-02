import { CONTENT, type ContentName } from "../../content/index.ts";
import type { Server } from "../dashboard/server.ts";
import type { Lang } from "../lang.ts";
import { readChanges, textsIn, type Changes } from "../texts.ts";
import { FUNCTION } from "./overview.ts";
import { Refusal } from "./posts.ts";

export const PAGES = Object.keys(CONTENT) as [ContentName, ...ContentName[]];

export interface TextChange {
  key: string;
  lang: Lang;
  /** Null: back to the original. */
  value: string | null;
}

const originals = (page: ContentName, lang: Lang) => textsIn(CONTENT[page][lang], page);

const pageOf = (key: string): ContentName | undefined => PAGES.find((page) => key.startsWith(`${page}.`));

/** The texts of one page as they are on the website now, in both languages. */
export async function loadTexts(server: Server, page: ContentName) {
  const changes: Record<Lang, Changes> = readChanges((await server.call(FUNCTION, { do: "texts" })).answer);
  const now = (lang: Lang) => new Map([...originals(page, lang)].map(([key, text]) => [key, changes[lang].get(key) ?? text]));
  const [en, ar] = [now("en"), now("ar")];
  return [...new Set([...en.keys(), ...ar.keys()])].map((key) => ({
    key,
    en: en.get(key) ?? null,
    ar: ar.get(key) ?? null,
    is_changed: changes.en.has(key) || changes.ar.has(key),
  }));
}

export async function saveTexts(server: Server, changes: readonly TextChange[]): Promise<number> {
  const unknown = changes.find(({ key, lang }) => {
    const page = pageOf(key);
    return !page || !originals(page, lang).has(key);
  });
  // The database would keep it, and nobody would ever see it.
  if (unknown) throw new Refusal(`The website has no text "${unknown.key}" in ${unknown.lang}.`);
  await server.call(FUNCTION, { do: "save_texts", args: { changes } });
  return changes.length;
}
