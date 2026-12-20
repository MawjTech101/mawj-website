import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { JoinLink } from "@/components/join/JoinLink";
import { Edge } from "@/components/site/Edge";
import { End } from "@/components/site/End";
import { Lit } from "@/components/site/Lit";
import { Rail } from "@/components/site/Rail";
import { Scene, type SceneName } from "@/components/site/Scene";
import { Wave } from "@/components/site/Wave";
import { to, type Lang } from "@/lib/lang";
import { pageMeta } from "@/lib/meta";
import { contentOf } from "@/lib/website";
import "@/styles/end.css";
import "@/styles/scene.css";
import "@/styles/home.css";

/**
 * Each pinned part runs from 0 to 1. Its last stretch belongs to the next part, which slides over it.
 * The same numbers are in src/styles/home.css.
 */
const FLOOD_UNTIL = 0.33;
const WORDS = { from: 0.3, until: 0.6 };
const PLANT = { scenes: ["name", "water", "diagnose", "ask"] as SceneName[], at: [0.17, 0.31, 0.45, 0.59], end: 0.72 };
const NATIVE = { at: [0, 0.17, 0.4], end: 0.63 };

/** When a step comes and when it makes room for the next one. */
const during = (part: { at: number[]; end: number }, i: number) =>
  ({ "--from": part.at[i], "--until": part.at[i + 1] ?? part.end }) as CSSProperties;

export async function generateMetadata({ params }: PageProps<"/[lang]">): Promise<Metadata> {
  const { lang } = (await params) as { lang: Lang };
  const { title, description } = await contentOf("home", lang);
  return pageMeta({ lang, path: "/", title, description, alone: true });
}

export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const { lang } = (await params) as { lang: Lang };
  const t = await contentOf("home", lang);

  return (
    <>
      <section className="hero" data-pin data-ground="dark">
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
            <p className="hero-below">
              <span>{t.below}</span>
              <a href="#apps" data-seen-at="0">
                {t.toApps}
                <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
                  <path d="M8 2v12M3 9l5 5 5-5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </a>
            </p>
          </div>
          <div className="hero-statement">
            <Lit lines={t.statement} {...WORDS} />
          </div>
        </div>
      </section>

      <section className="plant" id="apps" data-pin data-ground="dark" aria-labelledby="plant-title">
        <Edge />
        <div className="plant-stage">
          <Image
            className="plant-leaf"
            data-land=""
            src="/plantai/leaf-2000.webp"
            alt=""
            width={2000}
            height={1739}
            sizes="(max-width: 760px) 160vw, max(100vw, 115vh)"
            loading="eager"
            fetchPriority="low"
          />
          <h2 id="plant-title" className="plant-question">
            {t.plant.question}
          </h2>

          <div className="part-side">
            <Image className="plant-logo" src="/plantai/plant-ai-name-beside-on-dark.svg" alt="Plant AI" width={2098} height={790} unoptimized />
            <ol className="part-steps">
              {t.plant.steps.map((step, i) => (
                <li key={i} style={during(PLANT, i)}>
                  <p>{step.text}</p>
                  {step.premium && <small>{t.plant.premium}</small>}
                </li>
              ))}
            </ol>
            <Link className="text-link" href={to(lang, "/plantai")}>
              {t.plant.more}
            </Link>
          </div>

          <div className="part-scenes" data-slot="">
            {PLANT.scenes.map((scene, i) => (
              <Scene key={scene} name={scene} alt={t.plant.steps[i].alt} style={during(PLANT, i)} sizes="(max-width: 760px) 64vw, 460px" />
            ))}
          </div>

          <Rail label={`Plant AI: ${t.steps}`} steps={t.plant.steps.map((step, i) => ({ name: step.name, at: PLANT.at[i] }))} end={PLANT.end} />
        </div>
      </section>

      <section className="native" data-pin data-ground="light" aria-labelledby="native-title">
        <Edge />
        <div className="native-stage">
          <div className="part-side">
            <h2 id="native-title" className="native-logo">
              <Image src="/native/logo.webp" alt="Native" width={470} height={122} />
            </h2>
            <ol className="part-steps">
              {t.native.steps.map((step, i) => (
                <li key={i} style={during(NATIVE, i)}>
                  <p>{step.text}</p>
                </li>
              ))}
            </ol>
            <p className="native-note">
              {t.native.note}{" "}
              <Link className="text-link" href={to(lang, "/native")}>
                {t.native.more}
              </Link>
            </p>
          </div>

          <div className="part-scenes native-table">
            <div className="scene" role="img" aria-label={t.native.steps[0].alt} style={during(NATIVE, 0)}>
              <Image className="plate" src="/native/plate-shakshuka.webp" alt="" width={900} height={900} sizes="440px" />
              <Image className="native-card" src="/native/piece-breakfast.webp" alt="" width={810} height={279} sizes="360px" />
            </div>
            <div className="scene scene-swap" role="img" aria-label={t.native.steps[1].alt} style={during(NATIVE, 1)}>
              <Image className="plate plate-from" src="/native/plate-quinoa.webp" alt="" width={900} height={900} sizes="440px" />
              <Image className="plate plate-to" src="/native/plate-bulgur.webp" alt="" width={900} height={900} sizes="440px" />
              <p className="native-swap">
                <span>{t.native.swap.from}</span> <b>{t.native.swap.to}</b>
              </p>
            </div>
            <div className="scene" role="img" aria-label={t.native.steps[2].alt} style={during(NATIVE, 2)}>
              <Image className="plate" src="/native/plate-soup.webp" alt="" width={900} height={900} sizes="440px" />
              <Image className="native-card" src="/native/piece-log.webp" alt="" width={810} height={171} sizes="360px" />
            </div>
          </div>

          <Rail label={`Native: ${t.steps}`} steps={t.native.steps.map((step, i) => ({ name: step.name, at: NATIVE.at[i] }))} end={NATIVE.end} />
        </div>
      </section>

      <End id="test" title={t.opening}>
        <p>{t.end.text}</p>
        <JoinLink lang={lang} className="button" />
        <p className="end-status">{t.plant.status}</p>
      </End>
    </>
  );
}
