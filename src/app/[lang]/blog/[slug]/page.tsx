import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PostView } from "@/components/site/PostView";
import { postAt } from "@/lib/blog";
import { LANGS, to, type Lang } from "@/lib/lang";
import { pageMeta } from "@/lib/meta";
import { contentOf, sitePosts } from "@/lib/website";

/** A post that comes later gets its page when somebody opens it for the first time. */
export async function generateStaticParams() {
  return (await sitePosts()).map(({ slug }) => ({ slug }));
}

type Props = PageProps<"/[lang]/blog/[slug]">;

async function postOf(params: Props["params"]) {
  const { lang, slug } = (await params) as { lang: Lang; slug: string };
  const posts = await sitePosts();
  const post = postAt(lang, slug, posts);
  if (!post) notFound();
  const langs = LANGS.filter((one) => posts.some((other) => other.slug === slug && other.lang === one));
  return { lang, post, langs };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, post, langs } = await postOf(params);
  return pageMeta({
    lang,
    path: `/blog/${post.slug}`,
    title: post.title,
    description: post.description,
    langs,
    article: { date: post.date, author: post.author, picture: post.picture, pictureAlt: post.pictureAlt },
  });
}

export default async function PostPage({ params }: Props) {
  const { lang, post } = await postOf(params);
  const t = await contentOf("blog", lang);

  return (
    <article className="bl-in bl-post">
      <Link className="text-link" href={to(lang, "/blog")}>
        {t.back}
      </Link>
      {post.lang !== lang && <p className="bl-lead">{t.otherLanguage}</p>}
      <PostView post={post} t={await contentOf("blog", post.lang)} />
    </article>
  );
}
