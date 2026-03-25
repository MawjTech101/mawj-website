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
}

interface JourneyTimelineProps {
  milestones: Milestone[];
}

export function JourneyTimeline({ milestones }: JourneyTimelineProps) {
  const { t } = useLocale();

  if (milestones.length === 0) {
    return (
      <div className="text-center py-16">
        <p className="text-mawj-text-secondary">{t("Coming soon.", "قريبًا.")}</p>
      </div>
    );
  }

  return (
    <div className="relative">
      {/* Timeline line */}
      <div className="absolute left-4 md:left-1/2 top-0 bottom-0 w-px bg-mawj-dark-border" />

      <div className="space-y-12">
        {milestones.map((milestone, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1, duration: 0.5 }}
            className={`relative flex flex-col md:flex-row items-start gap-8 ${
              i % 2 === 0 ? "md:flex-row" : "md:flex-row-reverse"
            }`}
          >
            {/* Dot */}
            <div className="absolute left-4 md:left-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-mawj-purple border-2 border-mawj-dark z-10 mt-2" />

            {/* Content */}
            <div
              className={`ml-12 md:ml-0 md:w-1/2 ${
                i % 2 === 0 ? "md:pr-12 md:text-right" : "md:pl-12"
              }`}
            >
              <span className="font-mono text-xs text-mawj-purple uppercase tracking-wider">
                {milestone.year} &middot; {t(milestone.sector, milestone.sectorAr)}
              </span>
              <h3 className="font-display font-semibold text-lg mt-1 mb-2">
                {t(milestone.title, milestone.titleAr)}
              </h3>
              <p className="text-sm text-mawj-text-secondary leading-relaxed">
                {t(milestone.description, milestone.descriptionAr)}
              </p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
