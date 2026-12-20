import type { Both } from "@/lib/lang";

interface HomeContent {
  title: string;
  description: string;
  opening: string;
  headline: { before: string; accent: string; after: string };
  below: string;
  /** Lights up word by word with the scroll. */
  statement: string[];
  plant: {
    question: string;
    /** "premium" marks what is part of Premium in the app. */
    steps: { text: string; premium?: boolean; alt: string }[];
    premium: string;
    leafAlt: string;
    more: string;
    status: string;
  };
  native: {
    headline: string;
    swaps: { from: string; to: string }[];
    swapWord: string;
    note: string;
    more: string;
    previewAlt: string;
  };
  end: { text: string; action: string };
}

export const HOME: Both<HomeContent> = {
  en: {
    title: "Mawj, a small studio in Istanbul that makes its own apps",
    description: "Two engineers and their own apps: Plant AI, which is about to start its Android test, and Native.",
    opening: "Every wave starts small.",
    headline: { before: "We make", accent: "our own", after: "apps" },
    below: "Two people in Istanbul. Two apps.",
    statement: [
      "Mawj is Arabic for wave.",
      "We are Mohammad and Sham, two engineers in Istanbul.",
      "We think up our apps, draw them, build them, and answer the mail.",
      "These are the first two.",
    ],
    plant: {
      question: "What plant is this?",
      steps: [
        { text: "Take a photo, and Plant AI tells you its name.", alt: "Plant AI: a photo recognised as a peacock plant, with two other plants it could be" },
        { text: "It plans the watering and reminds you on the day.", alt: "Plant AI: the Today page with three plants to water" },
        { text: "It finds out what is wrong with a sick plant.", premium: true, alt: "Plant AI: a yellow leaf diagnosed as nutrient deficiency, with steps to fix it" },
        { text: "And Plant Doctor answers your questions about it.", premium: true, alt: "Plant AI: a chat with Plant Doctor about brown leaf edges" },
      ],
      premium: "Part of Premium",
      leafAlt: "Striped leaves of a peacock plant",
      more: "More about Plant AI",
      status: "The app is finished. The Android test is about to start, iPhone comes after it.",
    },
    native: {
      headline: "Native plans your meals with the food sold where you live.",
      swaps: [
        { from: "maple syrup", to: "pekmez" },
        { from: "quinoa", to: "bulgur" },
        { from: "Greek yogurt", to: "labneh" },
      ],
      swapWord: "becomes",
      note: "Not out yet. It starts in Türkiye.",
      more: "More about Native",
      previewAlt: "Preview of Native: a day with shakshuka, lentil soup and grilled fish",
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
    statement: [
      "اسمنا موج.",
      "نحن محمد وشام، مهندسان في إسطنبول.",
      "نفكر في تطبيقاتنا ونرسمها ونبنيها، ونرد على رسائلكم بأنفسنا.",
      "وهذان أول تطبيقين.",
    ],
    plant: {
      question: "ما هذه النبتة؟",
      steps: [
        { text: "صوّرها، فيخبرك Plant AI باسمها.", alt: "Plant AI: صورة تعرّف فيها التطبيق على نبتة الطاووس، مع نبتتين محتملتين" },
        { text: "يضع خطة للسقي ويذكّرك في يومه.", alt: "Plant AI: صفحة اليوم وفيها ثلاث نباتات تحتاج إلى السقي" },
        { text: "يعرف ما أصاب النبتة المريضة.", premium: true, alt: "Plant AI: ورقة صفراء شُخّصت بنقص في المغذيات، مع خطوات العلاج" },
        { text: "ويجيب Plant Doctor عن أسئلتك عنها.", premium: true, alt: "Plant AI: محادثة مع Plant Doctor عن أطراف الأوراق البنية" },
      ],
      premium: "ضمن Premium",
      leafAlt: "أوراق مخططة لنبتة الطاووس",
      more: "المزيد عن Plant AI",
      status: "التطبيق جاهز. يبدأ اختباره على أندرويد قريبًا، ثم يأتي دور iPhone.",
    },
    native: {
      headline: "‏Native يخطط وجباتك من الطعام الذي يباع حيث تعيش.",
      swaps: [
        { from: "شراب القيقب", to: "دبس العنب" },
        { from: "الكينوا", to: "البرغل" },
        { from: "الزبادي اليوناني", to: "اللبنة" },
      ],
      swapWord: "يصبح",
      note: "لم يصدر بعد، ويبدأ من تركيا.",
      more: "المزيد عن Native",
      previewAlt: "معاينة من Native: يوم فيه شكشوكة وشوربة عدس وسمك مشوي",
    },
    end: {
      text: "وموجتنا تبدأ باختبار: يبحث Plant AI عن أول من يجربه على هاتف أندرويد.",
      action: "انضم إلى اختبار أندرويد",
    },
  },
};
