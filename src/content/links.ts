import type { Both } from "@/lib/lang";

interface LinksContent {
  title: string;
  description: string;
  headline: string;
  text: string;
  /** Shown as soon as `address` is one, see lib/links.ts. Until then the dashboard has a place for it. */
  apps: { name: string; text: string; address: string }[];
  places: { name: string; address: string }[];
}

/** The page for the one link that a profile on Instagram or TikTok has room for. */
export const LINKS: Both<LinksContent> = {
  en: {
    title: "Links",
    description: "The apps of Mawj, and where to find us.",
    headline: "Our apps",
    text: "Made by Mohammad and Sham, two engineers in Istanbul.",
    apps: [
      { name: "Plant AI", text: "Names your plant and reminds you to water it", address: "/plantai" },
      { name: "Next app", text: "What it does", address: "Not yet" },
      { name: "The app after that", text: "What it does", address: "Not yet" },
    ],
    places: [
      { name: "Instagram", address: "Not yet" },
      { name: "TikTok", address: "Not yet" },
      { name: "YouTube", address: "Not yet" },
      { name: "LinkedIn", address: "Not yet" },
    ],
  },
  ar: {
    title: "روابط",
    description: "تطبيقات موج، وأين تجدنا.",
    headline: "تطبيقاتنا",
    text: "من صنع محمد وشام، مهندسين في إسطنبول.",
    apps: [
      { name: "Plant AI", text: "يسمّي نبتتك ويذكّرك بسقيها", address: "/plantai" },
      { name: "التطبيق القادم", text: "ماذا يفعل", address: "ليس بعد" },
      { name: "التطبيق الذي بعده", text: "ماذا يفعل", address: "ليس بعد" },
    ],
    places: [
      { name: "Instagram", address: "ليس بعد" },
      { name: "TikTok", address: "ليس بعد" },
      { name: "YouTube", address: "ليس بعد" },
      { name: "LinkedIn", address: "ليس بعد" },
    ],
  },
};
