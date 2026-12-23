import type { Metadata } from "next";
import { LANGS, to, type Lang } from "./lang";

const SHARE = {
  mawj: { url: "/share/mawj.jpg", alt: "We make our own apps, next to a breaking wave of purple keys" },
  "plant-ai": { url: "/share/plant-ai.jpg", alt: "Plant AI: Find out what it is, then keep it alive, next to a plant made of keys" },
  native: { url: "/share/native.jpg", alt: "Native: Meals from the food sold where you live, next to a pan of shakshuka made of keys" },
} as const;

interface PageMeta {
  lang: Lang;
  /** The address without the language. */
  path: string;
  title: string;
  description: string;
  /** The title stands for itself, without "| Mawj" behind it. */
  alone?: boolean;
  /** The languages in which the page exists. In another one it shows the first of them. */
  langs?: readonly Lang[];
  article?: { date: string; author: string; picture: string; pictureAlt: string };
}

/** Title, description, the languages of the page and the picture for sharing it. */
export function pageMeta({ lang, path, title, description, alone = false, langs = LANGS, article }: PageMeta): Metadata {
  const share = path.startsWith("/plantai") ? SHARE["plant-ai"] : path === "/native" ? SHARE.native : SHARE.mawj;
  const images = article ? [{ url: article.picture, alt: article.pictureAlt }] : [{ ...share, width: 1200, height: 630 }];
  const own = langs.includes(lang) ? lang : langs[0];
  return {
    title: alone ? { absolute: title } : title,
    description,
    alternates: {
      canonical: to(own, path),
      languages: { ...Object.fromEntries(langs.map((one) => [one, to(one, path)])), "x-default": to(langs[0], path) },
    },
    openGraph: {
      ...(article ? { type: "article", publishedTime: article.date, authors: [article.author] } : { type: "website" }),
      siteName: "Mawj",
      title,
      description,
      url: to(lang, path),
      locale: lang === "ar" ? "ar" : "en_US",
      images,
    },
    twitter: { card: "summary_large_image", title, description, images },
  };
}
