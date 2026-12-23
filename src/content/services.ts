import type { Both } from "@/lib/lang";

interface Named {
  name: string;
  text: string;
}

export interface Way extends Named {
  gets: string[];
  skills: string;
}

interface ServicesContent {
  title: string;
  description: string;
  headline: string;
  intro: string;
  /** Three ways, in the order of the words that the keyboard types: JOIN, BUILD, LAUNCH. */
  ways: Way[];
  gets: string;
  skills: string;
  /** What we build, on the home page and here. In the order of WEB, APP, AI, UI. */
  kinds: { title: string; lead: string; list: Named[]; more: string };
  process: { title: string; steps: Named[] };
  unsure: { title: string; text: string; action: string };
  end: { title: string; text: string; action: string };
}

export const SERVICES: Both<ServicesContent> = {
  en: {
    title: "Services",
    description: "Mawj builds websites, apps and AI systems for others too: we join your team, build it for you, or launch it with you.",
    headline: "Three ways to work with us",
    intro: "You talk to the two people who do the work.",
    ways: [
      {
        name: "We join your team",
        text: "You have a team and a hard problem. We review the architecture, plan the AI part, or sit with your developers until it is solved.",
        gets: [
          "A written review of your architecture",
          "An honest answer on whether AI fits",
          "A list of what makes it slow, the worst first",
          "Direct contact with the people who do the work",
        ],
        skills: "Architecture, code review, AI strategy, pairing, performance",
      },
      {
        name: "We build it for you",
        text: "You know what you need and want somebody to own it. We take it from the first sketch to a system that runs.",
        gets: ["Scope, dates and a price before we start", "A demo every week", "Code that is yours from the first day", "30 days of support after the launch"],
        skills: "Web apps, mobile apps, AI systems, APIs, cloud",
      },
      {
        name: "We launch it with you",
        text: "You have an idea and no product yet. We design it, build the first version and put it in front of real people, then make it better with you.",
        gets: ["A prototype that you can click through", "A first version for real people", "Hosting that can grow with you", "Updates without a break"],
        skills: "Product design, web, mobile, AI features, releases",
      },
    ],
    gets: "What you get",
    skills: "What it can involve",
    kinds: {
      title: "We build yours, too",
      lead: "What we do for our own apps, we do for you.",
      list: [
        { name: "Web platforms", text: "Websites, shops and internal tools that stay fast as they grow." },
        { name: "Mobile apps", text: "iPhone and Android from one codebase, from the first screen to the store." },
        { name: "AI systems", text: "Search, assistants and document work that show where an answer came from." },
        { name: "Design systems", text: "Screens and components that your own team can keep building with." },
      ],
      more: "How we work with you",
    },
    process: {
      title: "From the first call to the launch",
      steps: [
        { name: "Discover", text: "A free call of 30 minutes, then a short paid sprint. You get a plan, a budget and dates." },
        { name: "Design", text: "The screens, and a prototype to click through before we build anything." },
        { name: "Build", text: "A demo every week. You see software that works, not a report." },
        { name: "Polish", text: "Tests, speed and accessibility, so that your users do not find the rough edges first." },
        { name: "Launch", text: "We ship it, document it and hand you all the code. Then we stay close for 30 days." },
      ],
    },
    unsure: {
      title: "Not sure which one you need?",
      text: "Tell us the problem. We tell you honestly, even if the answer is none of them.",
      action: "Ask us",
    },
    end: { title: "Your turn", text: "Tell us what you have in mind. One of us answers.", action: "Write to us" },
  },
  ar: {
    title: "خدماتنا",
    description: "موج تبني للآخرين أيضًا مواقع وتطبيقات وأنظمة ذكاء اصطناعي: ننضم إلى فريقك، أو نبني لك، أو نطلق منتجك معك.",
    headline: "ثلاث طرق للعمل معنا",
    intro: "تتحدث مباشرة مع الشخصين اللذين يقومان بالعمل.",
    ways: [
      {
        name: "ننضم إلى فريقك",
        text: "لديك فريق ومشكلة صعبة. نراجع البنية التقنية، أو نخطط لجزء الذكاء الاصطناعي، أو نجلس مع مطوريك حتى تُحل.",
        gets: ["مراجعة مكتوبة لبنيتك التقنية", "إجابة صادقة: هل يناسبك الذكاء الاصطناعي؟", "قائمة بما يبطئ نظامك، والأسوأ أولًا", "تواصل مباشر مع من يقوم بالعمل"],
        skills: "البنية التقنية، مراجعة الكود، استراتيجية الذكاء الاصطناعي، البرمجة الثنائية، الأداء",
      },
      {
        name: "نبنيه لك",
        text: "تعرف ما تحتاجه وتريد من يتولاه. نأخذه من أول رسمة إلى نظام يعمل.",
        gets: ["النطاق والمواعيد والسعر قبل أن نبدأ", "عرض كل أسبوع", "كود تملكه من اليوم الأول", "دعم 30 يومًا بعد الإطلاق"],
        skills: "تطبيقات الويب، تطبيقات الهاتف، أنظمة الذكاء الاصطناعي، واجهات برمجية، السحابة",
      },
      {
        name: "نطلقه معك",
        text: "لديك فكرة ولا منتج بعد. نصممها ونبني النسخة الأولى ونضعها أمام أناس حقيقيين، ثم نحسّنها معك.",
        gets: ["نموذج تتنقل فيه بنفسك", "نسخة أولى لأناس حقيقيين", "استضافة تنمو معك", "تحديثات بلا انقطاع"],
        skills: "تصميم المنتجات، الويب، الهاتف، ميزات الذكاء الاصطناعي، النشر",
      },
    ],
    gets: "ما تحصل عليه",
    skills: "ما قد يشمله",
    kinds: {
      title: "ونبني لك أيضًا",
      lead: "ما نفعله لتطبيقاتنا، نفعله لك.",
      list: [
        { name: "منصات الويب", text: "مواقع ومتاجر وأدوات داخلية تبقى سريعة وهي تكبر." },
        { name: "تطبيقات الهاتف", text: "آيفون وأندرويد من كود واحد، من أول شاشة إلى المتجر." },
        { name: "أنظمة الذكاء الاصطناعي", text: "بحث ومساعدون ومعالجة وثائق، مع إجابات تُظهر من أين جاءت." },
        { name: "أنظمة التصميم", text: "شاشات ومكونات يواصل فريقك البناء بها." },
      ],
      more: "كيف نعمل معك",
    },
    process: {
      title: "من أول مكالمة إلى الإطلاق",
      steps: [
        { name: "نكتشف", text: "مكالمة مجانية من 30 دقيقة، ثم مرحلة قصيرة مدفوعة. تحصل على خطة وميزانية ومواعيد." },
        { name: "نصمم", text: "الشاشات، ونموذج تتنقل فيه قبل أن نبني أي شيء." },
        { name: "نبني", text: "عرض كل أسبوع. ترى برنامجًا يعمل، لا تقريرًا." },
        { name: "نصقل", text: "اختبارات وسرعة وسهولة وصول، حتى لا يجد مستخدموك العيوب قبلنا." },
        { name: "نطلق", text: "ننشره ونوثقه ونسلمك الكود كاملًا، ثم نبقى قريبين 30 يومًا." },
      ],
    },
    unsure: {
      title: "لا تعرف أيها تحتاج؟",
      text: "أخبرنا بالمشكلة، ونجيبك بصدق، حتى لو كان الجواب: لا شيء منها.",
      action: "اسألنا",
    },
    end: { title: "دورك الآن", text: "أخبرنا بما في بالك. يرد عليك أحدنا.", action: "اكتب إلينا" },
  },
};
