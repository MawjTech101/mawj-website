"use client";

import { motion } from "framer-motion";
import { useLocale } from "@/lib/locale-context";

const WHITE = "#ffffff";
const PURPLE = "#A855F7";

// The line lands white, then shifts to purple once it scrolls into view.
// `animate=false` (e.g. Arabic) just renders it purple.
function WhiteToPurple({ text, animate }: { text: string; animate: boolean }) {
  if (!animate) {
    return <span className="text-mawj-purple">{text}</span>;
  }
  return (
    <motion.span
      initial={{ color: WHITE }}
      whileInView={{ color: PURPLE }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.9, delay: 0.45, ease: "easeInOut" }}
    >
      {text}
    </motion.span>
  );
}

const PROPS = [
  {
    title: "Scope & Design",
    titleAr: "التصميم والتخطيط",
    description: "We map every detail before a single line of code is written.",
    descriptionAr: "نرسم كل تفصيل قبل كتابة أي سطر برمجي.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-8 h-8">
        <path d="M9.53 16.122a3 3 0 00-5.78 1.128 2.25 2.25 0 01-2.4 2.245 4.5 4.5 0 008.4-2.245c0-.399-.078-.78-.22-1.128zm0 0a15.998 15.998 0 003.388-1.62m-5.043-.025a15.994 15.994 0 011.622-3.395m3.42 3.42a15.995 15.995 0 004.764-4.648l3.876-5.814a1.151 1.151 0 00-1.597-1.597L14.146 6.32a15.996 15.996 0 00-4.649 4.763m3.42 3.42a6.776 6.776 0 00-3.42-3.42" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    title: "Build the Wave",
    titleAr: "ابنِ الموجة",
    description: "Agile sprints, transparent progress, zero surprises.",
    descriptionAr: "سباقات مرنة، تقدم شفاف، بلا مفاجآت.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-8 h-8">
        <path d="M17 8l4 4-4 4M7 8l-4 4 4 4M14 4l-4 16" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    title: "Deliver & Scale",
    titleAr: "التسليم والتوسع",
    description: "Ship fast, monitor everything, scale with confidence.",
    descriptionAr: "شحن سريع، مراقبة شاملة، توسع بثقة.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-8 h-8">
        <path d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
];

export function ValueProps() {
  const { t, locale } = useLocale();

  return (
    <section className="py-32 md:py-40 px-6 md:px-12 lg:px-20">
      <div className="max-w-[1400px] mx-auto">
        {/* Centered headline in purple */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-32"
        >
          <h2 className="font-display font-bold text-[clamp(32px,5vw,64px)] leading-[1.1] text-mawj-purple">
            {t("No questions asked.", "بدون أسئلة.")}
            <br />
            <WhiteToPurple
              text={t("Creating with us is remarkable.", "الإبداع معنا استثنائي.")}
              animate={locale !== "ar"}
            />
          </h2>
        </motion.div>

        {/* Three props - simple icon + title + description, no cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-20 md:gap-16 lg:gap-24">
          {PROPS.map((prop, i) => (
            <motion.div
              key={prop.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.12, duration: 0.5 }}
              className="text-center group"
            >
              {/* Icon - just the icon, no circle wrapper */}
              <div className="text-mawj-purple mb-8 flex justify-center">
                {prop.icon}
              </div>

              <h3 className="font-display font-bold text-2xl text-white mb-4 group-hover:text-mawj-purple transition-colors duration-300">
                {t(prop.title, prop.titleAr)}
              </h3>
              <p className="text-white/50 leading-relaxed text-[15px] max-w-[300px] mx-auto">
                {t(prop.description, prop.descriptionAr)}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
