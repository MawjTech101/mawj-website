import type { Metadata } from "next";
import Link from "next/link";
import { Wave } from "@/components/site/Wave";
import { CONTACT } from "@/content/contact";
import { to, type Lang } from "@/lib/lang";
import { pageMeta } from "@/lib/meta";
import { EMAIL, JOIN_TEST, mailto } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/[lang]/contact">): Promise<Metadata> {
  const { lang } = (await params) as { lang: Lang };
  return pageMeta({ lang, path: "/contact", title: CONTACT[lang].title, description: CONTACT[lang].description });
}

export default async function ContactPage({ params }: PageProps<"/[lang]/contact">) {
  const { lang } = (await params) as { lang: Lang };
  const t = CONTACT[lang];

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
          <a href={JOIN_TEST}>{t.links.test}</a>
          <Link href={to(lang, "/plantai/support")}>{t.links.help}</Link>
        </p>
      </div>
    </section>
  );
}
