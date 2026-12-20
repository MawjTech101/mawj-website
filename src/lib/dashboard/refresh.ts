import { LANGS, to } from "../lang";
import { LEGAL_NAV, NAV } from "../site";

/** A little longer than the website keeps an answer of the database, see lib/website.ts. */
const LATER_MS = 61_000;

const EVERY_PAGE = ["/", ...NAV.map((item) => item.path), "/plantai/test", ...LEGAL_NAV.map((item) => item.path)];

let later: ReturnType<typeof setTimeout> | undefined;
let waiting = new Set<string>();

const visit = (path: string) => void fetch(path, { cache: "no-store", credentials: "omit" }).catch(() => {});

/**
 * Opens the changed pages in the background, now and a minute later. A page is only built anew when somebody asks for it,
 * and that visitor still gets the old one. This way it is the dashboard, and not the owner who wants to look.
 */
export function refresh(paths: readonly string[]): void {
  const addresses = paths.flatMap((path) => (path.endsWith(".xml") ? [path] : LANGS.map((lang) => to(lang, path))));
  addresses.forEach(visit);
  waiting = new Set([...waiting, ...addresses]);
  clearTimeout(later);
  later = setTimeout(() => {
    waiting.forEach(visit);
    waiting = new Set();
  }, LATER_MS);
}

/** The blog stands in the menu of every page, so all of them change with the first post and with the last one. */
export const refreshBlog = (slug: string, isMenuChanged: boolean): void =>
  refresh(["/blog", `/blog/${slug}`, "/sitemap.xml", ...(isMenuChanged ? EVERY_PAGE : [])]);
