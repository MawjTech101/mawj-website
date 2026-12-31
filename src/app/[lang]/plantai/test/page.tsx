import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { JoinForm } from "@/components/join/JoinForm";
import { to, type Lang } from "@/lib/lang";
import { pageMeta } from "@/lib/meta";
import { EMAIL, mailto } from "@/lib/site";
import { contentOf } from "@/lib/website";
import "@/styles/plantai.css";

export async function generateMetadata({ params }: PageProps<"/[lang]/plantai/test">): Promise<Metadata> {
  const { lang } = (await params) as { lang: Lang };
  const { title, description } = (await contentOf("join", lang)).page;
  return pageMeta({ lang, path: "/plantai/test", title, description, alone: true });
}

/** The sign-up for the test with an address of its own, for links from elsewhere. */
export default async function JoinPage({ params }: PageProps<"/[lang]/plantai/test">) {
  const { lang } = (await params) as { lang: Lang };
  const [t, { store }] = await Promise.all([contentOf("join", lang), contentOf("plantai", lang)]);

  return (
    <section className="pa-hero" data-ground="dark">
      <Image className="pa-hero-leaf" src="/plantai/leaf-2000.webp" alt="" fill preload sizes="100vw" />
      <div className="jp-in">
        <div>
          <h1>{t.page.headline}</h1>
          <p className="pa-intro">{t.page.text}</p>
        </div>
        <div className="jp-panel">
          <noscript>
            <p className="jn-hint">
              {t.page.noScript} <a href={mailto("Join the test")}>{EMAIL}</a>
            </p>
          </noscript>
          <JoinForm lang={lang} t={t} store={store}>
            <Link className="button" href={to(lang, "/plantai")}>
              {t.back}
            </Link>
          </JoinForm>
        </div>
      </div>
    </section>
  );
}
