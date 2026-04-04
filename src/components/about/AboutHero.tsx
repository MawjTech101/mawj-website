"use client";

import { motion } from "framer-motion";
import { useLocale } from "@/lib/locale-context";

export function AboutHero() {
  const { t } = useLocale();

  return (
    <section className="relative pt-40 pb-32 px-6 md:px-12 overflow-hidden">
      {/* Ambient glow */}
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        <div className="absolute top-0 right-0 w-[700px] h-[700px] rounded-full bg-mawj-purple/5 blur-[160px] -translate-y-1/3 translate-x-1/4" />
      </div>

      <div className="relative z-10 max-w-[1000px] mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          <span className="font-mono text-xs font-medium text-mawj-purple uppercase tracking-[0.2em] mb-8 block">
            {t("About Mawj", "عن موج")}
          </span>

          <h1 className="font-display font-bold text-[clamp(42px,7vw,80px)] leading-[1.05] mb-8 tracking-tight">
            {t("We Build Software", "نبني البرمجيات")}
            <br />
            <span className="text-mawj-purple">
              {t("That Matters.", "التي تصنع فرقاً.")}
            </span>
          </h1>

          <p className="text-mawj-text-secondary text-lg md:text-xl leading-relaxed max-w-[640px]">
            {t(
              "Two engineers with a shared belief: great software should be engineered with precision, powered by AI, and built to last.",
              "مهندسان يؤمنان بأن البرمجيات الرائعة يجب أن تُهندس بدقة، وتُدعم بالذكاء الاصطناعي، وتُبنى لتدوم."
            )}
          </p>
        </motion.div>
      </div>

      {/* Thin separator */}
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-mawj-dark-border/50 to-transparent" />
    </section>
  );
}
