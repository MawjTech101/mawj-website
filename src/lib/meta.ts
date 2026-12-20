import type { Metadata } from "next";
import { to, type Lang } from "./lang";

const SHARE = {
  mawj: { url: "/share/mawj.jpg", alt: "We make our own apps, above a purple wave" },
  "plant-ai": { url: "/share/plant-ai.jpg", alt: "Plant AI: Find out what it is, then keep it alive" },
  native: { url: "/share/native.jpg", alt: "Native: Meals from the food sold where you live" },
} as const;

interface PageMeta {
  lang: Lang;
  /** The address without the language. */
  path: string;
  title: string;
  description: string;
  /** The title stands for itself, without "| Mawj" behind it. */
  alone?: boolean;
}

/** Title, description, both languages of the page and the picture for sharing it. */
export function pageMeta({ lang, path, title, description, alone = false }: PageMeta): Metadata {
  const share = path.startsWith("/plantai") ? SHARE["plant-ai"] : path === "/native" ? SHARE.native : SHARE.mawj;
  const images = [{ ...share, width: 1200, height: 630 }];
  return {
    title: alone ? { absolute: title } : title,
    description,
    alternates: {
      canonical: to(lang, path),
      languages: { en: to("en", path), ar: to("ar", path), "x-default": to("en", path) },
    },
    openGraph: {
      type: "website",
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
