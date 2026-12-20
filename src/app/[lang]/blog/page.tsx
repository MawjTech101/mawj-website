import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { BLOG } from "@/content/blog";
import { readPosts } from "@/lib/blog";
import { to, type Lang } from "@/lib/lang";
import { pageMeta } from "@/lib/meta";

const dayOf = (date: string) =>
  new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(date));

export async function generateMetadata({ params }: PageProps<"/[lang]/blog">): Promise<Metadata> {
  const { lang } = (await params) as { lang: Lang };
  return pageMeta({ lang, path: "/blog", title: BLOG[lang].title, description: BLOG[lang].description });
}

/** While there is no post, next.config.ts leads this address home. */
export default async function BlogPage({ params }: PageProps<"/[lang]/blog">) {
  const { lang } = (await params) as { lang: Lang };
  const t = BLOG[lang];

  return (
    <div className="bl-in">
      <h1>{t.headline}</h1>
      <p className="bl-lead">{t.lead}</p>
      {t.english && <p className="bl-lead">{t.english}</p>}
      <ul className="bl-list" lang="en" dir="ltr">
        {readPosts().map((post, i) => (
          <li key={post.slug}>
            <Link href={to(lang, `/blog/${post.slug}`)}>
              <Image src={post.picture} alt="" width={1200} height={800} loading={i === 0 ? "eager" : "lazy"} sizes="(max-width: 760px) 100vw, 640px" />
              <div>
                <h2>{post.title}</h2>
                <p>{post.description}</p>
                <small>
                  <time dateTime={post.date}>{dayOf(post.date)}</time>
                  <span>{BLOG.en.minutes(post.minutes)}</span>
                </small>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
