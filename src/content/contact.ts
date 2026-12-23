import type { Both } from "@/lib/lang";

interface ContactContent {
  title: string;
  description: string;
  headline: string;
  text: string;
  help: string;
}

export const CONTACT: Both<ContactContent> = {
  en: {
    title: "Contact",
    description: "Write to Mawj about something you want to build, about Plant AI, Native or the test. A person answers.",
    headline: "Write to us",
    text: "About something you want to build, about our apps or the test, about anything that does not work. You get an answer from a person.",
    help: "Help with Plant AI",
  },
  ar: {
    title: "تواصل",
    description: "اكتب إلى موج عن شيء تريد بناءه، أو عن Plant AI أو Native أو الاختبار. يرد عليك إنسان.",
    headline: "اكتب إلينا",
    text: "عن شيء تريد بناءه، عن تطبيقاتنا أو الاختبار، عن أي شيء لا يعمل. يرد عليك إنسان، لا آلة.",
    help: "المساعدة في Plant AI",
  },
};
