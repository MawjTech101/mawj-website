import type { Both } from "@/lib/lang";

interface HomeContent {
  title: string;
  description: string;
  opening: string;
  headline: { before: string; accent: string; after: string };
  below: string;
  toApps: string;
  /** Lights up word by word with the scroll. */
  statement: string[];
  plant: {
    question: string;
    /** "premium" marks what is part of Premium in the app. */
    steps: { name: string; text: string; premium?: boolean; alt: string }[];
    premium: string;
    leafAlt: string;
    more: string;
    status: string;
  };
  native: {
    steps: { name: string; text: string; alt: string }[];
    swap: { from: string; becomes: string; to: string };
    note: string;
    more: string;
  };
  steps: string;
  end: { text: string; action: string };
}

export const HOME: Both<HomeContent> = {
  en: {
    title: "Mawj, a small studio in Istanbul that makes its own apps",
    description: "Two engineers and their own apps: Plant AI, which is about to start its Android test, and Native.",
    opening: "Every wave starts small.",
    headline: { before: "We make", accent: "our own", after: "apps" },
    below: "Two people in Istanbul. Two apps.",
    toApps: "See the apps",
    steps: "Steps",
    statement: [
      "Mawj is Arabic for wave.",
      "We are Mohammad and Sham, two engineers in Istanbul.",
      "We think up our apps, draw them, build them, and answer the mail.",
      "These are the first two.",
    ],
    plant: {
      question: "What plant is this?",
      steps: [
        { name: "Name", text: "Take a photo, and Plant AI tells you its name.", alt: "A photo of striped leaves with a marker, 94% match, and the list of plants it could be: peacock plant, rattlesnake plant, zebra plant" },
        { name: "Water", text: "It plans the watering and reminds you on the day.", alt: "A peace lily in a pot with the task Water Lily and a Done button, two more plants to water, and a reminder" },
        { name: "Diagnose", text: "It finds out what is wrong with a sick plant.", premium: true, alt: "A yellow leaf with a marker, 72% likely, and four steps to fix it" },
        { name: "Ask", text: "And Plant Doctor answers your questions about it.", premium: true, alt: "A peace lily, the question why its leaf edges are brown, and the answer of Plant Doctor" },
      ],
      premium: "Part of Premium",
      leafAlt: "Striped leaves of a peacock plant",
      more: "More about Plant AI",
      status: "The app is finished. The Android test is about to start, iPhone comes after it.",
    },
    native: {
      steps: [
        {
          name: "Plan",
          text: "Native plans your day with the food sold where you live.",
          alt: "A pan of shakshuka, and the breakfast in Native: shakshuka and flatbread, 445 kcal",
        },
        {
          name: "Swap",
          text: "What your market does not sell, it swaps.",
          alt: "A plate of quinoa turns into a plate of bulgur",
        },
        {
          name: "Log",
          text: "Write what you ate in your own words, and it is counted.",
          alt: "A bowl of lentil soup, and the field in Native to write down a meal in your own words",
        },
      ],
      swap: { from: "quinoa", becomes: "becomes", to: "bulgur" },
      note: "Not out yet. It starts in Türkiye.",
      more: "More about Native",
    },
    end: {
      text: "Ours starts with a test. Plant AI is looking for its first people with an Android phone.",
      action: "Join the Android test",
    },
  },
  ar: {
    title: "موج، استوديو صغير في إسطنبول يصنع تطبيقاته بنفسه",
    description: "مهندسان وتطبيقاتهما: Plant AI الذي يبدأ اختباره على أندرويد قريبًا، وNative.",
    opening: "كل موجة تبدأ صغيرة.",
    headline: { before: "نصنع", accent: "تطبيقاتنا", after: "بأنفسنا" },
    below: "شخصان في إسطنبول. تطبيقان.",
    toApps: "شاهد التطبيقين",
    steps: "الخطوات",
    statement: [
      "اسمنا موج.",
      "نحن محمد وشام، مهندسان في إسطنبول.",
      "نفكر في تطبيقاتنا ونرسمها ونبنيها، ونرد على رسائلكم بأنفسنا.",
      "وهذان أول تطبيقين.",
    ],
    plant: {
      question: "ما هذه النبتة؟",
      steps: [
        { name: "الاسم", text: "صوّرها، فيخبرك Plant AI باسمها.", alt: "صورة أوراق مخططة وعليها علامة تطابق 94%، مع قائمة النباتات المحتملة" },
        { name: "السقي", text: "يضع خطة للسقي ويذكّرك في يومه.", alt: "زنبق السلام في أصيص مع مهمة السقي، ونبتتان أخريان، وتذكير" },
        { name: "التشخيص", text: "يعرف ما أصاب النبتة المريضة.", premium: true, alt: "ورقة صفراء عليها علامة احتمال 72%، مع أربع خطوات للعلاج" },
        { name: "السؤال", text: "ويجيب Plant Doctor عن أسئلتك عنها.", premium: true, alt: "زنبق السلام، وسؤال عن سبب اسمرار أطراف أوراقه، وجواب Plant Doctor" },
      ],
      premium: "ضمن Premium",
      leafAlt: "أوراق مخططة لنبتة الطاووس",
      more: "المزيد عن Plant AI",
      status: "التطبيق جاهز. يبدأ اختباره على أندرويد قريبًا، ثم يأتي دور iPhone.",
    },
    native: {
      steps: [
        {
          name: "الخطة",
          text: "‏Native يخطط يومك من الطعام الذي يباع حيث تعيش.",
          alt: "مقلاة شكشوكة، وفطور اليوم في Native: شكشوكة وخبز، 445 سعرة",
        },
        {
          name: "البديل",
          text: "وما لا يباع في سوقك، يجد له بديلًا.",
          alt: "طبق من الكينوا يتحول إلى طبق من البرغل",
        },
        {
          name: "التسجيل",
          text: "اكتب ما أكلته بكلماتك، فيحسبه.",
          alt: "صحن شوربة عدس، وحقل في Native لكتابة الوجبة بكلماتك",
        },
      ],
      swap: { from: "الكينوا", becomes: "يصبح", to: "البرغل" },
      note: "لم يصدر بعد، ويبدأ من تركيا.",
      more: "المزيد عن Native",
    },
    end: {
      text: "وموجتنا تبدأ باختبار: يبحث Plant AI عن أول من يجربه على هاتف أندرويد.",
      action: "انضم إلى اختبار أندرويد",
    },
  },
};
