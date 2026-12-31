import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { JoinLink } from "@/components/join/JoinLink";
import { Chapter, during } from "@/components/site/Chapter";
import { Edge } from "@/components/site/Edge";
import { End } from "@/components/site/End";
import { LandFoot } from "@/components/site/LandFoot";
import { Pieces } from "@/components/site/Pieces";
import { Scene } from "@/components/site/Scene";
import { StoreLink } from "@/components/site/StoreLink";
import { TurnCard } from "@/components/site/TurnCard";
import type { Feature } from "@/content/plantai";
import { to, type Lang } from "@/lib/lang";
import { pageMeta } from "@/lib/meta";
import { contentOf } from "@/lib/website";
import "@/styles/pieces.css";
import "@/styles/scene.css";
import "@/styles/cards.css";
import "@/styles/plantai.css";

export async function generateMetadata({ params }: PageProps<"/[lang]/plantai">): Promise<Metadata> {
  const { lang } = (await params) as { lang: Lang };
  const { title, description } = await contentOf("plantai", lang);
  return pageMeta({
    lang,
    path: "/plantai",
    title,
    description,
    alone: true,
  });
}

const order = (i: number) => ({ "--i": i }) as CSSProperties;

function Features({ list }: { list: Feature[] }) {
  return (
    <ul className="pa-features">
      {list.map((feature, i) => (
        <li key={feature.scene} className="pa-card" data-scene={feature.scene} style={order(i)}>
          <h3>{feature.title}</h3>
          <p>{feature.text}</p>
          <Scene name={feature.scene} alt={feature.alt} sizes="(max-width: 760px) 80vw, 400px" />
        </li>
      ))}
    </ul>
  );
}

const HONEST: { name: "guess" | "data" | "plants"; world: "deep" | "night" | "lime"; scene: ReactNode }[] = [
  {
    name: "guess",
    world: "deep",
    scene: (
      <>
        <Image className="ho-photo" src="/plantai/photo-sick-leaf.webp" alt="" width={1100} height={733} sizes="320px" />
        <Image className="ho-tag" src="/plantai/piece-tag-72.webp" alt="" width={210} height={108} sizes="100px" />
        <Image
          className="ho-line"
          src="/plantai/piece-can-be-wrong.webp"
          alt="In the app: This diagnosis comes from AI and can be wrong."
          width={740}
          height={60}
          sizes="340px"
        />
      </>
    ),
  },
  {
    name: "data",
    world: "night",
    scene: (
      <>
        <Image className="ho-screen" src="/plantai/screen-plants.webp" alt="" width={828} height={1639} sizes="260px" />
        <Image className="ho-note" src="/plantai/piece-reminder.webp" alt="A reminder of the app" width={896} height={210} sizes="340px" />
      </>
    ),
  },
  {
    name: "plants",
    world: "lime",
    scene: <Image className="ho-grid" src="/plantai/piece-two-plants.webp" alt="" width={750} height={750} sizes="320px" />,
  },
];

export default async function PlantAiPage({ params }: PageProps<"/[lang]/plantai">) {
  const { lang } = (await params) as { lang: Lang };
  const t = await contentOf("plantai", lang);

  return (
    <>
      <Chapter shot="leaf" ground="light" length={1.3} className="pa-first">
        <div className="side">
          <Image className="pa-logo" src="/plantai/plant-ai-name-beside-on-light.svg" alt="Plant AI" width={2098} height={790} unoptimized />
          <h1>{t.headline}</h1>
          <p className="lead">{t.intro}</p>
          <p className="keys">
            <StoreLink lang={lang} className="button key" />
            <JoinLink lang={lang} className="button key key-paper" />
          </p>
          <p className="pa-status slip">
            {t.status}
          </p>
        </div>
        {/* The plant stands in the sea, these are the app's words about it. */}
        <div className="floats">
          <Pieces name="name" alt={t.heroAlt} eager style={during(0, 1)} />
        </div>
      </Chapter>

      <section className="pa-free" data-ground="light" aria-labelledby="free">
        <Edge />
        <div className="pa-in">
          <h2 id="free">{t.free.title}</h2>
          <Features list={t.free.features} />
          <p className="pa-limits">{t.free.limits}</p>
        </div>
        <LandFoot />
      </section>

      <section className="pa-premium" data-shot="grove" data-ground="dark" aria-labelledby="premium">
        <div className="pa-in">
          <h2 id="premium">{t.premium.title}</h2>
          <Features list={t.premium.features} />
          <ul className="pa-list">
            {t.premium.limits.map((limit, i) => (
              <li key={i}>{limit}</li>
            ))}
          </ul>
          <p className="pa-trial">{t.premium.trial}</p>
        </div>
      </section>

      <section className="honest" data-ground="light" aria-labelledby="honest">
        <Edge />
        <div className="honest-ground" aria-hidden="true">
          <div className="honest-sky" />
        </div>
        <div className="honest-in">
          <h2 id="honest">
            {t.honest.headline.before} <span className="swept">{t.honest.headline.swept}</span>
          </h2>
          <p className="honest-lead">{t.honest.lead}</p>
          <ul className="honest-cards">
            {HONEST.map(({ name, world, scene }, i) => {
              const card = t.honest.cards[name];
              return (
                <li key={name} style={order(i)}>
                  <span className="honest-dot">{card.name}</span>
                  <TurnCard world={world} title={card.title} text={card.text} turn={t.honest.turn} back={t.honest.back}>
                    {scene}
                  </TurnCard>
                </li>
              );
            })}
          </ul>
          <Link className="text-link" href={to(lang, "/plantai/privacy")}>
            {t.honest.policy}
          </Link>
        </div>
        <LandFoot />
      </section>

      <End lang={lang} id="test" title={t.end.title} text={t.end.text}>
        <StoreLink lang={lang} className="button key" onEnter />
      </End>
    </>
  );
}
