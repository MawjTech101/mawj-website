"use client";

import { motion } from "framer-motion";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { Button } from "@/components/ui/Button";
import { useLocale } from "@/lib/locale-context";

export function FoundersMention() {
  const { t } = useLocale();

  return (
    <section className="py-24 px-6 md:px-12">
      <div className="max-w-[800px] mx-auto text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <SectionLabel>{t("Who We Are", "من نحن")}</SectionLabel>
          <h2 className="font-display font-bold text-3xl md:text-4xl mb-6">
            {t("Built by Engineers,", "بناها مهندسون،")}
            <br />
            <span className="text-mawj-purple">{t("Driven by Impact", "يحركها التأثير")}</span>
          </h2>
          <p className="text-mawj-text-secondary leading-relaxed mb-4">
            <span className="text-white font-medium">Mohammad Soqar</span>{" "}
            &mdash; {t("Co-Founder & Lead Engineer", "شريك مؤسس ومهندس رئيسي")}
          </p>
          <p className="text-mawj-text-secondary leading-relaxed mb-8">
            <span className="text-white font-medium">Sham Alahmad</span>{" "}
            &mdash; {t("Co-Founder & AI Engineer", "شريكة مؤسسة ومهندسة ذكاء اصطناعي")}
          </p>
          <Button href="/about" variant="ghost">
            {t("Our Story", "قصتنا")}
          </Button>
        </motion.div>
      </div>
    </section>
  );
}
