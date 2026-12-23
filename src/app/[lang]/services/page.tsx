import type { Metadata } from "next";
import Link from "next/link";
import { Chapter, during } from "@/components/site/Chapter";
import { Edge } from "@/components/site/Edge";
import { End } from "@/components/site/End";
import { LandFoot } from "@/components/site/LandFoot";
import { Rail } from "@/components/site/Rail";
import type { Way } from "@/content/services";
import { to, type Lang } from "@/lib/lang";
import { pageMeta } from "@/lib/meta";
import { KIND_WORDS, STEP_KEYS, WAY_WORDS } from "@/lib/services";
import { contentOf } from "@/lib/website";
import "@/styles/kinds.css";
import "@/styles/services.css";

export async function generateMetadata({ params }: PageProps<"/[lang]/services">): Promise<Metadata> {
  const { lang } = (await params) as { lang: Lang };
  const { title, description } = await contentOf("services", lang);
  return pageMeta({ lang, path: "/services", title, description });
}

const idOf = (word: string) => word.toLowerCase();

interface OfferProps {
  way: Way;
  word: string;
  labels: { gets: string; skills: string };
}

function Offer({ way, word, labels }: OfferProps) {
  return (
    <article id={idOf(word)} className="offer">
      <div>
        <p className="spelled" aria-hidden="true" dir="ltr">
          {Array.from(word).map((letter, i) => (
            <span key={i}>{letter}</span>
          ))}
        </p>
        <h2>{way.name}</h2>
        <p className="offer-text">{way.text}</p>
      </div>
      <div>
        <h3>{labels.gets}</h3>
        <ul>
          {way.gets.map((point, i) => (
            <li key={i}>{point}</li>
          ))}
        </ul>
        <h3>{labels.skills}</h3>
        <p>{way.skills}</p>
      </div>
    </article>
  );
}

export default async function ServicesPage({ params }: PageProps<"/[lang]/services">) {
  const { lang } = (await params) as { lang: Lang };
  const t = await contentOf("services", lang);
  const contact = to(lang, "/contact");

  return (
    <>
      <Chapter shot="night" ground="dark" length={2.2} className="ways" words={WAY_WORDS}>
        <div className="side">
          <h1>{t.headline}</h1>
          <p className="lead">{t.intro}</p>
          <ul className="ways-list">
            {t.ways.map((way, i) => (
              <li key={i} style={during(i, t.ways.length)}>
                <a href={`#${idOf(WAY_WORDS[i])}`} data-word={WAY_WORDS[i]}>
                  {way.name}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </Chapter>

      <div className="land offers" data-ground="light">
        <Edge />
        <div className="land-in">
          {t.ways.map((way, i) => (
            <Offer key={i} way={way} word={WAY_WORDS[i]} labels={t} />
          ))}
          <div className="unsure">
            <h2>{t.unsure.title}</h2>
            <p>{t.unsure.text}</p>
            <Link className="button key key-violet" href={contact}>
              {t.unsure.action}
            </Link>
          </div>
        </div>
        <LandFoot />
      </div>

      <Chapter shot="night" ground="dark" length={3.4} className="kinds" words={KIND_WORDS} labelledBy="kinds">
        <div className="side">
          <h2 id="kinds">{t.kinds.title}</h2>
          <p className="lead">{t.kinds.lead}</p>
          <Rail className="rail-names" label={t.kinds.title} steps={t.kinds.list.map(({ name }) => name)} />
          <ol className="steps">
            {t.kinds.list.map((kind, i) => (
              <li key={i} style={during(i, t.kinds.list.length)}>
                <h3>{kind.name}</h3>
                <p>{kind.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </Chapter>

      <Chapter shot="process" ground="dark" length={3.8} className="process" holds={STEP_KEYS} labelledBy="process">
        <div className="side">
          <h2 id="process">{t.process.title}</h2>
          <Rail className="rail-f" label={t.process.title} steps={t.process.steps.map(({ name }) => name)} caps={STEP_KEYS} />
          <ol className="steps steps-named">
            {t.process.steps.map((step, i) => (
              <li key={i} style={during(i, t.process.steps.length)}>
                <h3>{step.name}</h3>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </Chapter>

      <End lang={lang} id="turn" title={t.end.title} text={t.end.text}>
        <Link className="button key" href={contact} data-key="Enter">
          {t.end.action}
        </Link>
      </End>
    </>
  );
}
