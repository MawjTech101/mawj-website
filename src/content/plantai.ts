import type { SceneName } from "@/components/site/Scene";
import type { Both } from "@/lib/lang";

export interface Feature {
  scene: SceneName;
  title: string;
  text: string;
  alt: string;
}

interface PlantAiContent {
  title: string;
  description: string;
  headline: string;
  intro: string;
  join: string;
  status: string;
  heroAlt: string;
  free: { title: string; features: Feature[]; limits: string };
  premium: { title: string; features: Feature[]; limits: string[]; trial: string };
  honest: {
    headline: { before: string; swept: string };
    lead: string;
    turn: string;
    back: string;
    cards: Record<"guess" | "data" | "plants", { name: string; title: string; text: string }>;
    policy: string;
  };
  end: { title: string; text: string };
  /** Only where the page is not in the language of the app. */
  appLanguage?: string;
}

export const PLANT_AI: Both<PlantAiContent> = {
  en: {
    title: "Plant AI, the app that names your plant and reminds you to water it",
    description:
      "Plant AI names a plant from a photo, plans its watering and reminds you. The Android test is about to start.",
    headline: "Find out what it is, then keep it alive",
    intro: "Plant AI names a plant from a photo, plans its watering and reminds you.",
    join: "Join the Android test",
    status: "Finished, but not in the stores yet. The Android test is about to start, iPhone comes after it.",
    heroAlt: "The marker 94% match, and the list of plants it could be: peacock plant, rattlesnake plant, zebra plant",
    free: {
      title: "What is free",
      features: [
        {
          scene: "name",
          title: "Its name",
          text: "Take a photo and compare the closest matches.",
          alt: "A photo of striped leaves with the marker 94% match, and the plants it could be: peacock plant, rattlesnake plant, zebra plant",
        },
        {
          scene: "water",
          title: "A watering plan",
          text: "Every plant you save gets one, and care notes.",
          alt: "A peace lily with the task Water Lily and a Done button, and two more plants to water",
        },
        {
          scene: "remind",
          title: "Reminders",
          text: "The app tells you on the day a plant needs water.",
          alt: "A plant in a pot and the reminder to water it",
        },
      ],
      limits: "3 identifications in all, and 5 plants. You can also add a plant by its name.",
    },
    premium: {
      title: "What Premium adds",
      features: [
        {
          scene: "diagnose",
          title: "Diagnose",
          text: "Photograph the sick leaf and find out what is wrong.",
          alt: "A yellow leaf with the marker 72% likely, and four steps to fix it",
        },
        {
          scene: "ask",
          title: "Plant Doctor",
          text: "Ask about your own plant. It knows the plant, how you water it and its last diagnosis.",
          alt: "The question why the leaf edges are brown, and the answer of Plant Doctor",
        },
      ],
      limits: [
        "30 identifications a month",
        "10 diagnoses a month",
        "200 Plant Doctor messages a month",
        "Up to 1,000 plants",
      ],
      trial: "The yearly plan starts with a 7-day free trial. The store shows the price.",
    },
    honest: {
      headline: { before: "We tell you what it does, and", swept: "what it doesn't" },
      lead: "Turn a card to read more.",
      turn: "Read more",
      back: "Turn back",
      cards: {
        guess: {
          name: "The guess",
          title: "It doesn't pretend to know",
          text: "Names and diagnoses come from Plant.id by Kindwise, the answers of Plant Doctor from an AI. They can be wrong, and the app says so where you read them.",
        },
        data: {
          name: "Your data",
          title: "It doesn't sell your data",
          text: "There are no ads either. You can use Plant AI as a guest, without a name and without an email address.",
        },
        plants: {
          name: "Your plants",
          title: "It doesn't delete your plants",
          text: "When Premium ends, the 5 plants you added first stay open. The others are locked, not deleted. They open again when you have Premium again.",
        },
      },
      policy: "Read the Privacy Policy",
    },
    end: {
      title: "Try it before everyone else",
      text: "Write us a mail. All you need is an Android phone and a plant.",
    },
  },
  ar: {
    title: "Plant AI، تطبيق يسمّي نبتتك ويذكّرك بسقيها",
    description: "يتعرف Plant AI على النبتة من صورة، ويضع خطة لسقيها ويذكّرك بها. يبدأ اختباره على أندرويد قريبًا.",
    headline: "اعرف ما هي، ثم أبقِها حيّة",
    intro: "يتعرف Plant AI على النبتة من صورة، ويضع خطة لسقيها ويذكّرك بها.",
    join: "انضم إلى اختبار أندرويد",
    status: "التطبيق جاهز، لكنه ليس في المتاجر بعد. يبدأ اختباره على أندرويد قريبًا، ثم يأتي دور iPhone.",
    heroAlt: "علامة تطابق 94%، وقائمة النباتات المحتملة",
    free: {
      title: "المجاني",
      features: [
        {
          scene: "name",
          title: "اسمها",
          text: "التقط صورة وقارن بين أقرب النتائج.",
          alt: "صورة أوراق مخططة عليها علامة تطابق 94%، مع قائمة النباتات المحتملة",
        },
        {
          scene: "water",
          title: "خطة للسقي",
          text: "لكل نبتة تحفظها، ومعها ملاحظات للعناية بها.",
          alt: "زنبق السلام مع مهمة السقي وزر الإنجاز، ونبتتان أخريان للسقي",
        },
        {
          scene: "remind",
          title: "تذكير",
          text: "يخبرك التطبيق في اليوم الذي تحتاج فيه النبتة إلى الماء.",
          alt: "نبتة في أصيص وتذكير بسقيها",
        },
      ],
      limits: "3 عمليات تعرّف إجمالًا، و5 نباتات. ويمكنك أيضًا إضافة نبتة باسمها.",
    },
    premium: {
      title: "ما يضيفه Premium",
      features: [
        {
          scene: "diagnose",
          title: "التشخيص",
          text: "صوّر الورقة المريضة واعرف ما أصابها.",
          alt: "ورقة صفراء عليها علامة احتمال 72%، مع أربع خطوات للعلاج",
        },
        {
          scene: "ask",
          title: "Plant Doctor",
          text: "اسأل عن نبتتك أنت. فهو يعرف النبتة وكيف تسقيها وآخر تشخيص لها.",
          alt: "سؤال عن سبب اسمرار أطراف الأوراق، وجواب Plant Doctor",
        },
      ],
      limits: ["30 عملية تعرّف في الشهر", "10 تشخيصات في الشهر", "200 رسالة إلى Plant Doctor في الشهر", "حتى 1,000 نبتة"],
      trial: "يبدأ الاشتراك السنوي بفترة تجريبية مجانية مدتها 7 أيام. والسعر يظهر في المتجر.",
    },
    honest: {
      headline: { before: "نقول لك ما يفعله التطبيق،", swept: "وما لا يفعله" },
      lead: "اقلب البطاقة لتقرأ المزيد.",
      turn: "اقرأ المزيد",
      back: "اقلبها من جديد",
      cards: {
        guess: {
          name: "التخمين",
          title: "لا يدّعي أنه يعرف كل شيء",
          text: "الأسماء والتشخيصات من خدمة Plant.id من Kindwise، وأجوبة Plant Doctor من ذكاء اصطناعي. وقد تكون خاطئة، والتطبيق يقول ذلك حيث تقرؤها.",
        },
        data: {
          name: "بياناتك",
          title: "لا يبيع بياناتك",
          text: "ولا إعلانات فيه أيضًا. يمكنك استخدام Plant AI ضيفًا، بلا اسم وبلا بريد إلكتروني.",
        },
        plants: {
          name: "نباتاتك",
          title: "لا يحذف نباتاتك",
          text: "حين ينتهي Premium تبقى أول 5 نباتات أضفتها مفتوحة. أما البقية فتُقفل ولا تُحذف، وتُفتح من جديد حين تعود إلى Premium.",
        },
      },
      policy: "اقرأ سياسة الخصوصية",
    },
    end: {
      title: "جرّبه قبل الجميع",
      text: "أرسل إلينا رسالة. كل ما تحتاجه هاتف أندرويد ونبتة.",
    },
    appLanguage: "واجهة التطبيق بالإنجليزية.",
  },
};
