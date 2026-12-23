import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Built } from "@/components/site/Built";
import { Chapter } from "@/components/site/Chapter";
import { Edge } from "@/components/site/Edge";
import { End } from "@/components/site/End";
import { LandFoot } from "@/components/site/LandFoot";
import { to, type Lang } from "@/lib/lang";
import { pageMeta } from "@/lib/meta";
import { contentOf } from "@/lib/website";
import "@/styles/cards.css";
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
    <>
      {/* Two keys among 13,000. */}
      <Chapter shot="duo" ground="dark" length={2.8} className="ab-first">
        <div className="side">
          <h1>
            {t.headline.before} {t.headline.accent}
          </h1>
          <p className="lead">{t.intro}</p>
        </div>
      </Chapter>

      <div className="land ab" data-ground="light">
        <Edge />
        <div className="land-in">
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
        <LandFoot />
      </div>

      <End lang={lang} id="hello" title={t.end.title} text={t.end.text}>
        <Link className="button key" href={to(lang, "/contact")} data-key="Enter">
          {t.end.action}
        </Link>
      </End>
    </>
  );
}
