import type { Metadata } from "next";
import Image from "next/image";
import type { CSSProperties } from "react";
import { Edge } from "@/components/site/Edge";
import { End } from "@/components/site/End";
import type { Lang } from "@/lib/lang";
import { pageMeta } from "@/lib/meta";
import { NATIVE_URL } from "@/lib/site";
import { contentOf } from "@/lib/website";
import "@/styles/cards.css";
import "@/styles/end.css";
import "@/styles/native.css";

/** Pieces of the preview of Native and the food they talk about, one list for each card. */
const SCENES = [
  [
    { src: "plate-soup", width: 900, height: 900 },
    { src: "piece-lunch", width: 810, height: 399 },
  ],
  [{ src: "preview", width: 990, height: 1695 }],
  [
    { src: "plate-shakshuka", width: 900, height: 900 },
    { src: "piece-log", width: 810, height: 171 },
  ],
];

export async function generateMetadata({ params }: PageProps<"/[lang]/native">): Promise<Metadata> {
  const { lang } = (await params) as { lang: Lang };
  const { title, description } = await contentOf("native", lang);
  return pageMeta({ lang, path: "/native", title, description, alone: true });
}

export default async function NativePage({ params }: PageProps<"/[lang]/native">) {
  const { lang } = (await params) as { lang: Lang };
  const t = await contentOf("native", lang);

  return (
    <div className="nt">
      <section className="nt-hero" data-ground="light">
        <div className="nt-in nt-hero-in">
          <div>
            <Image className="nt-logo" src="/native/logo.webp" alt="Native" width={470} height={122} loading="eager" />
            <h1>{t.headline}</h1>
            <p className="nt-intro">{t.intro}</p>
            <a className="button nt-button" href={NATIVE_URL}>
              {t.action}
            </a>
            <p className="nt-status">{t.status}</p>
          </div>
          <div className="nt-table" role="img" aria-label={t.previewAlt}>
            <Image className="nt-plate" src="/native/plate-shakshuka.webp" alt="" width={900} height={900} loading="eager" sizes="(max-width: 760px) 70vw, 460px" />
            <Image className="nt-meal" src="/native/piece-breakfast.webp" alt="" width={810} height={279} loading="eager" sizes="(max-width: 760px) 62vw, 380px" />
          </div>
        </div>
      </section>

      <section className="nt-swaps" data-ground="dark" aria-labelledby="swaps">
        <Edge />
        <div className="nt-in nt-swaps-in">
          <h2 id="swaps">{t.swaps.title}</h2>
          <p>{t.swaps.text}</p>
          <ul>
            {t.swaps.list.map((swap, i) => (
              <li key={i}>
                <span className="nt-from">{swap.from}</span>
                <span className="only-read"> {t.swaps.becomes} </span>
                <span className="nt-to">{swap.to}</span>
              </li>
            ))}
          </ul>
          <div className="nt-turn" aria-hidden="true">
            <Image src="/native/plate-quinoa.webp" alt="" width={900} height={900} sizes="(max-width: 760px) 60vw, 440px" />
            <Image src="/native/plate-bulgur.webp" alt="" width={900} height={900} sizes="(max-width: 760px) 60vw, 440px" />
          </div>
        </div>
      </section>

      <section className="nt-more" data-ground="light">
        <Edge />
        <ul className="nt-in nt-cards">
          {t.more.map((item, i) => (
            <li key={i} className="nt-card" style={{ "--i": i } as CSSProperties}>
              <h2>{item.title}</h2>
              <p>{item.text}</p>
              <div className="nt-scene" role="img" aria-label={item.alt}>
                {SCENES[i].map((piece) => (
                  <Image key={piece.src} src={`/native/${piece.src}.webp`} alt="" width={piece.width} height={piece.height} sizes="(max-width: 760px) 80vw, 380px" />
                ))}
              </div>
            </li>
          ))}
        </ul>
      </section>

      <End id="early" title={t.end.title}>
        <p>{t.end.text}</p>
        <a className="button" href={NATIVE_URL}>
          {t.action}
        </a>
      </End>
    </div>
  );
}
