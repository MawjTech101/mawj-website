import type { Metadata } from "next";
import Link from "next/link";
import { JoinLink } from "@/components/join/JoinLink";
import { Chapter } from "@/components/site/Chapter";
import { to, type Lang } from "@/lib/lang";
import { pageMeta } from "@/lib/meta";
import { EMAIL, mailto } from "@/lib/site";
import { contentOf } from "@/lib/website";
import "@/styles/contact.css";

export async function generateMetadata({ params }: PageProps<"/[lang]/contact">): Promise<Metadata> {
  const { lang } = (await params) as { lang: Lang };
  const { title, description } = await contentOf("contact", lang);
  return pageMeta({ lang, path: "/contact", title, description });
}

export default async function ContactPage({ params }: PageProps<"/[lang]/contact">) {
  const { lang } = (await params) as { lang: Lang };
  const [t, { menu }] = await Promise.all([contentOf("contact", lang), contentOf("shared", lang)]);

  return (
    <Chapter shot="contact" ground="dark" words={["HELLO", "MAWJ"]}>
      <div className="side ct">
        <h1>{t.headline}</h1>
        <p className="lead">{t.text}</p>
        <a className="ct-mail" href={mailto()}>
          <bdi>{EMAIL}</bdi>
        </a>
        <p className="ct-links">
          <Link href={to(lang, "/services")}>{menu.services}</Link>
          <JoinLink lang={lang} />
          <Link href={to(lang, "/plantai/support")}>{t.help}</Link>
        </p>
      </div>
    </Chapter>
  );
}
