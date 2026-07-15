"use client";

import { motion } from "framer-motion";
import { useLocale } from "@/lib/locale-context";

const SERVICES = [
  {
    title: "Custom Software",
    titleAr: "برمجيات مخصصة",
    description: "Full-stack web platforms, dashboards, and internal tools built end to end with Next.js, React, and Node.",
    descriptionAr: "منصات ويب ولوحات تحكم وأدوات داخلية متكاملة مبنية بـ Next.js وReact وNode.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-7 h-7">
        <path d="M17 8l4 4-4 4M7 8l-4 4 4 4M14 4l-4 16" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    title: "AI & Data Science",
    titleAr: "الذكاء الاصطناعي وعلم البيانات",
    description: "RAG systems, vector search, LLM agents, and NLP pipelines — the stack behind snowLEX's 10M+ document search.",
    descriptionAr: "أنظمة RAG، بحث متجهي، وكلاء LLM، ومعالجة لغة طبيعية — نفس ما يشغّل بحث سنوليكس في أكثر من 10 ملايين وثيقة.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-7 h-7">
        <path d="M9.75 3.104v5.714a2.25 2.25 0 01-.659 1.591L5 14.5M9.75 3.104c-.251.023-.501.05-.75.082m.75-.082a24.301 24.301 0 014.5 0m0 0v5.714a2.25 2.25 0 00.659 1.591L19 14.5M14.25 3.104c.251.023.501.05.75.082M19 14.5l-2.47 2.47a2.25 2.25 0 00-.659 1.59v.91a1.28 1.28 0 01-1.28 1.28h-1.17a1.28 1.28 0 01-1.28-1.28v-.91a2.25 2.25 0 00-.659-1.59L9 14.5m10 0a3 3 0 00.397-1.283M5 14.5a3 3 0 01-.397-1.283m0 0A3.003 3.003 0 005 12a3 3 0 01.397 1.217m14.206 0A3.003 3.003 0 0019 12a3 3 0 00-.397 1.217" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    title: "ERP & Financial Systems",
    titleAr: "الأنظمة المالية وتخطيط الموارد",
    description: "Financial and operational systems for companies: ERP, accounting, approval flows, and internal tooling, shaped to your workflows and built to scale.",
    descriptionAr: "أنظمة مالية وتشغيلية للشركات: تخطيط الموارد، المحاسبة، سير الموافقات، والأدوات الداخلية، مصممة حول سير عملك وقابلة للتوسع.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-7 h-7">
        <path d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    title: "Mobile App Development",
    titleAr: "تطوير تطبيقات الموبايل",
    description: "Cross-platform Flutter apps with native performance, shipped to iOS and Android — like RMTS and Plant AI.",
    descriptionAr: "تطبيقات Flutter متعددة المنصات بأداء أصلي، منشورة على iOS وAndroid — مثل RMTS وPlant AI.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-7 h-7">
        <path d="M10.5 1.5H8.25A2.25 2.25 0 006 3.75v16.5a2.25 2.25 0 002.25 2.25h7.5A2.25 2.25 0 0018 20.25V3.75a2.25 2.25 0 00-2.25-2.25H13.5m-3 0V3h3V1.5m-3 0h3m-3 18.75h3" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    title: "UX / UI",
    titleAr: "تصميم واجهات المستخدم",
    description: "Bilingual, RTL-ready design systems that balance beauty, usability, and conversion across Arabic and English.",
    descriptionAr: "أنظمة تصميم ثنائية اللغة وجاهزة للعربية توازن الجمال والسهولة والتحويل بالعربية والإنجليزية.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-7 h-7">
        <path d="M9.53 16.122a3 3 0 00-5.78 1.128 2.25 2.25 0 01-2.4 2.245 4.5 4.5 0 008.4-2.245c0-.399-.078-.78-.22-1.128zm0 0a15.998 15.998 0 003.388-1.62m-5.043-.025a15.994 15.994 0 011.622-3.395m3.42 3.42a15.995 15.995 0 004.764-4.648l3.876-5.814a1.151 1.151 0 00-1.597-1.597L14.146 6.32a15.996 15.996 0 00-4.649 4.763m3.42 3.42a6.776 6.776 0 00-3.42-3.42" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    title: "Cloud & DevOps",
    titleAr: "السحابة و DevOps",
    description: "Scalable cloud architecture, CI/CD pipelines, and infrastructure automation on Google Cloud and self-hosted setups.",
    descriptionAr: "بنية سحابية قابلة للتوسع، خطوط CI/CD، وأتمتة البنية التحتية على Google Cloud والاستضافة الذاتية.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-7 h-7">
        <path d="M2.25 15a4.5 4.5 0 004.5 4.5H18a3.75 3.75 0 001.332-7.257 3 3 0 00-3.758-3.848 5.25 5.25 0 00-10.233 2.33A4.502 4.502 0 002.25 15z" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
];

export function ServicesPreview() {
  const { t } = useLocale();

  return (
    <section className="py-32 md:py-40 px-6 md:px-12 lg:px-20">
      <div className="max-w-[1400px] mx-auto">
        {/* Header - left aligned */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mb-8"
        >
          <p className="text-sm font-mono text-mawj-purple uppercase tracking-[0.2em] mb-6">
            {t("What We Do", "ما نقدمه")}
          </p>
          <h2 className="font-display font-bold text-[clamp(32px,5vw,64px)] leading-[1.08] text-white max-w-[700px]">
            {t("From Vision to ", "من الرؤية إلى ")}
            <span className="text-mawj-purple">{t("Reality.", "الواقع.")}</span>
          </h2>
        </motion.div>

        {/* Thin divider */}
        <motion.div
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="h-px bg-white/10 origin-left mb-20"
        />

        {/* Services grid - no cards, just open text */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-16 gap-y-20">
          {SERVICES.map((service, i) => (
            <motion.div
              key={service.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ delay: i * 0.08, duration: 0.5 }}
              className="group"
            >
              {/* Icon - just floating, no container */}
              <div className="text-mawj-purple mb-6 group-hover:translate-x-1 transition-transform duration-300">
                {service.icon}
              </div>

              <h3 className="font-display font-bold text-xl text-white mb-3 group-hover:text-mawj-purple transition-colors duration-300">
                {t(service.title, service.titleAr)}
              </h3>
              <p className="text-[15px] text-white/50 leading-relaxed">
                {t(service.description, service.descriptionAr)}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
