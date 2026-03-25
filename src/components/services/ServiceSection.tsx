"use client";

import { motion } from "framer-motion";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";

interface ServiceSectionProps {
  title: string;
  description: string;
  capabilities: string[];
  index: number;
}

export function ServiceSection({
  title,
  description,
  capabilities,
  index,
}: ServiceSectionProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.1, duration: 0.5 }}
    >
      <Card className="p-8 md:p-10" hover={false}>
        <div className="flex flex-col md:flex-row md:items-start gap-8">
          {/* Number */}
          <span className="font-display font-bold text-5xl text-mawj-purple opacity-30 shrink-0">
            0{index + 1}
          </span>

          <div className="flex-1">
            <h3 className="font-display font-bold text-2xl mb-4">{title}</h3>
            <p className="text-mawj-text-secondary leading-relaxed mb-6">
              {description}
            </p>
            <div className="flex flex-wrap gap-2">
              {capabilities.map((cap) => (
                <Badge key={cap} variant="purple">
                  {cap}
                </Badge>
              ))}
            </div>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}
