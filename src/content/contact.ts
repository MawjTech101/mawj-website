import type { Both } from "@/lib/lang";

interface ContactContent {
  title: string;
  description: string;
  headline: string;
  text: string;
  help: string;
  place: string;
}

export const CONTACT: Both<ContactContent> = {
  en: {
    title: "Contact",
    description: "Write to Mawj about Plant AI, Native or the test. A person answers.",
    headline: "Write to us",
    text: "About our apps, about the test, about anything that does not work. You get an answer from a person.",
    help: "Help with Plant AI",
    place: "Istanbul, Turkey",
  },
  ar: {
    title: "تواصل",
    description: "اكتب إلى موج عن Plant AI أو Native أو الاختبار. يرد عليك إنسان.",
    headline: "اكتب إلينا",
    text: "عن تطبيقاتنا، عن الاختبار، عن أي شيء لا يعمل. يرد عليك إنسان، لا آلة.",
    help: "المساعدة في Plant AI",
    place: "إسطنبول، تركيا",
  },
};
