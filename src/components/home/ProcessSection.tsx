"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { useLocale } from "@/lib/locale-context";
import { getProjects } from "@/services/portfolio.service";

// Rotating photo album: moments from events and competitions, mixed with
// project photos pulled from the projects database at runtime.
interface AlbumSlide {
  src: string;
  caption: string;
  captionAr: string;
}

// Projects that should not appear in the album
const ALBUM_EXCLUDE: string[] = ["plant-ai"];

const FOUNDER_SLIDES: AlbumSlide[] = [
  { src: "/images/journey/founders-event.jpg", caption: "On the ground at tech events", captionAr: "في قلب الفعاليات التقنية" },
  { src: "/images/journey/technofest-booth.jpg", caption: "Top 8 at Teknofest", captionAr: "ضمن أفضل 8 في تكنوفست" },
];

// Alternate founder moments with project shots
function interleave(a: AlbumSlide[], b: AlbumSlide[]): AlbumSlide[] {
  const out: AlbumSlide[] = [];
  const max = Math.max(a.length, b.length);
  for (let i = 0; i < max; i++) {
    if (a[i]) out.push(a[i]);
    if (b[i]) out.push(b[i]);
  }
  return out;
}

function PhotoAlbum() {
  const { t } = useLocale();
  const [slides, setSlides] = useState<AlbumSlide[]>(FOUNDER_SLIDES);
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    // Only actual photos/screenshots work in the album; PNG logos are skipped
    getProjects()
      .then((projects) => {
        const projectSlides = projects.flatMap((p) => {
          if (ALBUM_EXCLUDE.includes(p.slug)) return [];
          const candidates = [p.thumbnail, ...(p.images ?? [])].filter(Boolean);
          const photo = candidates.find((src) => /\.(jpe?g|webp)(\?.*)?$/i.test(src));
          if (!photo) return [];
          const short = p.title.split(":")[0];
          const shortAr = (p.title_ar || short).split(":")[0];
          return [{ src: photo, caption: short, captionAr: shortAr }];
        });
        if (projectSlides.length > 0) {
          setSlides(interleave(FOUNDER_SLIDES, projectSlides));
        }
      })
      .catch(() => {
        // DB unavailable: keep the founder slides
      });
  }, []);

  useEffect(() => {
    const id = setInterval(() => setIdx((i) => (i + 1) % slides.length), 4500);
    return () => clearInterval(id);
  }, [slides.length]);

  const slide = slides[idx % slides.length];

  return (
    <div className="relative w-full aspect-[4/5] max-w-[500px] mx-auto lg:mx-0 overflow-hidden rounded-sm">
      <AnimatePresence initial={false}>
        <motion.div
          key={idx}
          initial={{ opacity: 0, scale: 1.04 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1, ease: "easeOut" }}
          className="absolute inset-0"
        >
          <Image
            src={slide.src}
            alt={t(slide.caption, slide.captionAr)}
            fill
            sizes="(max-width: 768px) 100vw, 500px"
            className="object-cover"
          />
        </motion.div>
      </AnimatePresence>

      {/* Caption */}
      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent px-5 pt-14 pb-4 pointer-events-none">
        <AnimatePresence mode="wait">
          <motion.p
            key={idx}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="text-white/85 text-sm font-medium"
          >
            {t(slide.caption, slide.captionAr)}
          </motion.p>
        </AnimatePresence>
        {/* Dots */}
        <div className="flex gap-1.5 mt-3">
          {slides.map((_, i) => (
            <span
              key={i}
              className={`h-1 rounded-full transition-all duration-500 ${
                i === idx % slides.length ? "w-5 bg-mawj-purple" : "w-1.5 bg-white/30"
              }`}
            />
          ))}
        </div>
      </div>

      {/* Subtle left accent line */}
      <div className="absolute top-0 bottom-0 left-0 w-px bg-gradient-to-b from-mawj-purple/40 via-mawj-purple/10 to-transparent" />
    </div>
  );
}

