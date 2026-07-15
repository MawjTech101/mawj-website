"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { useLocale } from "@/lib/locale-context";
import type { Project } from "@/lib/types";

import { LOGO_CARD_BG } from "./ProjectCard";

interface ProjectDetailProps {
  project: Project;
}

/* Shared fade-up variant for sections */
const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0 },
};

function SectionBlock({
  label,
  children,
  delay = 0,
}: {
  label: string;
  children: React.ReactNode;
  delay?: number;
}) {
  return (
    <motion.section
      variants={fadeUp}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.5, delay, ease: "easeOut" }}
      className="mb-24"
    >
      <span className="font-mono text-xs font-medium text-mawj-purple uppercase tracking-[0.2em] mb-6 block">
        {label}
      </span>
      {children}
    </motion.section>
  );
}

export function ProjectDetail({ project }: ProjectDetailProps) {
  const { t } = useLocale();

  const featuresList = project.features
    ? project.features.split("\n").filter(Boolean)
    : [];

  const impactList = project.impact
    ? project.impact.split("\n").filter(Boolean)
    : [];

  return (
    <div>
      {/* ========== HERO ========== */}
      <section className="relative pt-36 pb-20 overflow-hidden">
        {/* Background accent */}
        <div
          className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[350px] rounded-full blur-[160px] pointer-events-none opacity-10"
          style={{ background: project.color || "#A855F7" }}
        />

        <div className="relative max-w-[1000px] mx-auto px-6 md:px-12">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          >
            {/* Back nav */}
            <Link
              href="/portfolio"
              className="inline-flex items-center gap-2 text-sm text-mawj-text-secondary hover:text-mawj-purple transition-colors mb-12 group"
            >
              <span className="transition-transform duration-200 group-hover:-translate-x-1 rtl:group-hover:translate-x-1">
                &larr;
              </span>
              {t("Back to Portfolio", "العودة إلى الأعمال")}
            </Link>

            {/* Categories -- simple inline text */}
            <div className="flex items-center gap-4 mb-6 flex-wrap">
              <span
                className="text-xs font-semibold uppercase tracking-wider"
                style={{ color: project.color || "#A855F7" }}
              >
                {project.project_type === "case-study"
                  ? t("Case Study", "دراسة حالة")
                  : t("Our Product", "منتجنا")}
              </span>
              {project.categories.map((cat) => (
                <span key={cat} className="text-xs text-mawj-text-secondary/50 font-mono">
                  {cat}
                </span>
              ))}
            </div>

            {/* Title */}
            <h1 className="font-display font-bold text-[clamp(36px,6vw,64px)] leading-[1.05] mb-8 tracking-tight">
              {t(project.title, project.title_ar || project.title)}
            </h1>

            {/* Short description */}
            <p className="text-lg md:text-xl text-mawj-text-secondary leading-relaxed max-w-[700px]">
              {t(
                project.short_description,
                project.short_description_ar || project.short_description
              )}
            </p>

            {/* Quick actions */}
            {project.project_link && (
              <div className="mt-10">
                <Button
                  href={project.project_link}
                  className="inline-flex items-center gap-2"
                >
                  {t("Visit Project", "زيارة المشروع")} &rarr;
                </Button>
              </div>
            )}
          </motion.div>
        </div>

        {/* Bottom line */}
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-mawj-dark-border/40 to-transparent" />
      </section>

      {/* ========== CONTENT ========== */}
      <div className="max-w-[1000px] mx-auto px-6 md:px-12 py-20">
        {/* Thumbnail */}
        {project.thumbnail && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.15, ease: "easeOut" }}
            className="relative w-full aspect-video rounded-lg overflow-hidden mb-24 border border-white/[0.06]"
            style={
              /\.png(\?.*)?$/i.test(project.thumbnail)
                ? { background: LOGO_CARD_BG[project.slug] ?? "#ffffff" }
                : undefined
            }
          >
            <Image
              src={project.thumbnail}
              alt={t(project.title, project.title_ar || project.title)}
              fill
              className={
                /\.png(\?.*)?$/i.test(project.thumbnail)
                  ? "object-contain p-12"
                  : "object-cover"
              }
              priority
            />
            {/* Subtle color line at bottom */}
            <div
              className="absolute bottom-0 left-0 right-0 h-[2px]"
              style={{ background: project.color || "#A855F7" }}
            />
          </motion.div>
        )}

        {/* About / Long description */}
        <SectionBlock label={t("About", "حول المشروع")}>
          <div className="text-mawj-text-secondary leading-relaxed whitespace-pre-line text-base md:text-lg max-w-[720px]">
            {t(
              project.long_description,
              project.long_description_ar || project.long_description
            )}
          </div>
        </SectionBlock>

        {/* Challenge -- open layout with left accent */}
        {project.challenge && (
          <SectionBlock label={t("The Challenge", "التحدي")} delay={0.05}>
            <div className="relative pl-8 rtl:pl-0 rtl:pr-8">
              <div
                className="absolute top-0 left-0 rtl:left-auto rtl:right-0 w-[2px] h-full rounded-full"
                style={{ background: project.color || "#A855F7" }}
              />
              <p className="text-mawj-text-secondary leading-relaxed text-base md:text-lg max-w-[680px]">
                {t(
                  project.challenge,
                  project.challenge_ar || project.challenge
                )}
              </p>
            </div>
          </SectionBlock>
        )}

        {/* Features */}
        {featuresList.length > 0 && (
          <SectionBlock label={t("Features", "الميزات")} delay={0.05}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-5 gap-x-12">
              {featuresList.map((feature, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.04, duration: 0.3 }}
                  className="flex items-start gap-4"
                >
                  <span
                    className="mt-2 w-1.5 h-1.5 rounded-full flex-shrink-0"
                    style={{ background: project.color || "#A855F7" }}
                  />
                  <span className="text-base text-mawj-text-secondary leading-relaxed">
                    {feature}
                  </span>
                </motion.div>
              ))}
            </div>
          </SectionBlock>
        )}

        {/* Journey / Timeline */}
        {project.journey.length > 0 && (
          <SectionBlock label={t("Journey", "المسيرة")} delay={0.05}>
            <div className="relative">
              {/* Vertical line */}
              <div
                className="absolute left-[11px] rtl:left-auto rtl:right-[11px] top-0 bottom-0 w-px"
                style={{
                  background: `linear-gradient(to bottom, ${project.color || "#A855F7"}30, transparent)`,
                }}
              />

              <div className="space-y-10">
                {project.journey.map((step, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 12 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.08, duration: 0.35 }}
                    className="relative flex gap-6 group"
                  >
                    {/* Dot */}
                    <div className="relative flex-shrink-0 mt-1.5">
                      <div
                        className="w-[22px] h-[22px] rounded-full border-2 flex items-center justify-center"
                        style={{ borderColor: project.color || "#A855F7" }}
                      >
                        <div
                          className="w-2 h-2 rounded-full"
                          style={{ background: project.color || "#A855F7" }}
                        />
                      </div>
                    </div>

                    {/* Content */}
                    <div className="flex-1">
                      <span
                        className="text-[11px] font-mono font-semibold uppercase tracking-wider mb-1.5 block"
                        style={{ color: project.color || "#A855F7" }}
                      >
                        {t("Phase", "المرحلة")} {i + 1}
                      </span>
                      <h3 className="font-display font-semibold text-lg mb-2">
                        {t(step.title, step.title_ar || step.title)}
                      </h3>
                      <p className="text-mawj-text-secondary leading-relaxed">
                        {t(
                          step.description,
                          step.description_ar || step.description
                        )}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </SectionBlock>
        )}

        {/* Impact */}
        {impactList.length > 0 && (
          <SectionBlock label={t("Impact", "الأثر")} delay={0.05}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
              {impactList.map((item, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.06, duration: 0.3 }}
                  className="relative pl-6 rtl:pl-0 rtl:pr-6"
                >
                  <div
                    className="absolute top-0 left-0 rtl:left-auto rtl:right-0 w-[2px] h-full rounded-full opacity-40"
                    style={{ background: project.color || "#A855F7" }}
                  />
                  <p className="text-base text-mawj-text-secondary leading-relaxed">
                    {item}
                  </p>
                </motion.div>
              ))}
            </div>
          </SectionBlock>
        )}

        {/* Gallery */}
        {project.images && project.images.filter((img) => img !== project.thumbnail).length > 0 && (
          <SectionBlock label={t("Gallery", "المعرض")} delay={0.05}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {project.images.filter((img) => img !== project.thumbnail).map((img, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.08, duration: 0.35 }}
                  className="relative aspect-video rounded-lg overflow-hidden border border-white/[0.06]"
                >
                  <Image
                    src={img}
                    alt={`${project.title} screenshot ${i + 1}`}
                    fill
                    className="object-cover"
                  />
                </motion.div>
              ))}
            </div>
          </SectionBlock>
        )}

        {/* Tech Stack */}
        <SectionBlock label={t("Tech Stack", "التقنيات")} delay={0.05}>
          <div className="flex flex-wrap gap-x-6 gap-y-3">
            {project.tech_stack.map((tech, i) => (
              <motion.span
                key={tech}
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.03, duration: 0.25 }}
                className="text-base text-mawj-text-secondary hover:text-mawj-purple transition-colors duration-200"
              >
                {tech}
              </motion.span>
            ))}
          </div>
        </SectionBlock>

        {/* Thin divider */}
        <div className="h-px bg-mawj-dark-border/30 mb-12" />

        {/* Bottom CTA */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4 }}
          className="flex flex-col sm:flex-row items-start gap-4"
        >
          {project.project_link && (
            <Button
              href={project.project_link}
              className="inline-flex items-center gap-2"
            >
              {t("Visit Project", "زيارة المشروع")} &rarr;
            </Button>
          )}
          <Button href="/portfolio" variant="ghost">
            {t("View All Projects", "عرض جميع المشاريع")}
          </Button>
        </motion.div>
      </div>
    </div>
  );
}
