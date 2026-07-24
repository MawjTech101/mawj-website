"use client";

import { motion } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { useLocale } from "@/lib/locale-context";

const STATS = [
  {
    label: "Avg. delivery time",
    labelAr: "متوسط وقت التسليم",
    value: "6-10",
    valueAr: "6-10",
    sub: "weeks",
    subAr: "أسابيع",
  },
  {
    label: "Systems in production",
    labelAr: "أنظمة في الإنتاج",
    value: "4+",
    valueAr: "4+",
  },
  {
    label: "Engineers who built it all",
    labelAr: "مهندسين بنوا كل شيء",
    value: "2",
    valueAr: "2",
  },
];

export function StatsSection() {
  const { t } = useLocale();

  return (
    <section className="py-32 md:py-40 px-6 md:px-12 lg:px-20">
      <div className="max-w-[1400px] mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-24"
        >
          <p className="text-sm font-mono text-mawj-purple uppercase tracking-[0.2em] mb-6">
            {t("Results", "النتائج")}
          </p>
          <p className="text-white/50 text-xl max-w-[600px] mx-auto">
            {t(
              "From idea to release, we ship faster without compromising quality.",
              "من الفكرة إلى الإطلاق، نشحن أسرع دون التنازل عن الجودة."
            )}
          </p>
        </motion.div>

        {/* Stats row - big bold numbers, separated by thin vertical lines */}
        <div className="flex flex-col md:flex-row items-center md:items-start justify-center mb-24">
          {STATS.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15, duration: 0.5 }}
              className="flex flex-col md:flex-row items-center w-full md:w-auto"
            >
              {/* Stat content - open, no card */}
              <div className="text-center px-6 md:px-16 py-5 md:py-0">
                <p className="text-xs text-white/40 font-mono uppercase tracking-[0.15em] mb-3 md:mb-5 md:min-h-[2.4em] flex items-end justify-center">
                  {t(stat.label, stat.labelAr)}
                </p>
                <p className="font-display font-bold text-5xl md:text-6xl lg:text-7xl text-mawj-purple leading-none">
                  {t(stat.value, stat.valueAr)}
                </p>
                <p className="text-sm text-white/40 mt-2 md:mt-4 font-medium">
                  {stat.sub ? t(stat.sub, stat.subAr) : " "}
                </p>
              </div>

              {/* Thin vertical divider between stats (not after last) */}
              {i < STATS.length - 1 && (
                <div className="hidden md:block w-px h-24 bg-white/10 flex-shrink-0" />
              )}
              {/* Horizontal divider on mobile */}
              {i < STATS.length - 1 && (
                <div className="block md:hidden w-20 h-px bg-white/10 my-2" />
              )}
            </motion.div>
          ))}
        </div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.4, duration: 0.5 }}
          className="text-center"
        >
          <Button href="/contact">
            {t("Schedule a Call", "احجز مكالمة")}
          </Button>
        </motion.div>
      </div>
    </section>
  );
}
