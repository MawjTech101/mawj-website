import type { Lang } from "./lang.ts";

/** What the owner has changed in one language: the key of a text and the new one. */
export type Changes = ReadonlyMap<string, string>;

/** Names in src/content that hold no text for people, such as the file of a photo. */
const NO_TEXT = new Set(["scene", "photo"]);

/** Such as "home.plant.steps.0.name". */
const keyOf = (path: string, name: string | number) => `${path}.${name}`;

/**
 * The content of a page with the owner's changes in it. The originals in src/content say which texts there are: a change
 * with an unknown key is never looked at.
 */
export function withChanges<T>(original: T, path: string, changes: Changes): T {
  if (changes.size === 0) return original;
  if (typeof original === "string") return (changes.get(path)?.trim() ? changes.get(path) : original) as T;
  if (Array.isArray(original)) return original.map((item, i) => withChanges(item, keyOf(path, i), changes)) as T;
  if (typeof original !== "object" || original === null) return original;
  return Object.fromEntries(
    Object.entries(original).map(([name, value]) => [
      name,
      NO_TEXT.has(name) ? value : withChanges(value, keyOf(path, name), changes),
    ]),
  ) as T;
}

/** Every text in the content of a page, by its key. */
export function textsIn(content: unknown, path: string): Map<string, string> {
  if (typeof content === "string") return new Map([[path, content]]);
  if (typeof content !== "object" || content === null) return new Map();
  const parts = Array.isArray(content) ? [...content.entries()] : Object.entries(content).filter(([name]) => !NO_TEXT.has(name));
  return new Map(parts.flatMap(([name, value]) => [...textsIn(value, keyOf(path, name))]));
}

/** The rows of the database function site_texts. A row that makes no sense is left out. */
export function readChanges(rows: unknown): Record<Lang, Changes> {
  if (!Array.isArray(rows)) throw new Error("The texts are not a list");
  const given = rows.filter(
    (row): row is { key: string; lang: string; value: string } => typeof row?.key === "string" && typeof row.value === "string",
  );
  const of = (lang: Lang) => new Map(given.filter((row) => row.lang === lang).map(({ key, value }) => [key, value]));
  return { en: of("en"), ar: of("ar") };
}
