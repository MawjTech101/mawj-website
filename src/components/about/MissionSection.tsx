"use client";

import { motion } from "framer-motion";
import { useLocale } from "@/lib/locale-context";

const PILLARS = [
  {
    icon: (
      <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M17.25 6.75 22.5 12l-5.25 5.25m-10.5 0L1.5 12l5.25-5.25m7.5-3-4.5 16.5" />
      </svg>
    ),
    en: { title: "Engineering First", desc: "We write clean, scalable code. No shortcuts, no tech debt by choice." },
    ar: { title: "الهندسة أولاً", desc: "نكتب كوداً نظيفاً وقابلاً للتوسع. بدون اختصارات." },
  },
  {
    icon: (
      <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09ZM18.259 8.715 18 9.75l-.259-1.035a3.375 3.375 0 0 0-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 0 0 2.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 0 0 2.455 2.456L21.75 6l-1.036.259a3.375 3.375 0 0 0-2.455 2.456ZM16.894 20.567 16.5 21.75l-.394-1.183a2.25 2.25 0 0 0-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 0 0 1.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 0 0 1.423 1.423l1.183.394-1.183.394a2.25 2.25 0 0 0-1.423 1.423Z" />
      </svg>
    ),
    en: { title: "AI Native", desc: "AI isn't a feature we bolt on. It's embedded in how we think and build." },
    ar: { title: "ذكاء اصطناعي أصيل", desc: "الذكاء الاصطناعي ليس ميزة نضيفها. إنه مدمج في طريقة تفكيرنا وبنائنا." },
  },
  {
    icon: (
      <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 3v11.25A2.25 2.25 0 0 0 6 16.5h2.25M3.75 3h-1.5m1.5 0h16.5m0 0h1.5m-1.5 0v11.25A2.25 2.25 0 0 1 18 16.5h-2.25m-7.5 0h7.5m-7.5 0-1 3m8.5-3 1 3m0 0 .5 1.5m-.5-1.5h-9.5m0 0-.5 1.5M9 11.25v1.5M12 9v3.75m3-6v6" />
      </svg>
    ),
    en: { title: "Outcome Driven", desc: "We measure success by impact, not lines of code or hours logged." },
    ar: { title: "مدفوعون بالنتائج", desc: "نقيس النجاح بالأثر، لا بعدد الأسطر أو الساعات." },
  },
];

export function MissionSection() {
  const { t } = useLocale();

  return (
    <section className="py-32 px-6 md:px-12">
      <div className="max-w-[1100px] mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-16 md:gap-20">
          {PILLARS.map((pillar, i) => (
            <motion.div
              key={pillar.en.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.12, duration: 0.6 }}
              className="text-center md:text-left"
            >
              <div className="text-mawj-purple mb-6 inline-flex">
                {pillar.icon}
              </div>
              <h3 className="font-display font-bold text-2xl mb-3">
                {t(pillar.en.title, pillar.ar.title)}
              </h3>
              <p className="text-mawj-text-secondary leading-relaxed text-base">
                {t(pillar.en.desc, pillar.ar.desc)}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
