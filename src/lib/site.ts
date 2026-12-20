import type { Both } from "./lang";

export const SITE_URL = "https://www.mawjtech.com";
export const NATIVE_URL = "https://native.mawjtech.com";
export const EMAIL = "support@mawjtech.com";

export const NAV: { path: string; label: Both<string> }[] = [
  { path: "/plantai", label: { en: "Plant AI", ar: "Plant AI" } },
  { path: "/native", label: { en: "Native", ar: "Native" } },
  { path: "/about", label: { en: "About", ar: "من نحن" } },
  { path: "/contact", label: { en: "Contact", ar: "تواصل" } },
];

export const LEGAL_NAV: { path: string; label: Both<string> }[] = [
  { path: "/plantai/support", label: { en: "Help", ar: "المساعدة" } },
  { path: "/plantai/privacy", label: { en: "Privacy", ar: "الخصوصية" } },
  { path: "/plantai/terms", label: { en: "Terms", ar: "الشروط" } },
  { path: "/plantai/delete-account", label: { en: "Delete account", ar: "حذف الحساب" } },
];

export function mailto(subject?: string): string {
  return subject ? `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}` : `mailto:${EMAIL}`;
}

/** One subject in English, so that all mails about the test end up together. */
export const JOIN_TEST = mailto("Join the Android test");
