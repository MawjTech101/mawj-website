"use client";

import { motion } from "framer-motion";
import { useLocale } from "@/lib/locale-context";

export function ValueProps() {
  const { t } = useLocale();

  const PROPS = [
    {
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-8 h-8">
          <path d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ),
      title: t("Scope & Design", "التصميم والتخطيط"),
      description: t(
        "We dive deep into discovery, define scope, and architect the full solution. Every milestone is designed with scalability, performance, and real-world impact in mind.",
        "نغوص عميقًا في الاستكشاف، نحدد النطاق، ونصمم الحل الكامل. كل مرحلة مصممة مع مراعاة قابلية التوسع والأداء والتأثير الفعلي."
      ),
    },
    {
      icon: (
        <svg viewBox="0 0 40 40" fill="none" className="w-8 h-8">
          <path d="M4 24C10 16 16 32 22 24C28 16 34 32 36 28" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M4 18C10 10 16 26 22 18C28 10 34 26 36 22" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" opacity="0.5" />
        </svg>
      ),
      title: t("Build the Wave", "بناء الموجة"),
      description: t(
        "Our engineering team brings your product to life — coding, testing, and integrating with precision. When needed, we extend capacity with trusted specialists who work our way.",
        "فريقنا الهندسي يحوّل منتجك إلى واقع — برمجة واختبار وتكامل بدقة. عند الحاجة، نوسع قدراتنا بمتخصصين موثوقين يعملون بأسلوبنا."
      ),
    },
    {
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-8 h-8">
          <path d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ),
      title: t("Deliver & Scale", "التسليم والتوسع"),
      description: t(
        "From sprints to releases, we handle execution, QA, and deployment. Once live, we scale features and infrastructure to match your growth and evolving needs.",
        "من السبرنت إلى الإطلاق، نتولى التنفيذ وضمان الجودة والنشر. بعد الإطلاق، نوسع الميزات والبنية التحتية لتتناسب مع نموك واحتياجاتك المتطورة."
      ),
    },
  ];

  return (
    <section className="py-20 px-6 md:px-12">
      <div className="max-w-[1200px] mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-16"
        >
          <p className="text-mawj-purple font-display font-bold text-2xl md:text-3xl mb-2">
            {t("No questions asked.", "بدون تعقيد.")}
          </p>
          <p className="font-display font-bold text-2xl md:text-3xl">
            {t("Creating with us is remarkable.", "الإبداع معنا استثنائي.")}
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {PROPS.map((prop, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1, duration: 0.5 }}
              className="text-center"
            >
              <div className="inline-flex items-center justify-center w-14 h-14 rounded-xl bg-mawj-purple/10 text-mawj-purple mb-5">
                {prop.icon}
              </div>
              <h3 className="font-display font-bold text-lg mb-3">
                {prop.title}
              </h3>
              <p className="text-sm text-mawj-text-secondary leading-relaxed">
                {prop.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
