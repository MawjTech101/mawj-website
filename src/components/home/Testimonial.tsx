"use client";

import { motion } from "framer-motion";
import { useLocale } from "@/lib/locale-context";

export function Testimonial() {
  const { t } = useLocale();

  return (
    <section className="py-32 md:py-40 px-6 md:px-12 lg:px-20">
      <div className="max-w-[1400px] mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="max-w-[900px]"
        >
          {/* Large quote mark */}
          <span className="text-mawj-purple/30 text-[120px] md:text-[160px] font-display leading-none block -mb-16 md:-mb-20 select-none">
            {"\u201C"}
          </span>

          {/* Quote */}
          <blockquote className="font-display text-2xl md:text-3xl lg:text-4xl leading-[1.4] text-white/80 mb-12">
            {t(
              "Mohammad didn\u2019t just write code for us. He designed our entire medical platform from scratch, managed the development team, and made architectural decisions that saved us months. After a year and a half, we have a complete system: patient management, internal dashboards, and a public site. He operates like a technical co-founder, not a contractor.",
              "\u0645\u062D\u0645\u062F \u0644\u0645 \u064A\u0643\u062A\u0628 \u0644\u0646\u0627 \u0643\u0648\u062F \u0641\u0642\u0637\u060C \u0628\u0644 \u0635\u0645\u0645 \u0645\u0646\u0635\u062A\u0646\u0627 \u0627\u0644\u0637\u0628\u064A\u0629 \u0628\u0627\u0644\u0643\u0627\u0645\u0644 \u0645\u0646 \u0627\u0644\u0635\u0641\u0631\u060C \u0623\u062F\u0627\u0631 \u0641\u0631\u064A\u0642 \u0627\u0644\u062A\u0637\u0648\u064A\u0631\u060C \u0648\u0627\u062A\u062E\u0630 \u0642\u0631\u0627\u0631\u0627\u062A \u0645\u0639\u0645\u0627\u0631\u064A\u0629 \u0648\u0641\u0631\u062A \u0639\u0644\u064A\u0646\u0627 \u0634\u0647\u0648\u0631\u0627\u064B. \u0628\u0639\u062F \u0633\u0646\u0629 \u0648\u0646\u0635\u0641\u060C \u0644\u062F\u064A\u0646\u0627 \u0646\u0638\u0627\u0645 \u0645\u062A\u0643\u0627\u0645\u0644: \u0625\u062F\u0627\u0631\u0629 \u0645\u0631\u0636\u0649\u060C \u0644\u0648\u062D\u0627\u062A \u062A\u062D\u0643\u0645 \u062F\u0627\u062E\u0644\u064A\u0629\u060C \u0648\u0645\u0648\u0642\u0639 \u0625\u0644\u0643\u062A\u0631\u0648\u0646\u064A. \u064A\u0639\u0645\u0644 \u0643\u0634\u0631\u064A\u0643 \u062A\u0642\u0646\u064A \u0645\u0624\u0633\u0633\u060C \u0644\u064A\u0633 \u0645\u062C\u0631\u062F \u0645\u0642\u0627\u0648\u0644."
            )}
          </blockquote>

          {/* Attribution */}
          <div className="flex items-center gap-4">
            {/* Initials avatar */}
            <div className="w-12 h-12 rounded-full bg-mawj-purple/15 flex items-center justify-center">
              <span className="font-display font-bold text-sm text-mawj-purple">FK</span>
            </div>
            <div>
              <p className="font-display font-semibold text-white">
                {t("Founder", "\u0627\u0644\u0645\u0624\u0633\u0633")}
              </p>
              <p className="text-white/40 text-sm">
                Tigflo \u00B7 {t("Medical Technology", "\u0627\u0644\u062A\u0643\u0646\u0648\u0644\u0648\u062C\u064A\u0627 \u0627\u0644\u0637\u0628\u064A\u0629")}
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
