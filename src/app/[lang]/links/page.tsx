import type { Metadata } from "next";
import Link from "next/link";
import { Chapter } from "@/components/site/Chapter";
import { LINKS } from "@/content/links";
import { LANGS, to, withoutLang, type Lang } from "@/lib/lang";
import { readyLinks } from "@/lib/links";
import { pageMeta } from "@/lib/meta";
import { contentOf } from "@/lib/website";
import "@/styles/links.css";

export async function generateMetadata({ params }: PageProps<"/[lang]/links">): Promise<Metadata> {
  const { lang } = (await params) as { lang: Lang };
  const { title, description } = await contentOf("links", lang);
  return pageMeta({ lang, path: "/links", title, description });
}

/** The one link of our profiles. What stands here is written in the dashboard, under Texts. */
export default async function LinksPage({ params }: PageProps<"/[lang]/links">) {
  const { lang } = (await params) as { lang: Lang };
  const [t, other] = await Promise.all([lang, LANGS.find((one) => one !== lang)!].map((one) => contentOf("links", one)));
  const apps = readyLinks(t.apps, other.apps, LINKS[lang].apps);
  const places = readyLinks(t.places, other.places, LINKS[lang].places);
  const inside = (address: string) => (address.startsWith("/") ? to(lang, withoutLang(address)) : address);

  return (
    <Chapter shot="contact" ground="dark" words={["MAWJ", "HELLO"]}>
      <div className="side lk">
        <h1>{t.headline}</h1>
        <p className="lead">{t.text}</p>
        <ul className="lk-apps">
          {apps.map((app, i) => (
            <li key={app.address}>
              <Link className="button key" href={inside(app.address)} data-key={i === 0 ? "Enter" : undefined}>
                <span>{app.name}</span>
                <small>{app.text}</small>
              </Link>
            </li>
          ))}
        </ul>
        {places.length > 0 && (
          <ul className="lk-places">
            {places.map((place) => (
              <li key={place.address}>
                <a className="button key key-paper" href={place.address}>
                  {place.name}
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Chapter>
  );
}
