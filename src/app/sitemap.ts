import type { MetadataRoute } from "next";
import { LANGS, to, type Lang } from "@/lib/lang";
import { LEGAL_NAV, NAV, SITE_URL } from "@/lib/site";
import { sitePosts } from "@/lib/website";

const PATHS = ["/", ...NAV.map((item) => item.path), "/plantai/test", "/links", ...LEGAL_NAV.map((item) => item.path)];

const address = (path: string) => (path === "/" ? SITE_URL : `${SITE_URL}${path}`);

const entries = (path: string, langs: readonly Lang[] = LANGS): MetadataRoute.Sitemap =>
  langs.map((lang) => ({
    url: address(to(lang, path)),
    alternates: { languages: Object.fromEntries(langs.map((one) => [one, address(to(one, path))])) },
  }));

/** Posts stand here in the languages in which they were written. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await sitePosts();
  const slugs = [...new Set(posts.map(({ slug }) => slug))];
  return [
    ...PATHS.flatMap((path) => entries(path)),
    ...(posts.length > 0 ? entries("/blog") : []),
    ...slugs.flatMap((slug) =>
      entries(`/blog/${slug}`, LANGS.filter((lang) => posts.some((post) => post.slug === slug && post.lang === lang))),
    ),
  ];
}
