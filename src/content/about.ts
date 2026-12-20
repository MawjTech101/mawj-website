import type { Both } from "@/lib/lang";

interface AboutContent {
  title: string;
  description: string;
  headline: { before: string; accent: string };
  intro: string;
  people: { name: string; role: string; text: string; photo: string; alt: string }[];
  facts: { title: string; text: string }[];
  built: string;
  end: { title: string; text: string; action: string };
}

export const ABOUT: Both<AboutContent> = {
  en: {
    title: "About",
    description: "Mawj is Mohammad Soqar and Sham Alahmad, two engineers in Istanbul who make their own apps.",
    headline: { before: "Mawj is", accent: "the two of us" },
    intro: "We decide what to make, and we make it ourselves: from the first drawing to the answer when you write to us.",
    people: [
      {
        name: "Mohammad Soqar",
        role: "Co-founder and lead engineer",
        text: "Builds the apps, for phones and for the web, and designs how they look and work.",
        photo: "/about/mohammad-soqar.webp",
        alt: "Mohammad Soqar, smiling, in front of a window with a pattern of sky",
      },
      {
        name: "Sham Alahmad",
        role: "Co-founder and AI engineer",
        text: "A computer engineer. Takes care of everything in our apps that has to do with AI.",
        photo: "/about/sham-alahmad.webp",
        alt: "Sham Alahmad, smiling, in a bright hall",
      },
    ],
    facts: [
      { title: "Since 2026", text: "That is when we founded Mawj." },
      { title: "In Istanbul", text: "This is where we work." },
      { title: "موج", text: "Our name in Arabic. It means waves." },
    ],
    built: "Plant AI is built with",
    end: { title: "Say hello", text: "We read every mail.", action: "Write to us" },
  },
  ar: {
    title: "من نحن",
    description: "موج هي محمد صقر وشام الأحمد، مهندسان في إسطنبول يصنعان تطبيقاتهما بأنفسهما.",
    headline: { before: "موج هي", accent: "نحن الاثنان" },
    intro: "نقرر ما نصنعه ونصنعه بأنفسنا: من أول رسمة إلى الرد حين تكتب إلينا.",
    people: [
      {
        name: "محمد صقر",
        role: "شريك مؤسس ومهندس رئيسي",
        text: "يبني التطبيقات للهاتف والويب، ويصمم شكلها وطريقة عملها.",
        photo: "/about/mohammad-soqar.webp",
        alt: "محمد صقر مبتسمًا أمام نافذة عليها رسم للسماء",
      },
      {
        name: "شام الأحمد",
        role: "شريكة مؤسسة ومهندسة ذكاء اصطناعي",
        text: "مهندسة حاسوب، تتولى كل ما يتعلق بالذكاء الاصطناعي في تطبيقاتنا.",
        photo: "/about/sham-alahmad.webp",
        alt: "شام الأحمد مبتسمة في بهو مضيء",
      },
    ],
    facts: [
      { title: "منذ 2026", text: "في هذا العام أسسنا موج." },
      { title: "في إسطنبول", text: "هنا نعمل." },
      { title: "Mawj", text: "هكذا نكتب اسمنا بالحروف اللاتينية." },
    ],
    built: "بنينا Plant AI باستخدام",
    end: { title: "راسلنا", text: "نقرأ كل رسالة.", action: "اكتب إلينا" },
  },
};
