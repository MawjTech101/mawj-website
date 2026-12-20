import type { Both } from "@/lib/lang";

interface NativeContent {
  title: string;
  description: string;
  headline: string;
  intro: string;
  action: string;
  status: string;
  previewAlt: string;
  preview: string;
  swaps: { title: string; text: string; becomes: string; list: { from: string; to: string }[] };
  more: { title: string; text: string }[];
  end: { title: string; text: string };
}

export const NATIVE: Both<NativeContent> = {
  en: {
    title: "Native, meals from the food sold where you live",
    description: "A nutrition app by Mawj, built around local food, honest portions and your own cuisine. It starts in Türkiye.",
    headline: "Meals from the food sold where you live",
    intro: "Native is a nutrition app. It builds your plan from what you can really buy and cook, not from a Western food list.",
    action: "Get early access",
    status: "Not out yet. It starts in Türkiye.",
    previewAlt: "Preview of Native: a day with shakshuka, lentil soup and grilled fish, and a field to log a meal in your own words",
    preview: "A preview of the app",
    swaps: {
      title: "It swaps what your market does not sell",
      text: "For something that is on the shelf.",
      becomes: "becomes",
      list: [
        { from: "maple syrup", to: "pekmez" },
        { from: "quinoa", to: "bulgur" },
        { from: "Greek yogurt", to: "labneh" },
        { from: "almond butter", to: "tahini" },
        { from: "cottage cheese", to: "paneer" },
        { from: "kale", to: "sukuma wiki" },
      ],
    },
    more: [
      { title: "Honest portions", text: "Counted the way food is served where you live." },
      { title: "Plain words", text: "Write “two eggs, some bread and tea”, and the meal is logged." },
      { title: "Your own cuisine", text: "The plan is made of dishes you already cook." },
    ],
    end: { title: "Be there when it starts", text: "Leave your email on the page of Native." },
  },
  ar: {
    title: "Native، وجبات من الطعام الذي يباع حيث تعيش",
    description: "تطبيق تغذية من موج، مبني على الطعام المحلي والحصص الواقعية ومطبخك أنت. يبدأ من تركيا.",
    headline: "وجبات من الطعام الذي يباع حيث تعيش",
    intro: "‏Native تطبيق تغذية يبني خطتك مما تستطيع شراءه وطبخه فعلًا، لا من قائمة طعام غربية.",
    action: "سجّل للوصول المبكر",
    status: "لم يصدر بعد، ويبدأ من تركيا.",
    previewAlt: "معاينة من Native: يوم فيه شكشوكة وشوربة عدس وسمك مشوي، وحقل لتسجيل الوجبة بكلماتك",
    preview: "معاينة من التطبيق",
    swaps: {
      title: "يستبدل ما لا يباع في سوقك",
      text: "بشيء موجود على الرف.",
      becomes: "يصبح",
      list: [
        { from: "شراب القيقب", to: "دبس العنب" },
        { from: "الكينوا", to: "البرغل" },
        { from: "الزبادي اليوناني", to: "اللبنة" },
        { from: "زبدة اللوز", to: "الطحينة" },
      ],
    },
    more: [
      { title: "حصص واقعية", text: "محسوبة كما يُقدَّم الطعام حيث تعيش." },
      { title: "بكلماتك", text: "اكتب «بيضتان وقليل من الخبز وشاي»، فتُسجَّل الوجبة." },
      { title: "مطبخك أنت", text: "الخطة من أطباق تطبخها أصلًا." },
    ],
    end: { title: "كن معنا حين يبدأ", text: "اترك بريدك الإلكتروني في صفحة Native." },
  },
};
