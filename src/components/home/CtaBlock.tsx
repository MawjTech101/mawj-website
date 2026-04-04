"use client";

import { motion } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { useLocale } from "@/lib/locale-context";

export function CtaBlock() {
  const { t } = useLocale();

  return (
    <section className="py-20 px-6 md:px-12 relative overflow-hidden">
      {/* Purple glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] rounded-full bg-mawj-purple/8 blur-[100px] pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="max-w-[700px] mx-auto text-center relative z-10"
      >
        <h2 className="font-display font-bold text-3xl md:text-5xl mb-6">
          {t("Ready to build", "مستعد لبناء")}
          <br />
          <span className="text-mawj-purple">{t("something remarkable?", "شيء استثنائي؟")}</span>
        </h2>
        <p className="text-mawj-text-secondary text-lg mb-10 leading-relaxed">
          {t(
            "Whether you need a technical co-pilot, a full product build, or an AI system — let's talk.",
            "سواء كنت تحتاج شريكًا تقنيًا، بناء منتج كامل، أو نظام ذكاء اصطناعي — لنتحدث."
          )}
        </p>
        <Button href="/contact">{t("Schedule a Call", "احجز مكالمة")}</Button>
      </motion.div>
    </section>
  );
}
