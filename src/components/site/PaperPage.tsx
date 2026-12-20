import Link from "next/link";
import type { ReactNode } from "react";
import { to, type Lang } from "@/lib/lang";
import type { Block, Section } from "@/lib/paper";
import { LEGAL_NAV } from "@/lib/site";
import { contentOf } from "@/lib/website";
import { PaperText } from "./PaperText";

const WORDS = {
  en: { pages: "Plant AI help and legal pages", contents: "On this page", english: "" },
  ar: { pages: "صفحات المساعدة والشروط في Plant AI", contents: "في هذه الصفحة", english: "هذا النص متوفر بالإنجليزية فقط." },
};

/** With fewer sections than this, a table of contents is longer than the way to them. */
const ENOUGH_FOR_CONTENTS = 8;

interface PaperPageProps {
  lang: Lang;
  path: string;
  title: string;
  intro?: Block[];
  sections: Section[];
  children?: ReactNode;
}

/** Help, privacy, terms and deletion: quiet paper. The texts are those of the app and exist in English only. */
export async function PaperPage({ lang, path, title, intro = [], sections, children }: PaperPageProps) {
  const t = WORDS[lang];
  const { legal } = await contentOf("shared", lang);
  const list = (
    <ul>
      {sections.map((section) => (
        <li key={section.id}>
          <a href={`#${section.id}`}>{section.title}</a>
        </li>
      ))}
    </ul>
  );

  return (
    <div className="paper" data-ground="light">
      <nav className="paper-nav" aria-label={t.pages}>
        <Link href={to(lang, "/plantai")}>Plant AI</Link>
        {LEGAL_NAV.map((item) => (
          <Link key={item.path} href={to(lang, item.path)} aria-current={item.path === path ? "page" : undefined}>
            {legal[item.name]}
          </Link>
        ))}
      </nav>
      {t.english && <p className="paper-note">{t.english}</p>}

      <div className="paper-body" lang="en" dir="ltr">
        <article>
          <h1>{title}</h1>
          <PaperText blocks={intro} />
          {children}
          {sections.length >= ENOUGH_FOR_CONTENTS && (
            <details className="paper-contents">
              <summary>{WORDS.en.contents}</summary>
              {list}
            </details>
          )}
          {sections.map((section) => (
            <section key={section.id} aria-labelledby={section.id}>
              <h2 id={section.id}>{section.title}</h2>
              <PaperText blocks={section.blocks} />
            </section>
          ))}
        </article>
      </div>
    </div>
  );
}
