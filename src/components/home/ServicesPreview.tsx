"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { Button } from "@/components/ui/Button";
import { useLocale } from "@/lib/locale-context";

export function ServicesPreview() {
  const { t } = useLocale();

  const SERVICES = [
    {
      title: t("Custom Software", "برمجيات مخصصة"),
      description: t(
        "Tailored custom software with full front-end and back-end development for scalable solutions.",
        "برمجيات مخصصة مع تطوير واجهات أمامية وخلفية كاملة لحلول قابلة للتوسع."
      ),
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-8 h-8">
          <path d="M16 8l4 4-4 4M8 8l-4 4 4 4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ),
    },
    {
      title: t("AI & Data Science", "الذكاء الاصطناعي وعلوم البيانات"),
      description: t(
        "AI models and data solutions that turn information into smart decisions.",
        "نماذج ذكاء اصطناعي وحلول بيانات تحوّل المعلومات إلى قرارات ذكية."
      ),
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-8 h-8">
          <path d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ),
    },
    {
      title: t("QA / Testing", "ضمان الجودة / الاختبار"),
      description: t(
        "End-to-end QA to ensure reliability, with automated and manual testing.",
        "ضمان جودة شامل لضمان الموثوقية، مع اختبارات آلية ويدوية."
      ),
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-8 h-8">
          <path d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ),
    },
    {
      title: t("Mobile App Development", "تطوير تطبيقات الموبايل"),
      description: t(
        "Mobile app development for Android and iOS, built for speed and usability.",
        "تطوير تطبيقات للأندرويد و iOS، مبنية للسرعة وسهولة الاستخدام."
      ),
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-8 h-8">
          <path d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ),
    },
    {
      title: t("UX / UI", "تصميم واجهات المستخدم"),
      description: t(
        "Clean, engaging designs that enhance user experience and interaction.",
        "تصاميم نظيفة وجذابة تعزز تجربة المستخدم والتفاعل."
      ),
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-8 h-8">
          <path d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ),
    },
    {
      title: t("Cloud & Infrastructure", "البنية التحتية السحابية"),
      description: t(
        "Secure, scalable cloud systems with smooth deployment and monitoring.",
        "أنظمة سحابية آمنة وقابلة للتوسع مع نشر سلس ومراقبة مستمرة."
      ),
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-8 h-8">
          <path d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ),
    },
  ];

  return (
    <section className="py-28 px-6 md:px-12 relative">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[500px] h-[500px] rounded-full bg-mawj-purple/3 blur-[120px] pointer-events-none" />

      <div className="max-w-[1200px] mx-auto relative">
        <div className="text-center mb-16">
          <SectionLabel>{t("From Vision to Reality", "من الرؤية إلى الواقع")}</SectionLabel>
          <SectionTitle className="!mb-3">
            {t("Custom Software Expertise", "خبرة البرمجيات المخصصة")}
          </SectionTitle>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {SERVICES.map((service, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ delay: i * 0.08, duration: 0.5 }}
            >
              <div className="group relative bg-mawj-dark-surface rounded-2xl border border-mawj-dark-border overflow-hidden transition-all duration-300 hover:border-mawj-purple/40 hover:shadow-[0_0_40px_rgba(157,16,255,0.1)]">
                {/* Wave banner image at top */}
                <div className="relative h-24 overflow-hidden">
                  <Image
                    src="/images/Waves.png"
                    alt=""
                    fill
                    className="object-cover"
                    aria-hidden="true"
                  />
                </div>

                {/* Content */}
                <div className="p-6 pt-5">
                  {/* Icon + Title row */}
                  <div className="flex items-center gap-3 mb-4">
                    <div className="text-mawj-purple shrink-0">
                      {service.icon}
                    </div>
                    <h3 className="font-display font-bold text-lg">
                      {service.title}
                    </h3>
                  </div>

                  <p className="text-sm text-mawj-text-secondary leading-relaxed">
                    {service.description}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="mt-12 text-center">
          <Button href="/services" variant="ghost">
            {t("View All Services", "عرض جميع الخدمات")}
          </Button>
        </div>
      </div>
    </section>
  );
}
