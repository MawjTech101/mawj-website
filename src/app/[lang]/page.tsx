import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Chapter, during } from "@/components/site/Chapter";
import { End } from "@/components/site/End";
import { Fingers } from "@/components/site/Fingers";
import { Lit } from "@/components/site/Lit";
import { Pieces, type PiecesName } from "@/components/site/Pieces";
import { Rail } from "@/components/site/Rail";
import { StoreLink } from "@/components/site/StoreLink";
import { to, type Lang } from "@/lib/lang";
import { pageMeta } from "@/lib/meta";
import { KIND_WORDS } from "@/lib/services";
import { SNOWLEX_URL } from "@/lib/site";
import { contentOf } from "@/lib/website";
import "@/styles/pieces.css";
import "@/styles/home.css";
import "@/styles/kinds.css";

const PLANT_PIECES: PiecesName[] = ["name", "water", "diagnose", "ask"];

export async function generateMetadata({ params }: PageProps<"/[lang]">): Promise<Metadata> {
  const { lang } = (await params) as { lang: Lang };
  const { title, description } = await contentOf("home", lang);
  return pageMeta({ lang, path: "/", title, description, alone: true });
}

/** One day at sea: dawn, a green morning, noon over grain, snow, dusk, night, and the next sunrise. */
export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const { lang } = (await params) as { lang: Lang };
  const [t, { kinds }] = await Promise.all([contentOf("home", lang), contentOf("services", lang)]);
  const [meaning, ...people] = t.statement;
  const { plant, native, snowlex, rmts } = t;

  return (
    <>
      <Chapter shot="hero" ground="light" length={1.7} className="opening">
        <div className="opening-copy">
          <p className="opening-line">{t.opening}</p>
          <h1>
            {t.headline.before} {t.headline.accent} {t.headline.after}
          </h1>
          <p className="lead">{t.below}</p>
          <p className="keys">
            <a className="button key" href="#apps">
              {t.toApps}
            </a>
            <Link className="button key key-paper" href={to(lang, "/services")}>
              {t.toServices}
            </Link>
          </p>
        </div>
        <p className="hint">
          <span className="for-keys">{t.hint.keys}</span>
          <span className="for-touch">{t.hint.touch}</span>
        </p>
      </Chapter>

      <Chapter shot="barrel" ground="light" length={2.2} className="barrel">
        <p className="barrel-copy">{meaning}</p>
      </Chapter>

      <Chapter shot="name" ground="light" length={2.4} className="who">
        <div className="side who-copy">
          <Lit lines={people} from={0} until={0.72} />
        </div>
      </Chapter>

      <Chapter shot="plant" ground="light" length={5} id="apps" className="plant" labelledBy="plant-title">
        <div className="side">
          <Image className="plant-logo" src="/plantai/plant-ai-name-beside-on-light.svg" alt="Plant AI" width={2098} height={790} unoptimized />
          <h2 id="plant-title">{plant.question}</h2>
          <ol className="steps">
            {plant.steps.map((step, i) => (
              <li key={i} style={during(i, plant.steps.length)}>
                <p>{step.text}</p>
                {step.premium && <small className="slip">{plant.premium}</small>}
              </li>
            ))}
          </ol>
          <Rail label={`Plant AI: ${t.steps}`} steps={plant.steps.map(({ name }) => name)} />
          <Link className="text-link slip" href={to(lang, "/plantai")}>
            {plant.more}
          </Link>
        </div>
        <div className="floats">
          {PLANT_PIECES.map((name, i) => (
            <Pieces key={name} name={name} alt={plant.steps[i].alt} style={during(i, PLANT_PIECES.length)} />
          ))}
        </div>
      </Chapter>

      <Chapter shot="pan" ground="light" length={4.4} className="native" labelledBy="native-title">
        <div className="side">
          <h2 id="native-title" className="native-logo">
            <Image src="/native/logo.webp" alt="Native" width={470} height={122} />
          </h2>
          <ol className="steps">
            {native.steps.map((step, i) => (
              <li key={i} style={during(i, native.steps.length)}>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
          <Rail label={`Native: ${t.steps}`} steps={native.steps.map(({ name }) => name)} />
          <p className="native-note slip">
            {native.note}{" "}
            <Link className="text-link" href={to(lang, "/native")}>
              {native.more}
            </Link>
          </p>
        </div>
        <div className="floats">
          <Pieces name="breakfast" alt={native.steps[0].alt} style={during(0, 3)} />
          <div className="pieces pieces-swap" role="img" aria-label={native.steps[1].alt} style={during(1, 3)}>
            <p>
              <span>{native.swap.from}</span> <b>{native.swap.to}</b>
            </p>
          </div>
          <Pieces name="log" alt={native.steps[2].alt} style={during(2, 3)} />
        </div>
      </Chapter>

      <Chapter shot="snow" ground="light" length={4} id="snowlex" className="snowlex" labelledBy="snowlex-title">
        <div className="side">
          <h2 id="snowlex-title" className="with-mark" dir="ltr">
            <Image src="/snowlex/mark.webp" alt="" width={160} height={160} />
            snowLEX
          </h2>
          <ol className="steps">
            {snowlex.steps.map((step, i) => (
              <li key={i} style={during(i, snowlex.steps.length)}>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
          <Rail label={`snowLEX: ${t.steps}`} steps={snowlex.steps.map(({ name }) => name)} />
          <p className="slip">
            {snowlex.note}{" "}
            <a className="text-link" href={SNOWLEX_URL}>
              {snowlex.more}
            </a>
          </p>
        </div>
      </Chapter>

      <Chapter shot="glove" ground="light" length={5} id="rmts" className="rmts" labelledBy="rmts-title">
        <div className="side">
          <h2 id="rmts-title" className="with-mark" dir="ltr">
            <Image src="/rmts/mark.webp" alt="" width={129} height={180} />
            RMTS
          </h2>
          <ol className="steps">
            {rmts.steps.map((step, i) => (
              <li key={i} style={during(i, rmts.steps.length)}>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
          <Rail label={`RMTS: ${t.steps}`} steps={rmts.steps.map(({ name }) => name)} />
          <p className="slip">{rmts.note}</p>
        </div>
        <div className="floats">
          <div className="pieces pieces-real" style={during(3, 4)}>
            <figure>
              <Image src="/rmts/glove.webp" alt={rmts.photoAlt} width={760} height={456} sizes="(max-width: 760px) 50vw, 300px" />
              <figcaption>{rmts.photo}</figcaption>
            </figure>
          </div>
        </div>
        <Fingers names={rmts.fingers} hint={rmts.hint} />
      </Chapter>

      <Chapter shot="night" ground="dark" length={3.8} id="services" className="kinds" words={KIND_WORDS} labelledBy="kinds-title">
        <div className="side">
          <h2 id="kinds-title">{kinds.title}</h2>
          <p className="lead">{kinds.lead}</p>
          <Rail className="rail-names" label={kinds.title} steps={kinds.list.map(({ name }) => name)} />
          <ol className="steps">
            {kinds.list.map((kind, i) => (
              <li key={i} style={during(i, kinds.list.length)}>
                <h3>{kind.name}</h3>
                <p>{kind.text}</p>
              </li>
            ))}
          </ol>
          <Link className="button key" href={to(lang, "/services")}>
            {kinds.more}
          </Link>
        </div>
      </Chapter>

      <End lang={lang} id="test" title={t.opening} text={t.end.text} status={plant.status}>
        <StoreLink lang={lang} className="button key" onEnter />
      </End>
    </>
  );
}
