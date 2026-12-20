import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Built } from "@/components/site/Built";
import { End } from "@/components/site/End";
import { to, type Lang } from "@/lib/lang";
import { pageMeta } from "@/lib/meta";
import { contentOf } from "@/lib/website";
import "@/styles/cards.css";
import "@/styles/end.css";
import "@/styles/about.css";

const ARABIC = /[\u0600-\u06ff]/;

export async function generateMetadata({ params }: PageProps<"/[lang]/about">): Promise<Metadata> {
  const { lang } = (await params) as { lang: Lang };
  const { title, description } = await contentOf("about", lang);
  return pageMeta({ lang, path: "/about", title, description });
}

export default async function AboutPage({ params }: PageProps<"/[lang]/about">) {
  const { lang } = (await params) as { lang: Lang };
  const t = await contentOf("about", lang);

  return (
    <div className="ab" data-ground="dark">
      <div className="ab-in">
        <h1>
          {t.headline.before} <span className="accent">{t.headline.accent}</span>
        </h1>
        <p className="ab-intro">{t.intro}</p>
        <ul className="ab-people">
          {t.people.map((person) => (
            <li key={person.photo}>
              <Image className="wave-cut" src={person.photo} alt={person.alt} width={760} height={760} loading="eager" sizes="(max-width: 760px) 100vw, 560px" />
              <h2>{person.name}</h2>
              <p className="ab-role">{person.role}</p>
              <p>{person.text}</p>
            </li>
          ))}
        </ul>
        <dl className="ab-facts">
          {t.facts.map((fact, i) => (
            <div key={i}>
              <dt lang={ARABIC.test(fact.title) ? "ar" : undefined}>{fact.title}</dt>
              <dd>{fact.text}</dd>
            </div>
          ))}
        </dl>
        <Built title={t.built} />
      </div>
      <End id="hello" title={t.end.title}>
        <p>{t.end.text}</p>
        <Link className="button" href={to(lang, "/contact")}>
          {t.end.action}
        </Link>
      </End>
    </div>
  );
}
