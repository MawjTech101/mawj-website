"use client";

import { motion } from "framer-motion";
import { useLocale } from "@/lib/locale-context";

interface Milestone {
  year: string;
  title: string;
  titleAr?: string;
  description: string;
  descriptionAr?: string;
  sector: string;
  sectorAr?: string;
  image?: string;
}

interface JourneyTimelineProps {
  milestones: Milestone[];
}

export function JourneyTimeline({ milestones }: JourneyTimelineProps) {
  const { t } = useLocale();

  if (milestones.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="text-center py-20"
      >
        <div className="text-mawj-purple mb-5">
          <svg className="w-8 h-8 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
          </svg>
        </div>
        <p className="text-mawj-text-secondary text-base">
          {t("Our timeline is being crafted. Check back soon.", "جدولنا الزمني قيد الإعداد. تابعنا قريباً.")}
        </p>
      </motion.div>
    );
  }

  return (
    <div className="relative max-w-[800px] mx-auto">
      {/* Vertical timeline line */}
      <div className="absolute left-6 md:left-1/2 md:-translate-x-px top-0 bottom-0 w-px bg-gradient-to-b from-mawj-purple/30 via-mawj-purple/10 to-transparent" />

      <div className="space-y-16">
        {milestones.map((milestone, i) => {
          const isLeft = i % 2 === 0;

          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ delay: i * 0.1, duration: 0.6, ease: "easeOut" }}
              className={`relative flex items-start ${
                isLeft ? "md:flex-row" : "md:flex-row-reverse"
              }`}
            >
              {/* Timeline node — aligned with year */}
              <div className="absolute left-6 md:left-1/2 -translate-x-1/2 z-10 flex flex-col items-center">
                <div className="w-3 h-3 rounded-full bg-mawj-purple mt-1" />
              </div>

              {/* Spacer for mobile */}
              <div className="w-14 md:hidden flex-shrink-0" />

              {/* Content -- open, no card */}
              <div
                className={`flex-1 ${
                  isLeft
                    ? "md:w-1/2 md:pr-10 md:text-right"
                    : "md:w-1/2 md:pl-10 md:text-left"
                }`}
              >
                <div
                  className={`flex items-center gap-3 mb-3 ${
                    isLeft ? "md:justify-end" : "md:justify-start"
                  }`}
                >
                  <span className="font-mono text-sm font-semibold text-mawj-purple tracking-wider">
                    {milestone.year}
                  </span>
                  <span className="text-xs text-mawj-text-secondary/50 uppercase tracking-wider">
                    {t(milestone.sector, milestone.sectorAr)}
                  </span>
                </div>

                <h3 className="font-display font-bold text-xl mb-2">
                  {t(milestone.title, milestone.titleAr)}
                </h3>
                <p className="text-mawj-text-secondary leading-relaxed">
                  {t(milestone.description, milestone.descriptionAr)}
                </p>

                {milestone.image && (
                  <div className={`mt-5 w-full max-w-[300px] aspect-square rounded-xl overflow-hidden bg-mawj-dark-surface border border-mawj-dark-border ${isLeft ? "md:ml-auto" : ""}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={milestone.image}
                      alt={milestone.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
              </div>

              {/* Empty spacer for desktop */}
              <div className="hidden md:block md:w-1/2" />
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
