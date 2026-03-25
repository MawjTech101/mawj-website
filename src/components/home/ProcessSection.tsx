"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { Button } from "@/components/ui/Button";
import { useLocale } from "@/lib/locale-context";

export function ProcessSection() {
  const { t } = useLocale();

  const STEPS = [
    {
      wave: t("1st Wave", "الموجة الأولى"),
      title: t("Start with a Discovery Call", "ابدأ بمكالمة استكشافية"),
      description: t(
        "Share your business goals with us during an introductory call. We'll talk about your needs, team setup, success metrics, timeline, budget, and required expertise to see how we can best support you.",
        "شاركنا أهداف عملك خلال مكالمة تعريفية. سنتحدث عن احتياجاتك، هيكل الفريق، مقاييس النجاح، الجدول الزمني، الميزانية، والخبرات المطلوبة لنرى كيف يمكننا دعمك بأفضل شكل."
      ),
    },
    {
      wave: t("2nd Wave", "الموجة الثانية"),
      title: t("Define the Solution & Build the Team", "حدد الحل وابنِ الفريق"),
      description: t(
        "Within just a few days, we'll finalize your project details, agree on the right engagement model, and assemble the ideal team tailored to your requirements.",
        "خلال أيام قليلة، سننهي تفاصيل مشروعك، نتفق على نموذج التعاون المناسب، ونجمع الفريق المثالي حسب متطلباتك."
      ),
    },
    {
      wave: t("3rd Wave", "الموجة الثالثة"),
      title: t("Launch & Monitor Progress", "أطلق وتابع التقدم"),
      description: t(
        "With milestones in place, we'll get straight to work. Our team will track progress, provide regular updates, and adjust as needed to ensure everything stays on course.",
        "مع وجود المراحل المحددة، سنبدأ العمل فورًا. سيتابع فريقنا التقدم، يقدم تحديثات منتظمة، ويعدّل حسب الحاجة لضمان سير كل شيء على المسار الصحيح."
      ),
    },
  ];

  return (
    <section className="py-28 px-6 md:px-12 relative overflow-hidden">
      <div className="max-w-[1200px] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          {/* Left — Image */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="relative"
          >
            <div className="relative w-full aspect-[4/5] max-w-[420px] rounded-2xl overflow-hidden border border-mawj-dark-border bg-mawj-dark-surface">
              <Image
                src="/images/hero/founder-photo.png"
                alt="Our process"
                fill
                className="object-cover"
              />
              {/* Purple gradient overlay at bottom */}
              <div className="absolute inset-0 bg-gradient-to-t from-mawj-purple/20 to-transparent" />
            </div>
            {/* Purple glow */}
            <div className="absolute -bottom-10 -left-10 w-[200px] h-[200px] rounded-full bg-mawj-purple/10 blur-[60px] -z-10" />
          </motion.div>

          {/* Right — Steps */}
          <div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
            >
              <SectionLabel>{t("Our Process", "منهجيتنا")}</SectionLabel>
              <h2 className="font-display font-bold text-[clamp(28px,4vw,44px)] leading-[1.1] mb-10">
                {t("Smart,", "ذكية،")}{" "}
                <span className="text-mawj-purple">{t("Smooth,", "سلسة،")}</span>
                <br />
                {t("Successful.", "ناجحة.")}
              </h2>
            </motion.div>

            <div className="space-y-8">
              {STEPS.map((step, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: 20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.15, duration: 0.5 }}
                  className="relative pl-6 border-l-2 border-mawj-dark-border hover:border-mawj-purple transition-colors duration-300"
                >
                  <span className="font-mono text-[11px] text-mawj-purple uppercase tracking-[0.15em] mb-1 block">
                    {step.wave}
                  </span>
                  <h3 className="font-display font-semibold text-lg mb-2 text-mawj-purple">
                    {step.title}
                  </h3>
                  <p className="text-sm text-mawj-text-secondary leading-relaxed">
                    {step.description}
                  </p>
                </motion.div>
              ))}
            </div>

            <div className="mt-10">
              <Button href="/contact">{t("Schedule a Call", "احجز مكالمة")}</Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
