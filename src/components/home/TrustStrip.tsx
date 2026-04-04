"use client";

import { motion } from "framer-motion";
import { useLocale } from "@/lib/locale-context";

const TRUST_NUMBERS = [
  {
    value: "4+",
    label: "Products Shipped",
    labelAr: "منتجات تم إطلاقها",
  },
  {
    value: "Top 8",
    label: "Teknofest \u2014 13,000+ Teams",
    labelAr: "تكنوفست \u2014 13,000+ فريق",
  },
  {
    value: "3+",
    label: "Industries Served",
    labelAr: "قطاعات خُدمت",
  },
];

export function TrustStrip() {
  const { t } = useLocale();

  return (
    <section className="py-16 px-6 md:px-12 lg:px-20 border-y border-white/[0.06]">
      <div className="max-w-[1400px] mx-auto">
        <div className="grid grid-cols-3 gap-8 md:gap-0">
          {TRUST_NUMBERS.map((item, i) => (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1, duration: 0.5 }}
              className="text-center md:border-r md:last:border-r-0 border-white/[0.06]"
            >
              <p className="font-display font-bold text-3xl md:text-5xl text-mawj-purple mb-2">
                {item.value}
              </p>
              <p className="text-xs md:text-sm text-white/40">
                {t(item.label, item.labelAr)}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
