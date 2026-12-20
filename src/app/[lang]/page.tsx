import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { Edge } from "@/components/site/Edge";
import { End } from "@/components/site/End";
import { Lit } from "@/components/site/Lit";
import { Wave } from "@/components/site/Wave";
import { HOME } from "@/content/home";
import { to, type Lang } from "@/lib/lang";
import { pageMeta } from "@/lib/meta";
import { JOIN_TEST } from "@/lib/site";
import "@/styles/end.css";
import "@/styles/home.css";

const SCREENS = ["identify", "today", "diagnose", "doctor"] as const;
const SCREEN = { width: 828, height: 1639 };

/** Parts of the pinned scroll. The last quarter belongs to the next part, which slides over. */
const FLOOD_UNTIL = 0.34;
const WORDS = { from: 0.31, until: 0.68 };
const SWAPS = [0.14, 0.28, 0.42];

const at = (values: Record<string, number>) => values as CSSProperties;

export async function generateMetadata({ params }: PageProps<"/[lang]">): Promise<Metadata> {
  const { lang } = (await params) as { lang: Lang };
  return pageMeta({ lang, path: "/", title: HOME[lang].title, description: HOME[lang].description, alone: true });
}

export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const { lang } = (await params) as { lang: Lang };
  const t = HOME[lang];

  return (
    <>
      <section className="hero" data-pin>
        <div className="hero-stage">
          <div className="hero-first">
            <p className="hero-opening">{t.opening}</p>
            <h1>
              {t.headline.before} <span className="accent">{t.headline.accent}</span> {t.headline.after}
            </h1>
            <div className="hero-still" aria-hidden="true">
              <Edge />
            </div>
            <Wave kind="rise" floodUntil={FLOOD_UNTIL} className="hero-wave" />
            <p className="hero-below">{t.below}</p>
          </div>
          <div className="hero-statement">
            <Lit lines={t.statement} {...WORDS} />
          </div>
        </div>
      </section>

      <section className="plant" data-pin aria-labelledby="plant-title">
        <Edge />
        <div className="plant-stage">
          <Image
            className="plant-leaf"
            data-land=""
            src="/plantai/leaf-2000.webp"
            alt={t.plant.leafAlt}
            width={2000}
            height={1739}
            sizes="max(100vw, 115vh)"
            loading="eager"
            fetchPriority="low"
          />
          <h2 id="plant-title" className="plant-question">
            {t.plant.question}
          </h2>

          <div className="plant-side">
            <Image className="plant-logo" src="/plantai/plant-ai-name-beside-on-dark.svg" alt="Plant AI" width={2098} height={790} unoptimized />
            <ol className="plant-steps">
              {t.plant.steps.map((step, i) => (
                <li key={step.text} style={at({ "--i": i })}>
                  <p>{step.text}</p>
                  {step.premium && <small>{t.plant.premium}</small>}
                </li>
              ))}
            </ol>
            <p className="plant-more">
              <Link href={to(lang, "/plantai")}>{t.plant.more}</Link>
            </p>
          </div>

          <div className="phone">
            <span className="phone-slot" data-slot="" />
            {SCREENS.map((screen, i) => (
              <Image
                key={screen}
                className="phone-screen"
                style={at({ "--i": i })}
                src={`/plantai/screen-${screen}.webp`}
                alt={t.plant.steps[i].alt}
                {...SCREEN}
                sizes="(max-width: 760px) 64vw, 340px"
              />
            ))}
          </div>
        </div>
      </section>

      <section className="native" data-pin aria-labelledby="native-title">
        <Edge />
        <div className="native-stage">
          <div className="native-text">
            <h2 id="native-title">{t.native.headline}</h2>
            <ul className="native-swaps">
              {t.native.swaps.map((swap, i) => (
                <li key={swap.to} style={at({ "--at": SWAPS[i] })}>
                  <span className="native-from">{swap.from}</span>
                  <span className="only-read"> {t.native.swapWord} </span>
                  <span className="native-to">{swap.to}</span>
                </li>
              ))}
            </ul>
            <p className="native-note">
              {t.native.note} <Link href={to(lang, "/native")}>{t.native.more}</Link>
            </p>
          </div>
          <Image className="native-phone" src="/native/preview.webp" alt={t.native.previewAlt} width={990} height={1695} sizes="(max-width: 760px) 56vw, 340px" />
        </div>
      </section>

      <End id="test" title={t.opening}>
        <p>{t.end.text}</p>
        <a className="button" href={JOIN_TEST}>
          {t.end.action}
        </a>
        <p className="end-status">{t.plant.status}</p>
      </End>
    </>
  );
}
