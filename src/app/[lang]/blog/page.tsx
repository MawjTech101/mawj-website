import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { PostFacts } from "@/components/site/PostView";
import { postsFor } from "@/lib/blog";
import { dirOf, to, type Lang } from "@/lib/lang";
import { pageMeta } from "@/lib/meta";
import { contentOf, sitePosts } from "@/lib/website";

export async function generateMetadata({ params }: PageProps<"/[lang]/blog">): Promise<Metadata> {
  const { lang } = (await params) as { lang: Lang };
  const { title, description } = await contentOf("blog", lang);
  return pageMeta({ lang, path: "/blog", title, description });
}

/** While there is no post, this address leads home. */
export default async function BlogPage({ params }: PageProps<"/[lang]/blog">) {
  const { lang } = (await params) as { lang: Lang };
  const t = await contentOf("blog", lang);
  const posts = postsFor(lang, await sitePosts());
  if (posts.length === 0) redirect(to(lang, "/"));
  const words = await contentOf("blog", posts[0].lang);

  return (
    <div className="bl-in">
      <h1>{t.headline}</h1>
      <p className="bl-lead">{t.lead}</p>
      {posts[0].lang !== lang && <p className="bl-lead">{t.otherLanguage}</p>}
      <ul className="bl-list" lang={posts[0].lang} dir={dirOf(posts[0].lang)}>
        {posts.map((post, i) => (
          <li key={post.slug}>
            <Link href={to(lang, `/blog/${post.slug}`)}>
              <Image src={post.picture} alt="" width={1200} height={800} loading={i === 0 ? "eager" : "lazy"} sizes="(max-width: 760px) 100vw, 640px" />
              <div>
                <h2>{post.title}</h2>
                <p>{post.description}</p>
                <small>
                  <PostFacts post={post} t={words} />
                </small>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
