"use client";

import { motion } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { useLocale } from "@/lib/locale-context";

const STEPS = [
  {
    wave: "1st Wave",
    waveAr: "الموجة الأولى",
    title: "Start with a Discovery Call",
    titleAr: "ابدأ بمكالمة استكشافية",
    description:
      "Share your business goals with us during an introductory call. We\u2019ll talk about your needs, team setup, success metrics, timeline, budget, and required expertise to see how we can best support you.",
    descriptionAr:
      "شاركنا أهداف عملك خلال مكالمة تعريفية. سنتحدث عن احتياجاتك، إعداد الفريق، مقاييس النجاح، الجدول الزمني، الميزانية، والخبرة المطلوبة.",
  },
  {
    wave: "2nd Wave",
    waveAr: "الموجة الثانية",
    title: "Define the Solution & Build the Team",
    titleAr: "حدد الحل وابنِ الفريق",
    description:
      "Within just a few days, we\u2019ll finalize your project details, agree on the right engagement model, and assemble the ideal team tailored to your requirements.",
    descriptionAr:
      "خلال أيام قليلة، سننهي تفاصيل مشروعك، نتفق على نموذج العمل المناسب، ونجمع الفريق المثالي المصمم لمتطلباتك.",
  },
  {
    wave: "3rd Wave",
    waveAr: "الموجة الثالثة",
    title: "Launch & Monitor Progress",
    titleAr: "الإطلاق ومتابعة التقدم",
    description:
      "With milestones in place, we\u2019ll get straight to work. Our team will track progress, provide regular updates, and adjust as needed to ensure everything stays on course.",
    descriptionAr:
      "مع تحديد المعالم، سنبدأ العمل فوراً. سيتابع فريقنا التقدم، يقدم تحديثات منتظمة، ويعدل حسب الحاجة لضمان سير كل شيء.",
  },
];

export function ProcessSection() {
  const { t } = useLocale();

  return (
    <section className="py-32 md:py-40 px-6 md:px-12 lg:px-20">
      <div className="max-w-[1400px] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 lg:gap-32 items-start">
          {/* Left -- Photo area, full-bleed feel */}
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="relative"
          >
            <div className="relative w-full aspect-[4/5] max-w-[500px]">
              {/* Background gradient instead of boxed image */}
              <div className="absolute inset-0 bg-gradient-to-br from-mawj-purple/10 via-mawj-purple/5 to-transparent rounded-sm" />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <div className="w-24 h-24 rounded-full bg-mawj-purple/10 mx-auto mb-4 flex items-center justify-center">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-10 h-10 text-mawj-purple/60">
                      <path d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </div>
                  <p className="text-white/30 text-sm">{t("Founder Photo", "صورة المؤسس")}</p>
                </div>
              </div>
              {/* Subtle left accent line */}
              <div className="absolute top-0 bottom-0 left-0 w-px bg-gradient-to-b from-mawj-purple/40 via-mawj-purple/10 to-transparent" />
            </div>
          </motion.div>

          {/* Right -- Steps */}
          <div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="mb-20"
            >
              <p className="text-sm font-mono text-mawj-purple uppercase tracking-[0.2em] mb-6">
                {t("How It Works", "كيف نعمل")}
              </p>
              <h2 className="font-display font-bold text-[clamp(32px,4.5vw,56px)] leading-[1.08] text-white">
                {t("Our process. ", "عمليتنا. ")}
                <span className="text-mawj-purple">{t("Smart.", "ذكية.")}</span>
                <br />
                <span className="text-mawj-purple">{t("Smooth. Successful.", "سلسة. ناجحة.")}</span>
              </h2>
            </motion.div>

            {/* Steps with connecting line on left - open layout, no cards */}
            <div className="relative">
              {/* Vertical connecting line */}
              <div className="absolute top-2 bottom-2 left-5 w-px bg-gradient-to-b from-mawj-purple/40 via-mawj-purple/15 to-transparent" />

              <div className="space-y-16">
                {STEPS.map((step, i) => (
                  <motion.div
                    key={step.wave}
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.15, duration: 0.5 }}
                    className="relative flex gap-8"
                  >
                    {/* Number on the line */}
                    <div className="relative z-10 flex-shrink-0">
                      <div className="w-10 h-10 rounded-full bg-mawj-dark flex items-center justify-center border border-mawj-purple/40">
                        <span className="font-display font-bold text-sm text-mawj-purple">
                          {i + 1}
                        </span>
                      </div>
                    </div>

                    {/* Content - open, no wrapper */}
                    <div>
                      <span className="font-mono text-[11px] font-medium text-mawj-purple/60 uppercase tracking-[0.15em]">
                        {t(step.wave, step.waveAr)}
                      </span>
                      <h3 className="font-display font-bold text-2xl md:text-3xl text-white mt-2 mb-4">
                        {t(step.title, step.titleAr)}
                      </h3>
                      <p className="text-white/50 leading-relaxed text-[16px] max-w-[480px]">
                        {t(step.description, step.descriptionAr)}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.5, duration: 0.5 }}
              className="mt-20 ml-[72px]"
            >
              <Button href="/contact">
                {t("Schedule a Call", "احجز مكالمة")}
              </Button>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
