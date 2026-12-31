import type { Both } from "@/lib/lang";

interface LinksContent {
  title: string;
  description: string;
  headline: string;
  text: string;
  /** Shown as soon as `address` is one, see lib/links.ts. Until then the dashboard has a place for it. */
  links: { name: string; text: string; address: string }[];
  /** Always shown. One without an address is still asleep. */
  places: { name: string; address: string }[];
  /** For people who cannot see that it is asleep. */
  soon: string;
  home: string;
}

/** The page for the one link that a profile on Instagram or TikTok has room for. */
export const LINKS: Both<LinksContent> = {
  en: {
    title: "Links",
    description: "The apps of Mawj, and where to find us.",
    headline: "Mawj",
    text: "Apps with people behind them.",
    links: [
      { name: "Plant AI", text: "Names your plant from a photo", address: "/plantai" },
      { name: "Native", text: "Meals from food sold near you", address: "/native" },
      { name: "snowLEX", text: "Legal AI we worked on", address: "https://snowlex.eu" },
      { name: "About us", text: "The two people behind Mawj", address: "/about" },
      { name: "Next link", text: "What it is", address: "Not yet" },
      { name: "The link after that", text: "What it is", address: "Not yet" },
      { name: "One more link", text: "What it is", address: "Not yet" },
    ],
    places: [
      { name: "Instagram", address: "Not yet" },
      { name: "TikTok", address: "Not yet" },
      { name: "YouTube", address: "Not yet" },
      { name: "LinkedIn", address: "Not yet" },
    ],
    soon: "soon",
    home: "mawjtech.com",
  },
  ar: {
    title: "روابط",
    description: "تطبيقات موج، وأين تجدنا.",
    headline: "موج",
    text: "تطبيقات وراها ناس.",
    links: [
      { name: "Plant AI", text: "يعرف اسم نبتتك من صورة", address: "/plantai" },
      { name: "Native", text: "وجبات من الطعام القريب منك", address: "/native" },
      { name: "snowLEX", text: "ذكاء اصطناعي قانوني عملنا عليه", address: "https://snowlex.eu" },
      { name: "من نحن", text: "محمد وشام، مهندسان", address: "/about" },
      { name: "الرابط القادم", text: "ما هو", address: "ليس بعد" },
      { name: "الرابط الذي بعده", text: "ما هو", address: "ليس بعد" },
      { name: "رابط آخر", text: "ما هو", address: "ليس بعد" },
    ],
    places: [
      { name: "Instagram", address: "ليس بعد" },
      { name: "TikTok", address: "ليس بعد" },
      { name: "YouTube", address: "ليس بعد" },
      { name: "LinkedIn", address: "ليس بعد" },
    ],
    soon: "قريبًا",
    home: "mawjtech.com",
  },
};
