import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { LogoWave } from "@/components/site/Logo";
import { PlaceIcon } from "@/components/site/PlaceIcon";
import { LINKS } from "@/content/links";
import { LANGS, to, withoutLang, type Lang } from "@/lib/lang";
import { placesOf, readyLinks } from "@/lib/links";
import { pageMeta } from "@/lib/meta";
import { contentOf } from "@/lib/website";
import "@/styles/links.css";

/** The picture of a link. One that is new in the dashboard gets our wave. */
const PICTURES: Record<string, { name: string; src: string[] }> = {
  "/plantai": { name: "plantai", src: ["/plantai/icon.webp"] },
  "/native": { name: "native", src: ["/native/logo.webp"] },
  "https://snowlex.eu": { name: "snowlex", src: ["/snowlex/mark.webp"] },
  "/about": { name: "about", src: ["/about/mohammad-soqar.webp", "/about/sham-alahmad.webp"] },
};

const OTHER = { en: { name: "العربية", short: "ع" }, ar: { name: "English", short: "EN" } };

export async function generateMetadata({ params }: PageProps<"/[lang]/links">): Promise<Metadata> {
  const { lang } = (await params) as { lang: Lang };
  const { title, description } = await contentOf("links", lang);
  return pageMeta({ lang, path: "/links", title, description });
}

function Picture({ address }: { address: string }) {
  const picture = PICTURES[address];
  return (
    <span className="lk-picture" data-of={picture?.name}>
      {picture ? picture.src.map((src) => <Image key={src} src={src} alt="" width={112} height={112} sizes="56px" />) : <LogoWave />}
    </span>
  );
}

/** The one link of our profiles, so without the menu and the footer. What stands here is written in the dashboard, under Texts. */
export default async function LinksPage({ params }: PageProps<"/[lang]/links">) {
  const { lang } = (await params) as { lang: Lang };
  const otherLang = LANGS.find((one) => one !== lang)!;
  const [t, other] = await Promise.all([contentOf("links", lang), contentOf("links", otherLang)]);

  return (
    <div className="lk">
      <Image className="lk-sea" src="/ocean/still.jpg" alt="" fill sizes="(max-width: 60vh) 178vh, 100vw" preload />
      <a className="button key key-paper lk-lang" href={to(otherLang, "/links")} hrefLang={otherLang} lang={otherLang} aria-label={OTHER[lang].name}>
        {OTHER[lang].short}
      </a>
      <div className="lk-in">
        <span className="lk-mark">
          <LogoWave />
        </span>
        <h1>{t.headline}</h1>
        <p>{t.text}</p>
        <ul className="lk-links">
          {readyLinks(t.links, other.links, LINKS[lang].links).map(({ name, text, address }, i) => {
            const page = address.startsWith("/") ? withoutLang(address) : address;
            return (
              <li key={address}>
                <Link className={i === 0 ? "button key" : "button key key-paper"} href={page.startsWith("/") ? to(lang, page) : page}>
                  <Picture address={page} />
                  <span className="lk-words">
                    <strong>{name}</strong>
                    <small>{text}</small>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
        <ul className="lk-places">
          {placesOf(t.places, other.places).map(({ name, address }) => (
            <li key={name}>
              {address ? (
                <a href={address} aria-label={name}>
                  <PlaceIcon name={name} />
                </a>
              ) : (
                <span role="img" aria-label={`${name}, ${t.soon}`}>
                  <PlaceIcon name={name} />
                </span>
              )}
            </li>
          ))}
        </ul>
        <Link className="lk-home" href={to(lang, "/")} dir="ltr">
          {t.home}
        </Link>
      </div>
    </div>
  );
}
