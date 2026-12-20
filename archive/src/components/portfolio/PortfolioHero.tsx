"use client";

import { motion } from "framer-motion";
import { useLocale } from "@/lib/locale-context";

interface PortfolioHeroProps {
  projectCount: number;
}

export function PortfolioHero({ projectCount }: PortfolioHeroProps) {
  const { t } = useLocale();

  return (
    <section className="relative pt-40 pb-32 overflow-hidden">
      {/* Background glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-mawj-purple/5 rounded-full blur-[160px] pointer-events-none" />

      <div className="relative max-w-[1100px] mx-auto px-6 md:px-12">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
        >
          <span className="font-mono text-xs font-medium text-mawj-purple uppercase tracking-[0.2em] mb-8 block">
            {t("Our Work", "أعمالنا")}
          </span>

          <h1 className="font-display font-bold text-[clamp(42px,7vw,80px)] leading-[1.05] mb-8 tracking-tight">
            {t("Portfolio", "ملف الأعمال")}
          </h1>

          <p className="text-mawj-text-secondary text-lg md:text-xl leading-relaxed max-w-[560px] mb-10">
            {t(
              "Case studies from client work and products we've built ourselves.",
              "دراسات حالة من عمل العملاء ومنتجات بنيناها بأنفسنا."
            )}
          </p>

          {/* Stats -- open text, no boxes */}
          <div className="flex items-center gap-8">
            <div className="flex items-baseline gap-3">
              <span className="text-4xl font-display font-bold text-mawj-purple">
                {projectCount}
              </span>
              <span className="text-base text-mawj-text-secondary">
                {t("Projects", "مشاريع")}
              </span>
            </div>
            <div className="w-px h-6 bg-mawj-dark-border/40" />
            <div className="flex items-center gap-2.5">
              <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
              <span className="text-base text-mawj-text-secondary">
                {t("Accepting new projects", "نقبل مشاريع جديدة")}
              </span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Bottom divider */}
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-mawj-dark-border/50 to-transparent" />
    </section>
  );
}
