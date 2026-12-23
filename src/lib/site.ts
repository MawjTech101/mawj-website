import type { SharedContent } from "@/content/shared";

export const SITE_URL = "https://www.mawjtech.com";
export const NATIVE_URL = "https://native.mawjtech.com";
export const SNOWLEX_URL = "https://snowlex.eu";
export const EMAIL = "support@mawjtech.com";

/** The pages in the menu. Their names are in content/shared.ts. */
export const NAV: { path: string; name: keyof SharedContent["menu"] }[] = [
  { path: "/plantai", name: "plantai" },
  { path: "/native", name: "native" },
  { path: "/services", name: "services" },
  { path: "/about", name: "about" },
  { path: "/contact", name: "contact" },
];

/** Stands in the menu and in the footer as soon as a post is online. */
export const BLOG_NAV: (typeof NAV)[number] = { path: "/blog", name: "blog" };

export const LEGAL_NAV: { path: string; name: keyof SharedContent["legal"] }[] = [
  { path: "/plantai/support", name: "help" },
  { path: "/plantai/privacy", name: "privacy" },
  { path: "/plantai/terms", name: "terms" },
  { path: "/plantai/delete-account", name: "deleteAccount" },
];

export function mailto(subject?: string): string {
  return subject ? `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}` : `mailto:${EMAIL}`;
}

/** The sign-up for the test, for links from elsewhere. */
export const JOIN_PAGE = `${SITE_URL}/plantai/test`;
