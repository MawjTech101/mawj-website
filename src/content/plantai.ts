import type { Both } from "@/lib/lang";

type Screen = "identify" | "today" | "reminder" | "diagnose" | "doctor";

export interface Feature {
  screen: Screen;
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
  notes: { title: string; items: { title: string; text: string }[]; policy: string };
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
    heroAlt: "Plant AI: My Plants, with photos of three plants and the day each one needs water",
    free: {
      title: "What is free",
      features: [
        {
          screen: "identify",
          title: "Its name",
          text: "Take a photo and compare the closest matches.",
          alt: "A peacock plant recognised from a photo, with two other plants it could be",
        },
        {
          screen: "today",
          title: "A watering plan",
          text: "Every plant you save gets one, and care notes.",
          alt: "The Today page with three plants to water and a Done button",
        },
        {
          screen: "reminder",
          title: "Reminders",
          text: "The app tells you on the day a plant needs water.",
          alt: "A reminder to water the plant Ziggy, above the page of that plant",
        },
      ],
      limits: "3 identifications in all, and 5 plants. You can also add a plant by its name.",
    },
    premium: {
      title: "What Premium adds",
      features: [
        {
          screen: "diagnose",
          title: "Diagnose",
          text: "Photograph the sick leaf and find out what is wrong.",
          alt: "A yellow leaf diagnosed as nutrient deficiency, with four steps to fix it",
        },
        {
          screen: "doctor",
          title: "Plant Doctor",
          text: "Ask about your own plant. It knows the plant, how you water it and its last diagnosis.",
          alt: "A chat with Plant Doctor about the brown leaf edges of a peace lily",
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
    notes: {
      title: "Good to know",
      items: [
        {
          title: "It can be wrong",
          text: "Names and diagnoses come from Plant.id by Kindwise, and the answers of Plant Doctor from an AI. Check them before you rely on them.",
        },
        { title: "No account needed", text: "You can use it as a guest." },
        { title: "No ads", text: "And we do not sell your data." },
      ],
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
    heroAlt: "Plant AI: صفحة نباتاتي، وفيها صور ثلاث نباتات ويوم سقي كل منها",
    free: {
      title: "المجاني",
      features: [
        {
          screen: "identify",
          title: "اسمها",
          text: "التقط صورة وقارن بين أقرب النتائج.",
          alt: "نبتة الطاووس كما تعرّف عليها التطبيق من صورة، مع نبتتين محتملتين",
        },
        {
          screen: "today",
          title: "خطة للسقي",
          text: "لكل نبتة تحفظها، ومعها ملاحظات للعناية بها.",
          alt: "صفحة اليوم، وفيها ثلاث نباتات تحتاج إلى السقي",
        },
        {
          screen: "reminder",
          title: "تذكير",
          text: "يخبرك التطبيق في اليوم الذي تحتاج فيه النبتة إلى الماء.",
          alt: "تذكير بسقي نبتة اسمها Ziggy فوق صفحتها",
        },
      ],
      limits: "3 عمليات تعرّف إجمالًا، و5 نباتات. ويمكنك أيضًا إضافة نبتة باسمها.",
    },
    premium: {
      title: "ما يضيفه Premium",
      features: [
        {
          screen: "diagnose",
          title: "التشخيص",
          text: "صوّر الورقة المريضة واعرف ما أصابها.",
          alt: "ورقة صفراء شُخّصت بنقص في المغذيات، مع أربع خطوات للعلاج",
        },
        {
          screen: "doctor",
          title: "Plant Doctor",
          text: "اسأل عن نبتتك أنت. فهو يعرف النبتة وكيف تسقيها وآخر تشخيص لها.",
          alt: "محادثة مع Plant Doctor عن أطراف الأوراق البنية",
        },
      ],
      limits: ["30 عملية تعرّف في الشهر", "10 تشخيصات في الشهر", "200 رسالة إلى Plant Doctor في الشهر", "حتى 1,000 نبتة"],
      trial: "يبدأ الاشتراك السنوي بفترة تجريبية مجانية مدتها 7 أيام. والسعر يظهر في المتجر.",
    },
    notes: {
      title: "من المفيد أن تعرف",
      items: [
        {
          title: "قد يخطئ",
          text: "الأسماء والتشخيصات من خدمة Plant.id من Kindwise، وأجوبة Plant Doctor من ذكاء اصطناعي. تحقق منها قبل أن تعتمد عليها.",
        },
        { title: "لا حاجة إلى حساب", text: "يمكنك استخدامه ضيفًا." },
        { title: "لا إعلانات", text: "ولا نبيع بياناتك." },
      ],
      policy: "اقرأ سياسة الخصوصية",
    },
    end: {
      title: "جرّبه قبل الجميع",
      text: "أرسل إلينا رسالة. كل ما تحتاجه هاتف أندرويد ونبتة.",
    },
    appLanguage: "واجهة التطبيق بالإنجليزية.",
  },
};
