"use client";

import { motion } from "framer-motion";
import { WavyHeroBackground } from "@/components/ui/WavyHeroBackground";
import { Button } from "@/components/ui/Button";
import { useLocale } from "@/lib/locale-context";

export function Hero() {
  const { t } = useLocale();

  return (
    <section className="relative min-h-[100vh] flex items-end overflow-hidden pb-32">
      {/* Animated code-based wave background */}
      <WavyHeroBackground />

      {/* Subtle radial glow for depth */}
      <div className="absolute inset-0 z-[1] pointer-events-none">
        <div className="absolute top-1/3 left-1/4 w-[600px] h-[600px] bg-mawj-purple/[0.05] rounded-full blur-[150px]" />
      </div>

      {/* Content - LEFT aligned like BairesDev */}
      <div className="relative z-10 w-full max-w-[1400px] mx-auto px-6 md:px-12 lg:px-20">
        <div className="max-w-[900px]">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: "easeOut" }}
          >
            {/* Small label */}
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="text-sm font-mono text-white/50 uppercase tracking-[0.2em] mb-8"
            >
              {t("Software Engineering & AI", "هندسة البرمجيات والذكاء الاصطناعي")}
            </motion.p>

            {/* Massive headline */}
            <h1 className="font-display font-bold text-[clamp(48px,8vw,90px)] leading-[1.02] tracking-tight mb-10">
              <span className="text-white">
                {t("Ride the Wave", "اركب موجة")}
              </span>
              <br />
              <span className="text-white">{t("of ", "")}</span>
              <span className="text-mawj-purple">
                {t("Innovation.", "الابتكار.")}
              </span>
            </h1>

            {/* Subtitle */}
            <p className="text-white/60 text-xl md:text-2xl leading-relaxed max-w-[620px] mb-14">
              {t(
                "We take your idea from concept to launch \u2014 delivering seamless platforms that scale with purpose.",
                "\u0646\u0623\u062e\u0630 \u0641\u0643\u0631\u062a\u0643 \u0645\u0646 \u0627\u0644\u0645\u0641\u0647\u0648\u0645 \u0625\u0644\u0649 \u0627\u0644\u0625\u0637\u0644\u0627\u0642 \u2014 \u0646\u0642\u062f\u0645 \u0645\u0646\u0635\u0627\u062a \u0633\u0644\u0633\u0629 \u062a\u062a\u0648\u0633\u0639 \u0628\u0647\u062f\u0641."
              )}
            </p>

            {/* Single CTA */}
            <Button href="/contact" className="px-10 py-4 text-base">
              {t("Schedule a Call", "احجز مكالمة")}
            </Button>
          </motion.div>
        </div>
      </div>

      {/* Bottom fade for seamless transition to next section */}
      <div className="absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-t from-mawj-dark to-transparent z-[2]" />
    </section>
  );
}
