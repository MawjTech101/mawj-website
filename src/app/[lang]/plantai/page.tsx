import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Edge } from "@/components/site/Edge";
import { Wave } from "@/components/site/Wave";
import { PLANT_AI, type Feature } from "@/content/plantai";
import { to, type Lang } from "@/lib/lang";
import { pageMeta } from "@/lib/meta";
import { JOIN_TEST } from "@/lib/site";
import "@/styles/plantai.css";

const FRAME = { width: 828, height: 1639 };
const FRAME_WITH_REMINDER = { width: 896, height: 1639 };

export async function generateMetadata({ params }: PageProps<"/[lang]/plantai">): Promise<Metadata> {
  const { lang } = (await params) as { lang: Lang };
  return pageMeta({
    lang,
    path: "/plantai",
    title: PLANT_AI[lang].title,
    description: PLANT_AI[lang].description,
    alone: true,
  });
}

function Features({ list }: { list: Feature[] }) {
  return (
    <ul className="pa-features">
      {list.map((feature) => (
        <li key={feature.screen} data-screen={feature.screen}>
          <Image
            src={`/plantai/screen-${feature.screen}.webp`}
            alt={feature.alt}
            {...(feature.screen === "reminder" ? FRAME_WITH_REMINDER : FRAME)}
            sizes="(max-width: 760px) 70vw, 300px"
          />
          <h3>{feature.title}</h3>
          <p>{feature.text}</p>
        </li>
      ))}
    </ul>
  );
}

export default async function PlantAiPage({ params }: PageProps<"/[lang]/plantai">) {
  const { lang } = (await params) as { lang: Lang };
  const t = PLANT_AI[lang];

  return (
    <>
      <section className="pa-hero" data-ground="dark">
        <Image className="pa-hero-leaf" src="/plantai/leaf-2000.webp" alt="" fill preload sizes="100vw" />
        <div className="pa-hero-in">
          <div className="pa-hero-text">
            <Image
              className="pa-logo"
              src="/plantai/plant-ai-name-beside-on-dark.svg"
              alt="Plant AI"
              width={2098}
              height={790}
              unoptimized
            />
            <h1>{t.headline}</h1>
            <p className="pa-intro">{t.intro}</p>
            <a className="button pa-button" href={JOIN_TEST}>
              {t.join}
            </a>
            <p className="pa-status">
              {t.status} {t.appLanguage}
            </p>
          </div>
          <Image
            className="pa-hero-phone"
            src="/plantai/screen-plants.webp"
            alt={t.heroAlt}
            {...FRAME}
            loading="eager"
            sizes="(max-width: 760px) 74vw, 360px"
          />
        </div>
      </section>

      <section className="pa-free" data-ground="light" aria-labelledby="free">
        <Edge />
        <div className="pa-in">
          <h2 id="free">{t.free.title}</h2>
          <Features list={t.free.features} />
          <p className="pa-limits">{t.free.limits}</p>
        </div>
      </section>

      <section className="pa-premium" data-ground="dark" aria-labelledby="premium">
        <Edge />
        <div className="pa-in pa-premium-in">
          <div>
            <h2 id="premium">{t.premium.title}</h2>
            <ul className="pa-list">
              {t.premium.limits.map((limit) => (
                <li key={limit}>{limit}</li>
              ))}
            </ul>
            <p>{t.premium.trial}</p>
          </div>
          <Features list={t.premium.features} />
        </div>
      </section>

      <section className="pa-notes" data-ground="light" aria-labelledby="notes">
        <Edge />
        <div className="pa-in">
          <h2 id="notes">{t.notes.title}</h2>
          <dl>
            {t.notes.items.map((item) => (
              <div key={item.title}>
                <dt>{item.title}</dt>
                <dd>{item.text}</dd>
              </div>
            ))}
          </dl>
          <Link className="text-link" href={to(lang, "/plantai/privacy")}>
            {t.notes.policy}
          </Link>
        </div>
      </section>

      <section className="pa-end" data-ground="dark" aria-labelledby="test">
        <Wave kind="calm" tone="leaf" className="pa-end-wave" />
        <div className="pa-end-text">
          <h2 id="test">{t.end.title}</h2>
          <p>{t.end.text}</p>
          <a className="button pa-button" href={JOIN_TEST}>
            {t.join}
          </a>
        </div>
      </section>
    </>
  );
}
