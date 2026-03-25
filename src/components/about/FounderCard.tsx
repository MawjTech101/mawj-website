"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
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

  const displayExpertise = expertiseAr ? expertise.map((skill, i) => t(skill, expertiseAr[i])) : expertise;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.15, duration: 0.5 }}
    >
      <Card className="flex flex-col items-center text-center p-8">
        {photo ? (
          <div className="relative w-28 h-28 rounded-full overflow-hidden mb-6 border-2 border-mawj-purple">
            <Image src={photo} alt={name} fill className="object-cover" />
          </div>
        ) : (
          <div className="w-28 h-28 rounded-full mb-6 border-2 border-mawj-dark-border bg-mawj-dark flex items-center justify-center">
            <span className="text-3xl font-display font-bold text-mawj-purple">
              {name
                .split(" ")
                .map((n) => n[0])
                .join("")}
            </span>
          </div>
        )}
        <h3 className="font-display font-bold text-xl mb-1">{t(name, nameAr)}</h3>
        <p className="text-sm text-mawj-purple font-medium mb-4">{t(title, titleAr)}</p>
        <p className="text-sm text-mawj-text-secondary leading-relaxed mb-6">
          {t(bio, bioAr)}
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          {displayExpertise.map((skill) => (
            <Badge key={skill}>{skill}</Badge>
          ))}
        </div>
      </Card>
    </motion.div>
  );
}
