"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { Button } from "@/components/ui/Button";
import { useLocale } from "@/lib/locale-context";

// Intentionally hardcoded — featured projects are curated for the homepage
// and don't need to come from the CMS. Update this list manually.
const FEATURED_PROJECTS = [
  {
    slug: "snowlex",
    title: "SnowLex",
    description:
      "AI-powered legal research platform with 2M+ legal documents indexed and zero-hallucination citation enforcement.",
    descriptionAr:
      "منصة بحث قانوني مدعومة بالذكاء الاصطناعي مع أكثر من 2 مليون وثيقة قانونية مفهرسة وتطبيق صارم للاستشهادات.",
    thumbnail: "/images/projects/snowlex-thumb.png",
    techStack: ["Next.js", "Python", "Qdrant", "FastAPI"],
    type: "Case Study" as const,
    typeAr: "دراسة حالة" as const,
    color: "#14BFDB",
  },
  {
    slug: "rmts",
    title: "RMTS",
    description:
      "Wearable smart glove system for rheumatoid arthritis monitoring. 8th at Technofest out of 13,000+ projects.",
    descriptionAr:
      "نظام قفاز ذكي قابل للارتداء لمراقبة التهاب المفاصل الروماتويدي. المركز الثامن في Technofest من بين أكثر من 13,000 مشروع.",
    thumbnail: "/images/projects/rmts-thumb.png",
    techStack: ["Flutter", "ESP32", "BLE", "AI"],
    type: "Case Study" as const,
    typeAr: "دراسة حالة" as const,
    color: "#2a9de5",
  },
  {
    slug: "plant-ai",
    title: "Plant AI",
    description:
      "AI-powered plant identification and care companion. 1000+ species, cross-platform.",
    descriptionAr:
      "رفيق ذكي للتعرف على النباتات والعناية بها. أكثر من 1000 نوع، متعدد المنصات.",
    thumbnail: "/images/projects/plantai-thumb.png",
    techStack: ["Flutter", "Firebase", "Plant.id API"],
    type: "Product" as const,
    typeAr: "منتجنا" as const,
    color: "#1fbd00",
  },
];

export function FeaturedWork() {
  const { t } = useLocale();

  return (
    <section className="py-28 px-6 md:px-12 relative bg-mawj-black/50">
      <div className="max-w-[1200px] mx-auto">
        <div className="text-center mb-16">
          <SectionLabel>{t("Portfolio", "أعمالنا")}</SectionLabel>
          <SectionTitle>{t("Featured Projects", "مشاريع مميزة")}</SectionTitle>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {FEATURED_PROJECTS.map((project, i) => (
            <motion.div
              key={project.slug}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ delay: i * 0.1, duration: 0.5 }}
            >
              <Link href={`/portfolio/${project.slug}`} className="block group">
                <div className="relative bg-mawj-dark-surface rounded-xl border border-mawj-dark-border overflow-hidden transition-all duration-300 hover:border-mawj-purple/50 hover:shadow-[0_0_40px_rgba(157,16,255,0.12)] hover:-translate-y-1">
                  {/* Image */}
                  <div className="relative w-full aspect-[16/10] bg-mawj-dark-border overflow-hidden">
                    <Image
                      src={project.thumbnail}
                      alt={project.title}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    {/* Gradient overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-mawj-dark-surface/80 to-transparent" />
                  </div>

                  <div className="p-5">
                    <div className="flex items-center gap-2 mb-3">
                      <Badge variant="purple">{t(project.type, project.typeAr)}</Badge>
                    </div>
                    <h3 className="font-display font-bold text-lg mb-2 group-hover:text-mawj-purple transition-colors">
                      {project.title}
                    </h3>
                    <p className="text-sm text-mawj-text-secondary leading-relaxed mb-4 line-clamp-2">
                      {t(project.description, project.descriptionAr)}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {project.techStack.map((tech) => (
                        <span
                          key={tech}
                          className="text-[11px] font-mono text-mawj-gray px-2 py-0.5 rounded bg-mawj-dark/50 border border-mawj-dark-border"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>

        <div className="mt-12 text-center">
          <Button href="/portfolio" variant="ghost">
            {t("View All Projects", "عرض جميع المشاريع")}
          </Button>
        </div>
      </div>
    </section>
  );
}
