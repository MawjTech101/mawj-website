"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { useLocale } from "@/lib/locale-context";

interface FounderCardProps {
  name: string;
  nameAr?: string;
  title: string;
  titleAr?: string;
  bio: string;
  bioAr?: string;
  expertise: string[];
  expertiseAr?: string[];
  photo?: string;
  index: number;
}

export function FounderCard({
  name,
  nameAr,
  title,
  titleAr,
  bio,
  bioAr,
  expertise,
  expertiseAr,
  photo,
  index,
}: FounderCardProps) {
  const { t } = useLocale();

  const displayExpertise = expertiseAr
    ? expertise.map((skill, i) => t(skill, expertiseAr[i]))
    : expertise;

  const initials = name
    .split(" ")
    .map((n) => n[0])
    .join("");

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.2, duration: 0.6, ease: "easeOut" }}
      className="group"
    >
      <div className="rounded-2xl border border-mawj-dark-border bg-mawj-dark-surface overflow-hidden hover:border-mawj-purple/30 transition-colors duration-300">
        {/* Photo */}
        {photo ? (
          <div className="relative w-full aspect-[3/4] overflow-hidden">
            <Image
              src={photo}
              alt={name}
              fill
              sizes="(max-width: 768px) 100vw, 400px"
              className="object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-mawj-dark-surface via-transparent to-transparent" />
          </div>
        ) : (
          <div className="w-full aspect-[3/4] bg-mawj-purple/5 flex items-center justify-center">
            <span className="text-6xl font-display font-bold text-mawj-purple/40">
              {initials}
            </span>
          </div>
        )}

        {/* Info */}
        <div className="px-6 pb-6 -mt-12 relative z-10">
          <h3 className="font-display font-bold text-2xl leading-tight mb-1">
            {t(name, nameAr)}
          </h3>

          <p className="text-mawj-purple font-medium text-xs tracking-wide uppercase mb-4">
            {t(title, titleAr)}
          </p>

          <p className="text-mawj-text-secondary leading-relaxed text-sm mb-5">
            {t(bio, bioAr)}
          </p>

          {/* Expertise */}
          <div className="flex flex-wrap gap-2">
            {displayExpertise.map((skill) => (
              <span
                key={skill}
                className="text-xs text-mawj-text-secondary/70 px-2.5 py-1 rounded-full border border-mawj-dark-border bg-mawj-dark"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
