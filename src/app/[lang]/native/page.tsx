import type { Metadata } from "next";
import Image from "next/image";
import { Edge } from "@/components/site/Edge";
import { End } from "@/components/site/End";
import { NATIVE } from "@/content/native";
import type { Lang } from "@/lib/lang";
import { pageMeta } from "@/lib/meta";
import { NATIVE_URL } from "@/lib/site";
import "@/styles/end.css";
import "@/styles/native.css";

export async function generateMetadata({ params }: PageProps<"/[lang]/native">): Promise<Metadata> {
  const { lang } = (await params) as { lang: Lang };
  return pageMeta({ lang, path: "/native", title: NATIVE[lang].title, description: NATIVE[lang].description, alone: true });
}

export default async function NativePage({ params }: PageProps<"/[lang]/native">) {
  const { lang } = (await params) as { lang: Lang };
  const t = NATIVE[lang];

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
          <figure className="nt-phone">
            <Image src="/native/preview.webp" alt={t.previewAlt} width={990} height={1695} loading="eager" sizes="(max-width: 760px) 70vw, 360px" />
            <figcaption>{t.preview}</figcaption>
          </figure>
        </div>
      </section>

      <section className="nt-swaps" data-ground="dark" aria-labelledby="swaps">
        <Edge />
        <div className="nt-in">
          <h2 id="swaps">{t.swaps.title}</h2>
          <p>{t.swaps.text}</p>
          <ul>
            {t.swaps.list.map((swap) => (
              <li key={swap.to}>
                <span className="nt-from">{swap.from}</span>
                <span className="only-read"> {t.swaps.becomes} </span>
                <span className="nt-to">{swap.to}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="nt-more" data-ground="light">
        <Edge />
        <dl className="nt-in">
          {t.more.map((item) => (
            <div key={item.title}>
              <dt>{item.title}</dt>
              <dd>{item.text}</dd>
            </div>
          ))}
        </dl>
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
