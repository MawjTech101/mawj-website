export const LANGS = ["en", "ar"] as const;
export type Lang = (typeof LANGS)[number];

/** The same content in both languages. */
export type Both<T> = Record<Lang, T>;

export function isLang(value: string): value is Lang {
  return (LANGS as readonly string[]).includes(value);
}

export function dirOf(lang: Lang): "ltr" | "rtl" {
  return lang === "ar" ? "rtl" : "ltr";
}

/** The address of a page in a language: English has no prefix, Arabic lives under /ar. */
export function to(lang: Lang, path: string): string {
  if (lang === "en") return path;
  return path === "/" ? "/ar" : `/ar${path}`;
}

/** The page without its language, "/ar/about" and "/about" are both "/about". */
export function withoutLang(pathname: string): string {
  const rest = pathname.replace(/^\/(en|ar)(?=\/|$)/, "");
  return rest === "" ? "/" : rest;
}
