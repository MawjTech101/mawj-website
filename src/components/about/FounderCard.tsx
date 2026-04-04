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
    >
      {/* Open layout -- no card wrapper */}
      <div className="flex flex-col items-center md:items-start text-center md:text-left">
        {/* Photo / Avatar */}
        {photo ? (
          <div className="relative w-28 h-28 rounded-full overflow-hidden mb-8 ring-2 ring-mawj-purple/20 ring-offset-4 ring-offset-[#1A1A1A]">
            <Image
              src={photo}
              alt={name}
              fill
              className="object-cover"
            />
          </div>
        ) : (
          <div className="w-28 h-28 rounded-full bg-mawj-purple/10 flex items-center justify-center mb-8 ring-2 ring-mawj-purple/20 ring-offset-4 ring-offset-[#1A1A1A]">
            <span className="text-3xl font-display font-bold text-mawj-purple">
              {initials}
            </span>
          </div>
        )}

        {/* Name */}
        <h3 className="font-display font-bold text-2xl md:text-3xl leading-tight mb-2">
          {t(name, nameAr)}
        </h3>

        {/* Title */}
        <p className="text-mawj-purple font-medium text-sm tracking-wide uppercase mb-6">
          {t(title, titleAr)}
        </p>

        {/* Bio */}
        <p className="text-mawj-text-secondary leading-relaxed text-base mb-8 max-w-[380px]">
          {t(bio, bioAr)}
        </p>

        {/* Expertise -- simple text tags, no badge boxes */}
        <div className="flex flex-wrap gap-x-4 gap-y-2 justify-center md:justify-start">
          {displayExpertise.map((skill, i) => (
            <span
              key={skill}
              className="text-sm text-mawj-text-secondary/70 font-mono"
            >
              {skill}
              {i < displayExpertise.length - 1 && (
                <span className="text-mawj-dark-border ml-4">/</span>
              )}
            </span>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
