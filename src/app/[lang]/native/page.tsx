import type { Metadata } from "next";
import Image from "next/image";
import type { CSSProperties } from "react";
import { Chapter, during } from "@/components/site/Chapter";
import { Edge } from "@/components/site/Edge";
import { End } from "@/components/site/End";
import { LandFoot } from "@/components/site/LandFoot";
import { Pieces } from "@/components/site/Pieces";
import { Rail } from "@/components/site/Rail";
import type { Lang } from "@/lib/lang";
import { pageMeta } from "@/lib/meta";
import { NATIVE_URL } from "@/lib/site";
import { contentOf } from "@/lib/website";
import "@/styles/cards.css";
import "@/styles/pieces.css";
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
  const swaps = t.swaps.list;

  return (
    <div className="nt">
      <Chapter shot="table" ground="light" length={1.3}>
        <div className="side">
          <Image className="nt-logo" src="/native/logo.webp" alt="Native" width={470} height={122} loading="eager" />
          <h1>{t.headline}</h1>
          <p className="lead">{t.intro}</p>
          <p className="keys">
            <a className="button key key-green" href={NATIVE_URL}>
              {t.action}
            </a>
          </p>
          <p className="nt-status slip">{t.status}</p>
        </div>
        <div className="floats">
          <Pieces name="breakfast" alt={t.previewAlt} eager style={during(0, 1)} />
        </div>
      </Chapter>

      <Chapter shot="foods" ground="light" length={swaps.length * 0.6 + 1} steps={swaps.length} className="nt-swaps" labelledBy="swaps">
        <div className="side">
          <h2 id="swaps">{t.swaps.title}</h2>
          <p className="lead">{t.swaps.text}</p>
          <ol className="steps">
            {swaps.map((swap, i) => (
              <li key={i} style={during(i, swaps.length)}>
                <span className="nt-from">{swap.from}</span>
                <span className="only-read"> {t.swaps.becomes} </span>
                <span className="nt-to">{swap.to}</span>
              </li>
            ))}
          </ol>
          <Rail label={t.swaps.title} steps={swaps.map((swap) => swap.to)} />
        </div>
      </Chapter>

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
        <LandFoot />
      </section>

      <End lang={lang} id="early" title={t.end.title} text={t.end.text}>
        <a className="button key" href={NATIVE_URL} data-key="Enter">
          {t.action}
        </a>
      </End>
    </div>
  );
}
