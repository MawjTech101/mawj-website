import type { Both } from "@/lib/lang";

interface NativeContent {
  title: string;
  description: string;
  headline: string;
  intro: string;
  action: string;
  status: string;
  previewAlt: string;
  swaps: { title: string; text: string; becomes: string; list: { from: string; to: string }[] };
  more: { title: string; text: string; alt: string }[];
  end: { title: string; text: string };
}

export const NATIVE: Both<NativeContent> = {
  en: {
    title: "Native, meals from the food sold where you live",
    description: "A nutrition app by Mawj, built around local food, honest portions and your own cuisine. It starts in Türkiye.",
    headline: "Meals from the food sold where you live",
    intro: "Native is a nutrition app. It builds your plan from what you can really buy and cook, not from a Western food list.",
    action: "Get early access",
    status: "Not out yet, so what you see here is a preview. It starts in Türkiye.",
    previewAlt: "A pan of shakshuka, and the breakfast in Native: shakshuka and flatbread, 445 kcal",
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
      {
        title: "Honest portions",
        text: "Counted the way food is served where you live.",
        alt: "A bowl of lentil soup, and the lunch in Native: lentil soup and rice, 480 kcal, with a swap for chickpea stew",
      },
      {
        title: "Your own cuisine",
        text: "The plan is made of dishes you already cook.",
        alt: "A day in Native with shakshuka, lentil soup and grilled fish",
      },
      {
        title: "Plain words",
        text: "Write what you ate the way you would say it, and the meal is logged.",
        alt: "The field in Native: Log it in your words, two eggs, bread, and tea",
      },
    ],
    end: { title: "Be there when it starts", text: "Leave your email on the page of Native." },
  },
  ar: {
    title: "Native، وجبات من الطعام الذي يباع حيث تعيش",
    description: "تطبيق تغذية من موج، مبني على الطعام المحلي والحصص الواقعية ومطبخك أنت. يبدأ من تركيا.",
    headline: "وجبات من الطعام الذي يباع حيث تعيش",
    intro: "‏Native تطبيق تغذية يبني خطتك مما تستطيع شراءه وطبخه فعلًا، لا من قائمة طعام غربية.",
    action: "سجّل للوصول المبكر",
    status: "لم يصدر بعد، وما تراه هنا معاينة. يبدأ من تركيا.",
    previewAlt: "مقلاة شكشوكة، وفطور اليوم في Native: شكشوكة وخبز، 445 سعرة",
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
      {
        title: "حصص واقعية",
        text: "محسوبة كما يُقدَّم الطعام حيث تعيش.",
        alt: "صحن شوربة عدس، وغداء اليوم في Native: شوربة عدس وأرز، 480 سعرة، مع بديل",
      },
      {
        title: "مطبخك أنت",
        text: "الخطة من أطباق تطبخها أصلًا.",
        alt: "يوم في Native فيه شكشوكة وشوربة عدس وسمك مشوي",
      },
      {
        title: "بكلماتك",
        text: "اكتب ما أكلته كما تقوله، فتُسجَّل الوجبة.",
        alt: "حقل في Native لكتابة الوجبة بكلماتك",
      },
    ],
    end: { title: "كن معنا حين يبدأ", text: "اترك بريدك الإلكتروني في صفحة Native." },
  },
};
