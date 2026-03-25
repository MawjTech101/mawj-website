"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { WaveBackground } from "@/components/ui/WaveBackground";
import { useLocale } from "@/lib/locale-context";

export function Hero() {
  const { t } = useLocale();

  return (
    <section className="relative min-h-screen flex items-center overflow-hidden">
      {/* Wave lines background */}
      <WaveBackground />

      {/* Soft purple glow accents */}
      <div className="absolute -top-40 -right-40 w-[800px] h-[800px] rounded-full bg-mawj-purple/6 blur-[150px] pointer-events-none" />
      <div className="absolute top-1/3 -left-20 w-[400px] h-[400px] rounded-full bg-mawj-purple/4 blur-[100px] pointer-events-none" />

      <div className="relative z-10 max-w-[1200px] mx-auto px-6 md:px-12 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Left — Text */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
          >
            <span className="inline-block text-xs text-mawj-purple uppercase tracking-[0.2em] mb-6 px-3 py-1.5 border border-mawj-purple/30 rounded-full bg-mawj-purple/5 font-medium">
              {t("Software Engineering & AI", "هندسة البرمجيات والذكاء الاصطناعي")}
            </span>

            {/* TODO: Consider fetching hero text from CMS once content is finalized */}
            <h1 className="font-display font-bold text-[clamp(36px,6vw,64px)] leading-[1.05] tracking-tight mb-6">
              <span className="text-mawj-purple">
                {t("Ride the Wave", "اركب الموجة")}
              </span>
              <br />
              {t("of Innovation.", "نحو الابتكار.")}
            </h1>

            {/* TODO: Consider fetching hero subtitle from CMS once content is finalized */}
            <p className="text-lg text-mawj-text-secondary max-w-[480px] mb-10 leading-relaxed">
              {t(
                "At Mawj, we take your idea from concept to launch — delivering seamless platforms that scale with purpose.",
                "في موج، نأخذ فكرتك من المفهوم إلى الإطلاق — نبني منصات متكاملة تنمو مع هدفك."
              )}
            </p>

            <div className="flex flex-col sm:flex-row items-start gap-4">
              <Button href="/portfolio">
                {t("View Our Work", "شاهد أعمالنا")}
              </Button>
              <Button href="/contact" variant="ghost">
                {t("Schedule a Call", "احجز مكالمة")}
              </Button>
            </div>
          </motion.div>

          {/* Right — Mockup images */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, delay: 0.2, ease: "easeOut" }}
            className="relative hidden lg:block"
          >
            <div className="relative w-full h-[500px]">
              {/* Main mockup */}
              <div className="absolute top-0 right-0 w-[380px] h-[260px] rounded-xl overflow-hidden border border-mawj-dark-border shadow-lg bg-mawj-dark-surface">
                <Image
                  src="/images/hero/mockup-1.png"
                  alt="Project mockup"
                  fill
                  className="object-cover"
                  priority
                />
              </div>
              {/* Secondary mockup */}
              <div className="absolute top-[140px] left-0 w-[300px] h-[200px] rounded-xl overflow-hidden border border-mawj-dark-border shadow-lg bg-mawj-dark-surface">
                <Image
                  src="/images/hero/mockup-2.png"
                  alt="Project mockup"
                  fill
                  className="object-cover"
                />
              </div>
              {/* Phone mockup */}
              <div className="absolute bottom-0 right-[60px] w-[160px] h-[280px] rounded-2xl overflow-hidden border border-mawj-dark-border shadow-lg bg-mawj-dark-surface">
                <Image
                  src="/images/hero/mockup-3.png"
                  alt="Mobile app mockup"
                  fill
                  className="object-cover"
                />
              </div>

              {/* Purple glow behind mockups */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] rounded-full bg-mawj-purple/15 blur-[80px] -z-10" />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
