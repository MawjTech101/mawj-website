import type { ReactNode } from "react";
import { Fredoka, Nunito_Sans } from "next/font/google";

const fredoka = Fredoka({ subsets: ["latin"], weight: ["500", "600"] });
const nunito = Nunito_Sans({ subsets: ["latin"], weight: ["600", "700", "800"] });

interface LegalSection {
  title: string;
  body?: string[];
  bullets?: string[];
}

interface LegalPageProps {
  appName: string;
  docTitle: string;
  lastUpdated: string;
  intro: string;
  sections: LegalSection[];
  footer?: ReactNode;
}

/**
 * Shared shell for Plant AI legal documents, styled to match the app's
 * "Morning Greenhouse" design language: cream surfaces, ink green text,
 * Fredoka display type, Nunito Sans body, leaf-dot bullets.
 */
export function LegalPage({
  appName,
  docTitle,
  lastUpdated,
  intro,
  sections,
}: LegalPageProps) {
  return (
    <main
      className={`${nunito.className} min-h-screen bg-[#FDF8EF] py-28 px-6 md:px-12`}
    >
      <div className="max-w-[720px] mx-auto">
        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#B26A10] mb-3">
          {appName}
        </p>
        <h1
          className={`${fredoka.className} text-4xl md:text-5xl font-semibold text-[#1F3A29] mb-2`}
        >
          {docTitle}
        </h1>
        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#6B7360] mb-8">
          Last updated: {lastUpdated}
        </p>
        <p className="text-[#5B6653] font-semibold leading-relaxed mb-10">
          {intro}
        </p>

        <div className="space-y-4">
          {sections.map((section) => (
            <section
              key={section.title}
              className="bg-[#FFFEF8] border border-[#1F3A29]/10 rounded-[18px] p-6 shadow-[0_12px_26px_-20px_rgba(31,58,41,0.4)]"
            >
              <h2
                className={`${fredoka.className} text-xl font-medium text-[#1F3A29] mb-3`}
              >
                {section.title}
              </h2>
              {section.body?.map((paragraph) => (
                <p
                  key={paragraph.slice(0, 40)}
                  className="text-[#5B6653] font-semibold leading-relaxed mb-2 last:mb-0"
                >
                  {paragraph}
                </p>
              ))}
              {section.bullets && (
                <ul className="space-y-2">
                  {section.bullets.map((item) => (
                    <li key={item.slice(0, 40)} className="flex gap-3">
                      <span
                        aria-hidden
                        className="mt-[9px] h-[6px] w-[6px] shrink-0 rounded-full bg-[#4C8A5F]"
                      />
                      <span className="text-[#5B6653] font-semibold leading-relaxed">
                        {item}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>

        <p className="mt-10 text-center text-[13px] font-bold text-[#6B7360]">
          Plant AI is developed and operated by Mawj · mawjtech.com
        </p>
      </div>
    </main>
  );
}