const STEPS = [
  {
    wave: "1st Wave",
    waveAr: "الموجة الأولى",
    title: "Start with a Discovery Call",
    titleAr: "ابدأ بمكالمة استكشافية",
    description:
      "Share your business goals with us during an introductory call. We\u2019ll talk about your needs, team setup, success metrics, timeline, budget, and required expertise to see how we can best support you.",
    descriptionAr:
      "شاركنا أهداف عملك خلال مكالمة تعريفية. سنتحدث عن احتياجاتك، إعداد الفريق، مقاييس النجاح، الجدول الزمني، الميزانية، والخبرة المطلوبة.",
  },
  {
    wave: "2nd Wave",
    waveAr: "الموجة الثانية",
    title: "Define the Solution & Build the Team",
    titleAr: "حدد الحل وابنِ الفريق",
    description:
      "Within just a few days, we\u2019ll finalize your project details, agree on the right engagement model, and assemble the ideal team tailored to your requirements.",
    descriptionAr:
      "خلال أيام قليلة، سننهي تفاصيل مشروعك، نتفق على نموذج العمل المناسب، ونجمع الفريق المثالي المصمم لمتطلباتك.",
  },
  {
    wave: "3rd Wave",
    waveAr: "الموجة الثالثة",
    title: "Launch & Monitor Progress",
    titleAr: "الإطلاق ومتابعة التقدم",
    description:
      "With milestones in place, we\u2019ll get straight to work. Our team will track progress, provide regular updates, and adjust as needed to ensure everything stays on course.",
    descriptionAr:
      "مع تحديد المعالم، سنبدأ العمل فوراً. سيتابع فريقنا التقدم، يقدم تحديثات منتظمة، ويعدل حسب الحاجة لضمان سير كل شيء.",
  },
];

export function ProcessSection() {
  const { t } = useLocale();

  return (
    <section className="py-20 md:py-40 px-6 md:px-12 lg:px-20">
      <div className="max-w-[1400px] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-32 items-start">
          {/* Left -- Photo area, full-bleed feel */}
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="relative"
          >
            <PhotoAlbum />
          </motion.div>

          {/* Right -- Steps */}
          <div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="mb-10 md:mb-20"
            >
              <p className="text-sm font-mono text-mawj-purple uppercase tracking-[0.2em] mb-6">
                {t("How It Works", "كيف نعمل")}
              </p>
              <h2 className="font-display font-bold text-[clamp(32px,4.5vw,56px)] leading-[1.08] text-white">
                {t("Our process. ", "عمليتنا. ")}
                <span className="text-mawj-purple">{t("Smart.", "ذكية.")}</span>
                <br />
                <span className="text-mawj-purple">{t("Smooth. Successful.", "سلسة. ناجحة.")}</span>
              </h2>
            </motion.div>

            {/* Steps with connecting line on left - open layout, no cards */}
            <div className="relative">
              {/* Vertical connecting line */}
              <div className="absolute top-2 bottom-2 left-5 w-px bg-gradient-to-b from-mawj-purple/40 via-mawj-purple/15 to-transparent" />

              <div className="space-y-12 md:space-y-16">
                {STEPS.map((step, i) => (
                  <motion.div
                    key={step.wave}
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.15, duration: 0.5 }}
                    className="relative flex gap-5 md:gap-8"
                  >
                    {/* Number on the line */}
                    <div className="relative z-10 flex-shrink-0">
                      <div className="w-10 h-10 rounded-full bg-mawj-dark flex items-center justify-center border border-mawj-purple/40">
                        <span className="font-display font-bold text-sm text-mawj-purple">
                          {i + 1}
                        </span>
                      </div>
                    </div>

                    {/* Content - open, no wrapper */}
                    <div>
                      <span className="font-mono text-[11px] font-medium text-mawj-purple/60 uppercase tracking-[0.15em]">
                        {t(step.wave, step.waveAr)}
                      </span>
                      <h3 className="font-display font-bold text-2xl md:text-3xl text-white mt-2 mb-4">
                        {t(step.title, step.titleAr)}
                      </h3>
                      <p className="text-white/50 leading-relaxed text-[15px] md:text-[16px] max-w-[480px]">
                        {t(step.description, step.descriptionAr)}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.5, duration: 0.5 }}
              className="mt-14 md:mt-20 ms-[60px] md:ms-[72px]"
            >
              <Button href="/contact">
                {t("Schedule a Call", "احجز مكالمة")}
              </Button>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
