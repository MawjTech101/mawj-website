"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { useLocale } from "@/lib/locale-context";

const PROJECTS = [
  {
    name: "snowLEX",
    type: "Legal AI Platform",
    typeAr: "منصة ذكاء اصطناعي قانونية",
    status: "In Production",
    statusAr: "في الإنتاج",
    stat: "2M+",
    statLabel: "documents indexed",
    statLabelAr: "وثيقة مفهرسة",
    description:
      "AI-powered legal research platform with zero-hallucination citation enforcement. Built from scratch by two engineers. Now commercial and generating revenue.",
    descriptionAr:
      "منصة بحث قانوني مدعومة بالذكاء الاصطناعي مع تطبيق صارم للاستشهادات. بُنيت بالكامل بواسطة مهندسَين. تجارية الآن وتحقق إيرادات.",
    tech: ["Next.js", "Python", "Qdrant", "FastAPI"],
    slug: "snowlex",
    color: "#14BFDB",
  },
  {
    name: "Tigflo",
    type: "Medical System",
    typeAr: "نظام طبي",
    status: "Near Launch",
    statusAr: "قرب الإطلاق",
    stat: "1.5+",
    statLabel: "years in development",
    statLabelAr: "سنة تطوير",
    description:
      "Complete medical platform: patient management, internal dashboards, and public website. Full-stack development, UI/UX design, architecture, and team management.",
    descriptionAr:
      "منصة طبية متكاملة: إدارة مرضى، لوحات تحكم داخلية، وموقع إلكتروني. تطوير كامل، تصميم واجهات، هندسة معمارية، وإدارة فريق.",
    tech: ["React", "Node.js", "PostgreSQL", "UI/UX"],
    slug: null,
    color: "#10B981",
  },
  {
    name: "RMTS",
    type: "Smart Wearable",
    typeAr: "جهاز ذكي قابل للارتداء",
    status: "Teknofest Top 8",
    statusAr: "تكنوفست المركز الثامن",
    stat: "Top 8",
    statLabel: "out of 13,000+ projects",
    statLabelAr: "من أصل 13,000+ مشروع",
    description:
      "Wearable smart glove for rheumatoid arthritis monitoring. Ranked 8th at Teknofest competition out of 13,000+ projects worldwide.",
    descriptionAr:
      "قفاز ذكي قابل للارتداء لمراقبة التهاب المفاصل الروماتويدي. المركز الثامن في مسابقة تكنوفست من بين أكثر من 13,000 مشروع.",
    tech: ["Flutter", "ESP32", "BLE", "AI"],
    slug: "rmts",
    color: "#2A9DE5",
  },
  {
    name: "Plant AI",
    type: "Mobile App",
    typeAr: "تطبيق موبايل",
    status: "Launching Soon",
    statusAr: "قريباً",
    stat: "1,000+",
    statLabel: "plant species",
    statLabelAr: "نوع نبات",
    description:
      "AI-powered plant identification and care companion. Cross-platform mobile app with 1,000+ species recognition.",
    descriptionAr:
      "رفيق ذكي للتعرف على النباتات والعناية بها. تطبيق متعدد المنصات مع التعرف على أكثر من 1,000 نوع.",
    tech: ["Flutter", "Firebase", "Plant.id API"],
    slug: "plant-ai",
    color: "#1FBD00",
  },
  {
    name: "Native",
    type: "Nutrition App",
    typeAr: "تطبيق تغذية",
    status: "Early Access",
    statusAr: "وصول مبكر",
    stat: "Türkiye",
    statLabel: "first launch market",
    statLabelAr: "أول سوق للإطلاق",
    description:
      "A nutrition app built around the food that's actually sold where you live: local ingredients, honest portions, and diet plans in your own cuisine. Launching first in Türkiye.",
    descriptionAr:
      "تطبيق تغذية مبني حول الطعام المتوفر فعلاً حيث تعيش: مكونات محلية، حصص واقعية، وخطط غذائية من مطبخك. ينطلق أولاً في تركيا.",
    tech: ["Next.js", "TypeScript", "Tailwind CSS"],
    slug: "native",
    color: "#34D399",
  },
];

export function ProjectShowcase() {
  const { t } = useLocale();

  return (
    <section className="py-32 md:py-40 px-6 md:px-12 lg:px-20">
      <div className="max-w-[1400px] mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="mb-20"
        >
          <p className="text-sm font-mono text-mawj-purple uppercase tracking-[0.2em] mb-6">
            {t("Built, Not Pitched", "بُنيت، لم تُعرض فقط")}
          </p>
          <h2 className="font-display font-bold text-[clamp(32px,5vw,56px)] leading-[1.1] text-white max-w-[700px]">
            {t(
              "Real systems. Real users. Real revenue.",
              "أنظمة حقيقية. مستخدمون حقيقيون. إيرادات حقيقية."
            )}
          </h2>
        </motion.div>

        {/* Projects */}
        <div className="space-y-0">
          {PROJECTS.map((project, i) => (
            <motion.div
              key={project.name}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1, duration: 0.5 }}
              className="group border-t border-white/[0.06] py-12 md:py-16"
            >
              <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 items-start">
                {/* Left — name + type + status */}
                <div className="md:col-span-3">
                  <h3 className="font-display font-bold text-2xl md:text-3xl text-white mb-2 group-hover:text-mawj-purple transition-colors duration-300">
                    {project.name}
                  </h3>
                  <p className="text-white/40 text-sm mb-3">
                    {t(project.type, project.typeAr)}
                  </p>
                  <span
                    className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider"
                    style={{ color: project.color }}
                  >
                    <span
                      className="w-1.5 h-1.5 rounded-full"
                      style={{ backgroundColor: project.color }}
                    />
                    {t(project.status, project.statusAr)}
                  </span>
                </div>

                {/* Middle — description */}
                <div className="md:col-span-5">
                  <p className="text-white/50 leading-relaxed">
                    {t(project.description, project.descriptionAr)}
                  </p>
                  <div className="flex flex-wrap gap-3 mt-5">
                    {project.tech.map((tech) => (
                      <span
                        key={tech}
                        className="text-xs font-mono text-white/30"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Right — key stat */}
                <div className="md:col-span-3 md:text-right">
                  <p
                    className="font-display font-bold text-4xl md:text-5xl leading-none mb-1"
                    style={{ color: project.color }}
                  >
                    {project.stat}
                  </p>
                  <p className="text-xs text-white/30 font-mono uppercase tracking-wider">
                    {t(project.statLabel, project.statLabelAr)}
                  </p>
                </div>

                {/* Arrow link */}
                <div className="md:col-span-1 flex md:items-center md:justify-end">
                  {project.slug ? (
                    <Link
                      href={`/portfolio/${project.slug}`}
                      className="text-white/20 hover:text-mawj-purple transition-colors"
                      aria-label={`View ${project.name}`}
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        className="w-6 h-6"
                      >
                        <path
                          d="M4.5 19.5l15-15m0 0H8.25m11.25 0v11.25"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </Link>
                  ) : (
                    <span className="text-white/10">
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        className="w-6 h-6"
                      >
                        <path
                          d="M4.5 19.5l15-15m0 0H8.25m11.25 0v11.25"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </span>
                  )}
                </div>
              </div>
            </motion.div>
          ))}

          {/* Bottom border */}
          <div className="border-t border-white/[0.06]" />
        </div>
      </div>
    </section>
  );
}
