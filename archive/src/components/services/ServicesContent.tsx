"use client";

import { motion } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { useLocale } from "@/lib/locale-context";

/* ------------------------------------------------------------------ */
/*  Icons                                                              */
/* ------------------------------------------------------------------ */

function ConsultingIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-8 h-8">
      <path d="M20.25 8.511c.884.284 1.5 1.128 1.5 2.097v4.286c0 1.136-.847 2.1-1.98 2.193-.34.027-.68.052-1.02.072v3.091l-3-3c-1.354 0-2.694-.055-4.02-.163a2.115 2.115 0 01-.825-.242m9.345-8.334a2.126 2.126 0 00-.476-.095 48.64 48.64 0 00-8.048 0c-1.131.094-1.976 1.057-1.976 2.192v4.286c0 .837.46 1.58 1.155 1.951m9.345-8.334V6.637c0-1.621-1.152-3.026-2.76-3.235A48.455 48.455 0 0011.25 3c-2.115 0-4.198.137-6.24.402-1.608.209-2.76 1.614-2.76 3.235v6.226c0 1.621 1.152 3.026 2.76 3.235.577.075 1.157.14 1.74.194V21l4.155-4.155" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function CustomProjectIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-8 h-8">
      <path d="M17 8l4 4-4 4M7 8l-4 4 4 4M14 4l-4 16" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ProductsIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-8 h-8">
      <path d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function AIIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-8 h-8">
      <path d="M9.75 3.104v5.714a2.25 2.25 0 01-.659 1.591L5 14.5M9.75 3.104c-.251.023-.501.05-.75.082m.75-.082a24.301 24.301 0 014.5 0m0 0v5.714a2.25 2.25 0 00.659 1.591L19 14.5M14.25 3.104c.251.023.501.05.75.082M19 14.5l-2.47 2.47a2.25 2.25 0 00-.659 1.59v.91a1.28 1.28 0 01-1.28 1.28h-1.17a1.28 1.28 0 01-1.28-1.28v-.91a2.25 2.25 0 00-.659-1.59L9 14.5m10 0a3 3 0 00.397-1.283M5 14.5a3 3 0 01-.397-1.283m0 0A3.003 3.003 0 005 12a3 3 0 01.397 1.217m14.206 0A3.003 3.003 0 0019 12a3 3 0 00-.397 1.217" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function MobileIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-8 h-8">
      <path d="M10.5 1.5H8.25A2.25 2.25 0 006 3.75v16.5a2.25 2.25 0 002.25 2.25h7.5A2.25 2.25 0 0018 20.25V3.75a2.25 2.25 0 00-2.25-2.25H13.5m-3 0V3h3V1.5m-3 0h3m-3 18.75h3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function CloudIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-8 h-8">
      <path d="M2.25 15a4.5 4.5 0 004.5 4.5H18a3.75 3.75 0 001.332-7.257 3 3 0 00-3.758-3.848 5.25 5.25 0 00-10.233 2.33A4.502 4.502 0 002.25 15z" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const ICON_MAP: Record<string, React.ReactNode> = {
  "Consulting & Freelancing": <ConsultingIcon />,
  "Custom Projects": <CustomProjectIcon />,
  "Products & SaaS": <ProductsIcon />,
};

function getFallbackIcon(index: number) {
  const icons = [<ConsultingIcon key="c" />, <CustomProjectIcon key="p" />, <ProductsIcon key="s" />, <AIIcon key="a" />, <MobileIcon key="m" />, <CloudIcon key="cl" />];
  return icons[index % icons.length];
}

/* ------------------------------------------------------------------ */
/*  Bilingual service data                                             */
/* ------------------------------------------------------------------ */

const SERVICE_I18N: Record<string, { titleAr: string; descriptionAr: string; capabilitiesAr: string[] }> = {
  "Consulting & Freelancing": {
    titleAr: "الاستشارات والعمل الحر",
    descriptionAr: "نقدم خبرة هندسية عالية المستوى لفريقك - من مراجعة البنية التقنية واستراتيجية الذكاء الاصطناعي إلى تعزيز الفريق وتحسين الأداء.",
    capabilitiesAr: ["البنية التقنية", "مراجعة الكود", "استراتيجية الذكاء الاصطناعي", "تعزيز الفريق", "تحسين الأداء"],
  },
  "Custom Projects": {
    titleAr: "المشاريع المخصصة",
    descriptionAr: "نبني أنظمة رقمية مصممة خصيصاً لعملك - من تطبيقات الويب والموبايل إلى أنظمة الذكاء الاصطناعي والبنية السحابية.",
    capabilitiesAr: ["تطبيقات الويب", "تطبيقات الموبايل", "أنظمة الذكاء الاصطناعي", "تطوير الواجهات البرمجية", "البنية السحابية"],
  },
  "Products & SaaS": {
    titleAr: "المنتجات والخدمات السحابية",
    descriptionAr: "نصمم ونطلق منتجات رقمية جاهزة للسوق - من التصميم والتطوير إلى دمج الذكاء الاصطناعي والنشر المستمر.",
    capabilitiesAr: ["تصميم المنتجات", "تطوير شامل", "دمج الذكاء الاصطناعي", "بنية قابلة للتوسع", "النشر المستمر"],
  },
};

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

