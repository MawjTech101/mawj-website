"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { OPEN_ADAM_EVENT } from "@/components/adam/AdamChat";
import { useLocale } from "@/lib/locale-context";

interface AgentProfile {
  name: string;
  nameAr: string;
  role: string;
  roleAr: string;
  bio: string;
  bioAr: string;
  status: string;
  statusAr: string;
  tags: string[];
  tagsAr: string[];
  image: string;
  imageWidth: number;
  imageHeight: number;
  cta?: "adam";
}

const AGENTS: AgentProfile[] = [
  {
    name: "Adam",
    nameAr: "آدم",
    role: "Your Guide to Mawj",
    roleAr: "دليلك إلى موج",
    bio: "Adam is Mawj's customer-facing AI assistant, and he lives right here on the website. Ask him anything about what we build, our past work, or how an engagement with Mawj works, in English or Arabic.",
    bioAr: "آدم هو مساعد موج الذكي، ويعيش هنا على الموقع. اسأله عن أي شيء حول ما نبنيه، أعمالنا السابقة، أو كيف يتم التعاون مع موج، بالعربية أو الإنجليزية.",
    status: "Live on this site",
    statusAr: "متواجد على الموقع",
    tags: ["Inbound Chat", "EN / AR", "Always Online"],
    tagsAr: ["محادثة فورية", "عربي / إنجليزي", "متاح دائماً"],
    image: "/agents/adam.png",
    imageWidth: 792,
    imageHeight: 1122,
    cta: "adam",
  },
  {
    name: "Mira",
    nameAr: "ميرا",
    role: "Opportunity Scout",
    roleAr: "مستكشفة الفرص",
    bio: "Mira is Mawj's outreach agent. She explores the MENA market, discovers companies, understands their needs, and connects them with the right Mawj solutions, often before we've even said hello.",
    bioAr: "ميرا هي وكيلة التواصل في موج. تستكشف سوق الشرق الأوسط وشمال أفريقيا، تكتشف الشركات، تفهم احتياجاتها، وتربطها بحلول موج المناسبة.",
    status: "Behind the scenes",
    statusAr: "خلف الكواليس",
    tags: ["Market Discovery", "Outreach", "MENA Region"],
    tagsAr: ["اكتشاف السوق", "التواصل", "الشرق الأوسط"],
    image: "/agents/mira-v3.png",
    imageWidth: 1194,
    imageHeight: 1600,
  },
];

const IMAGE_MASK =
  "radial-gradient(ellipse 72% 72% at 50% 45%, black 52%, transparent 94%)";

export function AgentsContent() {
  const { t } = useLocale();

  return (
    <div className="pt-36 pb-24 px-6 md:px-12 overflow-hidden">
      <div className="max-w-[1100px] mx-auto">
        {/* Header */}
        <div className="mb-8 md:mb-16 text-center">
          <span className="font-mono text-xs font-medium text-mawj-purple uppercase tracking-[0.2em] mb-6 block">
            {t("Our AI Team", "فريقنا الذكي")}
          </span>
          <h1 className="font-display font-bold text-[clamp(36px,6vw,60px)] leading-[1.1] mb-5">
            {t("Meet Our Agents", "تعرف على وكلائنا")}
          </h1>
          <p className="text-mawj-text-secondary text-lg leading-relaxed max-w-[560px] mx-auto">
            {t(
              "We don't just build AI agents for our clients. We work alongside our own, and Adam and Mira are part of the Mawj team.",
              "نحن لا نبني وكلاء الذكاء الاصطناعي لعملائنا فحسب، بل نعمل جنباً إلى جنب مع وكلائنا. آدم وميرا جزء من فريق موج."
            )}
          </p>
        </div>

        {/* Agents — vertical scroll, one section per agent */}
        {AGENTS.map((agent, i) => (
          <section
            key={agent.name}
            className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-16 items-center py-10 md:py-16"
          >
            {/* Character */}
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.7, ease: "easeOut" }}
              className={`relative ${i % 2 === 1 ? "md:order-2" : ""}`}
            >
              {/* soft purple glow behind the character */}
              <div className="absolute inset-x-12 top-12 bottom-12 rounded-full bg-mawj-purple/15 blur-3xl" />
              <Image
                src={agent.image}
                alt={agent.name}
                width={agent.imageWidth}
                height={agent.imageHeight}
                sizes="(max-width: 768px) 100vw, 520px"
                className="relative w-full max-w-[440px] mx-auto h-auto"
                style={{ maskImage: IMAGE_MASK, WebkitMaskImage: IMAGE_MASK }}
              />
            </motion.div>

            {/* Info */}
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.7, ease: "easeOut", delay: 0.15 }}
              className={`${i % 2 === 1 ? "md:order-1" : ""} text-center md:text-start`}
            >
              {/* Status */}
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-mawj-dark-border bg-mawj-dark-surface mb-6">
                <span className="relative flex w-2 h-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-mawj-purple opacity-60" />
                  <span className="relative inline-flex rounded-full w-2 h-2 bg-mawj-purple" />
                </span>
                <span className="text-xs font-medium text-white/90">
                  {t(agent.status, agent.statusAr)}
                </span>
              </div>

              <h2 className="font-display font-bold text-[clamp(34px,5vw,52px)] leading-[1.05] mb-2">
                {t(agent.name, agent.nameAr)}
              </h2>

              <p className="text-mawj-purple font-medium text-sm tracking-[0.15em] uppercase mb-6">
                {t(agent.role, agent.roleAr)}
              </p>

              <p className="text-mawj-text-secondary leading-relaxed text-base md:text-lg mb-7 max-w-[480px] mx-auto md:mx-0">
                {t(agent.bio, agent.bioAr)}
              </p>

              <div className="flex flex-wrap gap-2 justify-center md:justify-start">
                {agent.tags.map((tag, j) => (
                  <span
                    key={tag}
                    className="text-xs text-mawj-text-secondary/80 px-3 py-1.5 rounded-full border border-mawj-dark-border bg-mawj-dark-surface"
                  >
                    {t(tag, agent.tagsAr[j])}
                  </span>
                ))}
              </div>

              {agent.cta === "adam" && (
                <Button
                  onClick={() => window.dispatchEvent(new Event(OPEN_ADAM_EVENT))}
                  className="mt-8"
                >
                  {t("Chat with Adam", "تحدث مع آدم")}
                </Button>
              )}
            </motion.div>

            {/* Divider between agents */}
            {i < AGENTS.length - 1 && (
              <div className="md:col-span-2 mt-10 md:mt-16 h-px bg-gradient-to-r from-transparent via-mawj-dark-border/40 to-transparent" />
            )}
          </section>
        ))}
      </div>
    </div>
  );
}
