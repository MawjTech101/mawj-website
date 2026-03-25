"use client";

import { motion } from "framer-motion";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { useLocale } from "@/lib/locale-context";

export function StatsSection() {
  const { t } = useLocale();

  const STATS = [
    {
      label: t("Avg. MVP time", "متوسط وقت MVP"),
      value: t("6–10 weeks", "٦–١٠ أسابيع"),
    },
    {
      label: t("Bugs caught pre-release", "الأخطاء المكتشفة قبل الإطلاق"),
      value: "92%",
      sub: t("QA capture", "فحص الجودة"),
    },
    {
      label: t("NPS (post-launch)", "رضا العملاء"),
      value: "9.3/10",
    },
  ];

  return (
    <section className="py-20 px-6 md:px-12 bg-mawj-black/50">
      <div className="max-w-[1000px] mx-auto">
        <div className="text-center mb-12">
          <SectionLabel>{t("Results", "النتائج")}</SectionLabel>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {STATS.map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1, duration: 0.4 }}
            >
              <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-mawj-purple/20 via-mawj-purple/10 to-mawj-dark-surface border border-mawj-purple/20 p-8 text-center">
                {/* Glow */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[200px] h-[100px] bg-mawj-purple/10 blur-[40px] -z-0" />

                <p className="text-sm text-mawj-text-secondary mb-3 relative z-10">
                  {stat.label}
                </p>
                <p className="font-display font-bold text-4xl md:text-5xl text-mawj-purple relative z-10">
                  {stat.value}
                </p>
                {stat.sub && (
                  <p className="text-sm text-mawj-text-secondary mt-2 font-medium relative z-10">
                    {stat.sub}
                  </p>
                )}
              </div>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="text-center mt-12"
        >
          <p className="font-display font-bold text-xl md:text-2xl">
            {t(
              "From idea to release, we ship faster without compromising quality.",
              "من الفكرة إلى الإطلاق، نشحن أسرع دون المساومة على الجودة."
            )}
          </p>
        </motion.div>
      </div>
    </section>
  );
}