interface ServiceData {
  title: string;
  title_ar?: string;
  description: string;
  description_ar?: string;
  capabilities: string[];
}

interface ServicesContentProps {
  services: ServiceData[];
}

export function ServicesContent({ services }: ServicesContentProps) {
  const { t } = useLocale();

  return (
    <div className="relative">
      {/* Ambient glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full bg-mawj-purple/5 blur-[160px] pointer-events-none" />

      {/* ---- HERO ---- */}
      <section className="relative pt-40 pb-32 px-6 md:px-12 overflow-hidden">
        <div className="max-w-[1100px] mx-auto relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
          >
            <span className="font-mono text-xs font-medium text-mawj-purple uppercase tracking-[0.2em] mb-8 block">
              {t("What We Do", "ما نقدمه")}
            </span>

            <h1 className="font-display font-bold text-[clamp(42px,7vw,80px)] leading-[1.05] mb-8 tracking-tight max-w-[800px]">
              {t("Engineering Solutions", "حلول هندسية")}{" "}
              <span className="text-mawj-purple">
                {t("That Scale.", "قابلة للتوسع.")}
              </span>
            </h1>

            <p className="text-mawj-text-secondary text-lg md:text-xl leading-relaxed max-w-[560px]">
              {t(
                "From technical consulting to full product builds, we bring senior-level engineering to every engagement.",
                "من الاستشارات التقنية إلى بناء المنتجات الكاملة، نقدم هندسة عالية المستوى في كل مشروع."
              )}
            </p>
          </motion.div>
        </div>

        {/* Thin separator */}
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-mawj-dark-border/50 to-transparent" />
      </section>

      {/* ---- SERVICES -- open layout with dividers ---- */}
      <section className="px-6 md:px-12 py-32">
        <div className="max-w-[1100px] mx-auto">
          <div className="space-y-0">
            {services.map((service, i) => {
              const i18n = SERVICE_I18N[service.title];
              const titleAr = service.title_ar || i18n?.titleAr || service.title;
              const descAr = service.description_ar || i18n?.descriptionAr || service.description;
              const capsAr = i18n?.capabilitiesAr || service.capabilities;

              return (
                <motion.div
                  key={service.title}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-60px" }}
                  transition={{ delay: i * 0.1, duration: 0.6, ease: "easeOut" }}
                >
                  {/* Thin top divider (not on first item) */}
                  {i > 0 && (
                    <div className="h-px bg-mawj-dark-border/30 my-0" />
                  )}

                  <div className="py-16 md:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
                    {/* Left: Number + Icon + Title */}
                    <div className="lg:col-span-4">
                      <span className="font-mono text-sm font-semibold text-mawj-purple/40 tracking-widest mb-6 block">
                        {String(i + 1).padStart(2, "0")}
                      </span>

                      <div className="text-mawj-purple mb-6">
                        {ICON_MAP[service.title] || getFallbackIcon(i)}
                      </div>

                      <h3 className="font-display font-bold text-2xl md:text-3xl leading-tight">
                        {t(service.title, titleAr)}
                      </h3>
                    </div>

                    {/* Right: Description + Capabilities */}
                    <div className="lg:col-span-8">
                      <p className="text-mawj-text-secondary leading-relaxed text-base md:text-lg mb-8">
                        {t(service.description, descAr)}
                      </p>

                      {/* Capabilities -- simple inline text */}
                      <div className="flex flex-wrap gap-x-6 gap-y-3">
                        {service.capabilities.map((cap, ci) => (
                          <span
                            key={cap}
                            className="text-sm text-white/60 font-medium"
                          >
                            {t(cap, capsAr[ci] || cap)}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Thin divider */}
      <div className="max-w-[1100px] mx-auto px-6 md:px-12">
        <div className="h-px bg-gradient-to-r from-transparent via-mawj-dark-border/40 to-transparent" />
      </div>

      {/* ---- WHY MAWJ -- open layout ---- */}
      <section className="px-6 md:px-12 py-32">
        <div className="max-w-[1100px] mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="mb-20"
          >
            <span className="font-mono text-xs font-medium text-mawj-purple uppercase tracking-[0.2em] mb-6 block">
              {t("Why Mawj", "لماذا موج")}
            </span>
            <h2 className="font-display font-bold text-[clamp(32px,5vw,52px)] leading-[1.1]">
              {t("Built Different.", "مبنية بشكل مختلف.")}
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-16 md:gap-20">
            {[
              {
                title: "AI at the Core",
                titleAr: "الذكاء الاصطناعي في الصميم",
                desc: "AI is how we build, not a feature we bolt on. From RAG platforms to our own agents, intelligence is baked into every system we ship.",
                descAr: "الذكاء الاصطناعي هو طريقتنا في البناء، وليس ميزة إضافية. من منصات RAG إلى وكلائنا الخاصين، الذكاء مدمج في كل نظام نسلمه.",
                icon: (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-7 h-7">
                    <path d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456z" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                ),
                idle: {
                  animate: { scale: [1, 1.18, 1], rotate: [0, 10, -6, 0], opacity: [1, 0.7, 1] },
                  transition: { duration: 2.6, repeat: Infinity, repeatDelay: 0.8, ease: "easeInOut" as const },
                },
              },
              {
                title: "Transparent Process",
                titleAr: "عملية شفافة",
                desc: "Weekly demos, shared Kanban, direct Slack access. You always know where things stand.",
                descAr: "عروض أسبوعية، لوحة كانبان مشتركة، وصول مباشر عبر سلاك. تعرف دائماً أين تقف الأمور.",
                icon: (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-7 h-7">
                    <path d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                ),
                idle: {
                  // blink: stay open, then a quick close-and-open at the end of each cycle
                  animate: { scaleY: [1, 1, 0.08, 1, 1] },
                  transition: { duration: 3.2, times: [0, 0.86, 0.92, 0.97, 1], repeat: Infinity, ease: "easeInOut" as const },
                },
              },
              {
                title: "Ship Fast, Ship Right",
                titleAr: "سرعة وجودة",
                desc: "Agile sprints with a bias toward action. We move quickly without cutting corners.",
                descAr: "سباقات أجايل مع توجه نحو العمل. نتحرك بسرعة دون التنازل عن الجودة.",
                icon: (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-7 h-7">
                    <path d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                ),
                idle: {
                  // quick strike jolt at the end of each cycle
                  animate: { y: [0, 0, -3, 2, 0], rotate: [0, 0, -8, 5, 0], opacity: [1, 1, 0.5, 1, 1] },
                  transition: { duration: 2.8, times: [0, 0.7, 0.8, 0.9, 1], repeat: Infinity, ease: "easeInOut" as const },
                },
              },
            ].map((item, i) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ delay: i * 0.12, duration: 0.6 }}
              >
                <div className="text-mawj-purple mb-6">
                  <motion.span
                    className="inline-block"
                    animate={item.idle.animate}
                    transition={item.idle.transition}
                  >
                    {item.icon}
                  </motion.span>
                </div>
                <h4 className="font-display font-bold text-xl md:text-2xl mb-3">
                  {t(item.title, item.titleAr)}
                </h4>
                <p className="text-mawj-text-secondary leading-relaxed text-base">
                  {t(item.desc, item.descAr)}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ---- CTA ---- */}
      <section className="px-6 md:px-12 py-32 relative">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] rounded-full bg-mawj-purple/5 blur-[120px] pointer-events-none" />

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="max-w-[660px] mx-auto text-center relative z-10"
        >
          <h2 className="font-display font-bold text-3xl md:text-5xl mb-6">
            {t("Have a project in mind?", "لديك مشروع في ذهنك؟")}
          </h2>
          <p className="text-mawj-text-secondary text-base md:text-lg leading-relaxed mb-10">
            {t(
              "Tell us what you're building and we'll figure out the best way to help.",
              "أخبرنا بما تبنيه وسنحدد أفضل طريقة لمساعدتك."
            )}
          </p>
          <div className="flex items-center justify-center gap-4 flex-wrap">
            <Button href="/contact">
              {t("Schedule a Call", "احجز مكالمة")}
            </Button>
            <Button href="/portfolio" variant="ghost">
              {t("View Our Work", "شاهد أعمالنا")}
            </Button>
          </div>
        </motion.div>
      </section>
    </div>
  );
}
