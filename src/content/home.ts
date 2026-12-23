import type { Both } from "@/lib/lang";

interface HomeContent {
  title: string;
  description: string;
  opening: string;
  headline: { before: string; accent: string; after: string };
  below: string;
  toApps: string;
  toServices: string;
  /** What a visitor can do with the water, with a keyboard and without one. */
  hint: { keys: string; touch: string };
  /** Lights up word by word with the scroll. */
  statement: string[];
  plant: {
    question: string;
    /** "premium" marks what is part of Premium in the app. */
    steps: { name: string; text: string; premium?: boolean; alt: string }[];
    premium: string;
    more: string;
    status: string;
  };
  native: {
    steps: { name: string; text: string; alt: string }[];
    swap: { from: string; to: string };
    note: string;
    more: string;
  };
  /** Not an app of ours: something we worked on. */
  snowlex: {
    steps: { name: string; text: string }[];
    note: string;
    more: string;
  };
  /** The glove. A visitor can bend its fingers. */
  rmts: {
    steps: { name: string; text: string }[];
    note: string;
    /** How to move the glove, with a mouse and on a phone. */
    hint: { keys: string; touch: string };
    /** The thumb first. */
    fingers: string[];
    photo: string;
    photoAlt: string;
  };
  steps: string;
  end: { text: string };
}

