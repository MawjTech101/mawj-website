import type { MetadataRoute } from "next";
import { readPosts } from "@/lib/blog";
import { LANGS, to } from "@/lib/lang";
import { LEGAL_NAV, NAV, SITE_URL } from "@/lib/site";

const POSTS = readPosts().map((post) => `/blog/${post.slug}`);
const PATHS = [
  "/",
  ...NAV.map((item) => item.path),
  ...(POSTS.length > 0 ? ["/blog", ...POSTS] : []),
  "/plantai/test",
  ...LEGAL_NAV.map((item) => item.path),
];

const address = (path: string) => (path === "/" ? SITE_URL : `${SITE_URL}${path}`);

export default function sitemap(): MetadataRoute.Sitemap {
  return PATHS.flatMap((path) =>
    LANGS.map((lang) => ({
      url: address(to(lang, path)),
      alternates: { languages: { en: address(to("en", path)), ar: address(to("ar", path)) } },
    })),
  );
}
