import type { ReactNode } from "react";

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

/** Shared shell for app legal documents (privacy policy, terms of service). */
export function LegalPage({
  appName,
  docTitle,
  lastUpdated,
  intro,
  sections,
}: LegalPageProps) {
  return (
    <main className="relative min-h-screen py-28 px-6 md:px-12">
      <div className="max-w-[760px] mx-auto">
        <p className="text-sm uppercase tracking-[0.2em] text-mawj-purple mb-3">
          {appName}
        </p>
        <h1 className="font-display text-4xl md:text-5xl font-bold text-mawj-text-primary mb-2">
          {docTitle}
        </h1>
        <p className="text-sm text-mawj-gray mb-8">Last updated: {lastUpdated}</p>
        <p className="text-mawj-text-secondary leading-relaxed mb-10">{intro}</p>

        <div className="space-y-6">
          {sections.map((section) => (
            <section
              key={section.title}
              className="bg-mawj-dark-surface border border-mawj-dark-border rounded-xl p-6"
            >
              <h2 className="font-display text-xl font-semibold text-mawj-text-primary mb-3">
                {section.title}
              </h2>
              {section.body?.map((paragraph) => (
                <p
                  key={paragraph.slice(0, 40)}
                  className="text-mawj-text-secondary leading-relaxed mb-2 last:mb-0"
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
                        className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-mawj-purple"
                      />
                      <span className="text-mawj-text-secondary leading-relaxed">
                        {item}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>
      </div>
    </main>
  );
}
