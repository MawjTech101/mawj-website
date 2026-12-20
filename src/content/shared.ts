import type { Both } from "@/lib/lang";

export interface SharedContent {
  menu: { plantai: string; native: string; about: string; contact: string; blog: string };
  bar: { home: string; main: string; open: string; close: string; mail: string };
  footer: { mawj: string; app: string; mail: string; place: string };
  legal: { help: string; privacy: string; terms: string; deleteAccount: string };
}

/** What every page has: the menu above and the footer below. */
export const SHARED: Both<SharedContent> = {
  en: {
    menu: { plantai: "Plant AI", native: "Native", about: "About", contact: "Contact", blog: "Blog" },
    bar: { home: "Mawj, home", main: "Main", open: "Menu", close: "Close", mail: "Write to us" },
    footer: { mawj: "Mawj", app: "Plant AI", mail: "Write to us", place: "Istanbul, Turkey" },
    legal: { help: "Help", privacy: "Privacy", terms: "Terms", deleteAccount: "Delete account" },
  },
  ar: {
    menu: { plantai: "Plant AI", native: "Native", about: "من نحن", contact: "تواصل", blog: "المدونة" },
    bar: { home: "موج، الصفحة الرئيسية", main: "القائمة الرئيسية", open: "القائمة", close: "إغلاق", mail: "راسلنا" },
    footer: { mawj: "موج", app: "Plant AI", mail: "راسلنا", place: "إسطنبول، تركيا" },
    legal: { help: "المساعدة", privacy: "الخصوصية", terms: "الشروط", deleteAccount: "حذف الحساب" },
  },
};
