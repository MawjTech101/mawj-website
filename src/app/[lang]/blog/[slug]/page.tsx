import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PaperText } from "@/components/site/PaperText";
import { BLOG } from "@/content/blog";
import { readPosts } from "@/lib/blog";
import { to, type Lang } from "@/lib/lang";
import { pageMeta } from "@/lib/meta";

export const dynamicParams = false;

export function generateStaticParams() {
  return readPosts().map(({ slug }) => ({ slug }));
}

type Props = PageProps<"/[lang]/blog/[slug]">;

async function postOf(params: Props["params"]) {
  const { lang, slug } = (await params) as { lang: Lang; slug: string };
  const post = readPosts().find((candidate) => candidate.slug === slug);
  if (!post) notFound();
  return { lang, post };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, post } = await postOf(params);
  const meta = pageMeta({ lang, path: `/blog/${post.slug}`, title: post.title, description: post.description });
  return { ...meta, openGraph: { ...meta.openGraph, type: "article", publishedTime: post.date, authors: [post.author] } };
}

export default async function PostPage({ params }: Props) {
  const { lang, post } = await postOf(params);
  const t = BLOG[lang];
  const day = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

  return (
    <article className="bl-in bl-post">
      <Link className="text-link" href={to(lang, "/blog")}>
        {t.back}
      </Link>
      {t.english && <p className="bl-lead">{t.english}</p>}
      <Image className="bl-picture wave-cut" src={post.picture} alt={post.pictureAlt} width={1200} height={800} loading="eager" sizes="(max-width: 1080px) 100vw, 1080px" />

      <div className="bl-body" lang="en" dir="ltr">
        {post.sections.length > 1 && (
          <nav className="bl-contents" aria-label={BLOG.en.contents}>
            <ul>
              {post.sections.map((section) => (
                <li key={section.id}>
                  <a href={`#${section.id}`}>{section.title}</a>
                </li>
              ))}
            </ul>
          </nav>
        )}
        <div className="bl-text">
          <h1>{post.title}</h1>
          <p className="bl-by">
            <time dateTime={post.date}>{day.format(new Date(post.date))}</time>
            <span>{BLOG.en.minutes(post.minutes)}</span>
            <span>
              {BLOG.en.by} {post.author}
            </span>
          </p>
          <PaperText blocks={post.intro} />
          {post.sections.map((section) => (
            <section key={section.id} aria-labelledby={section.id}>
              <h2 id={section.id}>{section.title}</h2>
              <PaperText blocks={section.blocks} />
            </section>
          ))}
        </div>
      </div>
    </article>
  );
}
