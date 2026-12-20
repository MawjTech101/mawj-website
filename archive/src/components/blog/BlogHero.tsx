"use client";

import { motion } from "framer-motion";
import { useLocale } from "@/lib/locale-context";

export function BlogHero() {
  const { t } = useLocale();

  return (
    <section className="relative pt-40 pb-32 px-6 md:px-12 overflow-hidden">
      {/* Subtle purple glow */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-mawj-purple/[0.05] rounded-full blur-[160px]" />
      </div>

      <div className="relative z-10 max-w-[1100px] mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
        >
          <span className="font-mono text-xs font-medium text-mawj-purple uppercase tracking-[0.2em] mb-8 block">
            {t("Blog", "\u0627\u0644\u0645\u062f\u0648\u0646\u0629")}
          </span>

          <h1 className="font-display font-bold text-[clamp(42px,7vw,80px)] leading-[1.05] mb-8 tracking-tight">
            <span className="text-white">
              {t("Insights &", "\u0631\u0624\u0649 \u0648")}
            </span>{" "}
            <span className="text-mawj-purple">
              {t("Engineering", "\u0647\u0646\u062f\u0633\u0629")}
            </span>
          </h1>

          <p className="text-mawj-text-secondary text-lg md:text-xl max-w-[560px] leading-relaxed">
            {t(
              "Technical deep-dives, behind-the-scenes engineering, and perspectives from the Mawj team.",
              "\u063a\u0648\u0635 \u062a\u0642\u0646\u064a\u0629 \u0645\u0639\u0645\u0642\u0629\u060c \u0643\u0648\u0627\u0644\u064a\u0633 \u0627\u0644\u0647\u0646\u062f\u0633\u0629\u060c \u0648\u0631\u0624\u0649 \u0641\u0631\u064a\u0642 \u0645\u0648\u062c."
            )}
          </p>
        </motion.div>
      </div>

      {/* Bottom border */}
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-mawj-dark-border/50 to-transparent" />
    </section>
  );
}