export const HOME: Both<HomeContent> = {
  en: {
    title: "Mawj, a small studio in Istanbul that makes its own apps",
    description: "Two engineers and their own apps: Plant AI, which you can test now, and Native. They build for others, too.",
    opening: "Every wave starts small.",
    headline: { before: "We make", accent: "our own", after: "apps" },
    below: "Two people in Istanbul. Two apps, and room for yours.",
    toApps: "See the apps",
    toServices: "Work with us",
    hint: { keys: "Go on, type your name.", touch: "Go on, tap the water." },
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
        { name: "Name", text: "Take a photo, and Plant AI tells you its name.", alt: "A plant with striped leaves, the marker 94% match, and the list of plants it could be: peacock plant, rattlesnake plant, zebra plant" },
        { name: "Water", text: "It plans the watering and reminds you on the day.", alt: "The plant lets its leaves hang and rises again when it is watered, next to a list of plants to water and a reminder" },
        { name: "Diagnose", text: "It finds out what is wrong with a sick plant.", premium: true, alt: "One leaf of the plant turns yellow, with the marker 72% likely and four steps to fix it" },
        { name: "Ask", text: "And Plant Doctor answers your questions about it.", premium: true, alt: "The plant is green again, next to the question why leaf edges turn brown and the answer of Plant Doctor" },
      ],
      premium: "Part of Premium",
      more: "More about Plant AI",
      status: "The app is finished, and its test on Android is running.",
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
          alt: "A pan of quinoa turns into a pan of bulgur",
        },
        {
          name: "Log",
          text: "Write what you ate in your own words, and it is counted.",
          alt: "The pan of shakshuka, and the field in Native to write down a meal in your own words",
        },
      ],
      swap: { from: "quinoa", to: "bulgur" },
      note: "Not out yet. It starts in Türkiye.",
      more: "More about Native",
    },
    snowlex: {
      steps: [
        { name: "Ask", text: "Ask a question about European law." },
        { name: "Read", text: "It reads the statutes and the case law first." },
        { name: "Answer", text: "Then it answers, and shows the sections it relied on." },
      ],
      note: "An AI for legal research we worked on.",
      more: "Visit snowLEX",
    },
    rmts: {
      steps: [
        { name: "Bend", text: "A glove that feels how far your fingers bend." },
        { name: "Grip", text: "It measures how strong your grip is, and your pulse." },
        { name: "Ease", text: "When your joints flare up, it vibrates to ease them." },
        { name: "Doctor", text: "And your doctor sees the days between two visits." },
      ],
      note: "We built it for people with rheumatoid arthritis. It came 8th in health technologies at Teknofest 2025.",
      hint: { keys: "Push a finger, hold the hand, or type.", touch: "Stroke the fingers, or hold the hand." },
      fingers: ["Thumb", "Index", "Middle", "Ring", "Little"],
      photo: "The real one",
      photoAlt: "The real glove on a hand: black cloth, red sensors along two fingers, and a box with the electronics on the wrist",
    },
    end: {
      text: "Ours starts with a test. Plant AI is looking for the first people to try it.",
    },
  },
  ar: {
    title: "موج، استوديو صغير في إسطنبول يصنع تطبيقاته بنفسه",
    description: "مهندسان وتطبيقاتهما: Plant AI الذي يمكنك اختباره الآن، وNative. ويبنيان للآخرين أيضًا.",
    opening: "كل موجة تبدأ صغيرة.",
    headline: { before: "نصنع", accent: "تطبيقاتنا", after: "بأنفسنا" },
    below: "شخصان في إسطنبول. تطبيقان، ومكان لتطبيقك.",
    toApps: "شاهد التطبيقين",
    toServices: "اعمل معنا",
    hint: { keys: "جرّب، اكتب اسمك.", touch: "جرّب، المس الماء." },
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
        { name: "الاسم", text: "صوّرها، فيخبرك Plant AI باسمها.", alt: "نبتة أوراقها مخططة، وعلامة تطابق 94%، وقائمة النباتات المحتملة" },
        { name: "السقي", text: "يضع خطة للسقي ويذكّرك في يومه.", alt: "تتدلى أوراق النبتة ثم ترتفع حين تُسقى، وبجانبها قائمة نباتات للسقي وتذكير" },
        { name: "التشخيص", text: "يعرف ما أصاب النبتة المريضة.", premium: true, alt: "تصفرّ إحدى أوراق النبتة، ومعها علامة احتمال 72% وأربع خطوات للعلاج" },
        { name: "السؤال", text: "ويجيب Plant Doctor عن أسئلتك عنها.", premium: true, alt: "النبتة خضراء من جديد، وبجانبها سؤال عن سبب اسمرار أطراف الأوراق وجواب Plant Doctor" },
      ],
      premium: "ضمن Premium",
      more: "المزيد عن Plant AI",
      status: "التطبيق جاهز، واختباره على أندرويد جارٍ الآن.",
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
          alt: "مقلاة كينوا تتحول إلى مقلاة برغل",
        },
        {
          name: "التسجيل",
          text: "اكتب ما أكلته بكلماتك، فيحسبه.",
          alt: "مقلاة الشكشوكة، وحقل في Native لكتابة الوجبة بكلماتك",
        },
      ],
      swap: { from: "الكينوا", to: "البرغل" },
      note: "لم يصدر بعد، ويبدأ من تركيا.",
      more: "المزيد عن Native",
    },
    snowlex: {
      steps: [
        { name: "السؤال", text: "اسأل سؤالًا عن القانون الأوروبي." },
        { name: "القراءة", text: "يقرأ القوانين وأحكام المحاكم أولًا." },
        { name: "الجواب", text: "ثم يجيب، ويعرض المواد التي استند إليها." },
      ],
      note: "ذكاء اصطناعي للبحث القانوني عملنا عليه.",
      more: "زيارة snowLEX",
    },
    rmts: {
      steps: [
        { name: "الانثناء", text: "قفاز يشعر بمدى انثناء أصابعك." },
        { name: "القبضة", text: "يقيس قوة قبضتك، ونبضك أيضًا." },
        { name: "التخفيف", text: "وحين يشتد ألم مفاصلك، يهتز ليخففه." },
        { name: "الطبيب", text: "ويرى طبيبك الأيام بين زيارتين." },
      ],
      note: "صنعناه لمرضى التهاب المفاصل الروماتويدي. حصل على المركز الثامن في تقنيات الصحة في تكنوفست 2025.",
      hint: { keys: "ادفع إصبعًا، أو أمسك اليد، أو اكتب.", touch: "مرّر على الأصابع، أو أمسك اليد." },
      fingers: ["الإبهام", "السبابة", "الوسطى", "البنصر", "الخنصر"],
      photo: "القفاز الحقيقي",
      photoAlt: "القفاز الحقيقي على يد: قماش أسود، ومستشعرات حمراء على إصبعين، وعلبة فيها الإلكترونيات على المعصم",
    },
    end: {
      text: "وموجتنا تبدأ باختبار: يبحث Plant AI عن أول من يجربه.",
    },
  },
};
