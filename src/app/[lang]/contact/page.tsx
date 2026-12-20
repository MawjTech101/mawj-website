import type { Metadata } from "next";
import Link from "next/link";
import { JoinLink } from "@/components/join/JoinLink";
import { Wave } from "@/components/site/Wave";
import { to, type Lang } from "@/lib/lang";
import { pageMeta } from "@/lib/meta";
import { EMAIL, mailto } from "@/lib/site";
import { contentOf } from "@/lib/website";

export async function generateMetadata({ params }: PageProps<"/[lang]/contact">): Promise<Metadata> {
  const { lang } = (await params) as { lang: Lang };
  const { title, description } = await contentOf("contact", lang);
  return pageMeta({ lang, path: "/contact", title, description });
}

export default async function ContactPage({ params }: PageProps<"/[lang]/contact">) {
  const { lang } = (await params) as { lang: Lang };
  const t = await contentOf("contact", lang);

  return (
    <section className="ct">
      <Wave kind="rest" className="ct-wave" />
      <div className="ct-in">
        <h1>{t.headline}</h1>
        <p>{t.text}</p>
        <a className="ct-mail" href={mailto()}>
          <bdi>{EMAIL}</bdi>
        </a>
        <p className="ct-links">
          <JoinLink lang={lang} />
          <Link href={to(lang, "/plantai/support")}>{t.help}</Link>
        </p>
      </div>
    </section>
  );
}
