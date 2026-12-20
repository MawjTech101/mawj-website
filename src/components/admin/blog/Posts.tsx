"use client";

import Image from "next/image";
import Link from "next/link";
import { Count } from "@/components/admin/Count";
import { Failed } from "@/components/admin/Failed";
import { Head } from "@/components/admin/Head";
import { Waiting } from "@/components/admin/Waiting";
import { pictureAddress } from "@/lib/blog";
import type { AdminPost } from "@/lib/dashboard/posts";
import { dayText } from "@/lib/dashboard/visits";
import { to } from "@/lib/lang";
import { usePosts } from "./use-posts";

/** What is online, and what is still being written. */
export function Posts() {
  const { posts, hasFailed, load } = usePosts();
  const drafts = posts?.filter(({ status }) => status === "draft") ?? [];
  const online = (posts?.filter(({ status }) => status === "published") ?? []).sort((a, b) =>
    (b.published_on ?? "").localeCompare(a.published_on ?? ""),
  );

  return (
    <>
      {(posts || hasFailed) && (
        <Head>
          <h1>
            {!posts && "Blog"}
            {posts?.length === 0 && "The first post is yours"}
            {posts && posts.length > 0 && <Headline online={online.length} drafts={drafts.length} />}
          </h1>
          <p>
            {online.length === 0
              ? "The blog is not on the website yet. It appears in the menu with the first post that you publish."
              : "A change is on the website in about a minute."}
          </p>
          <div className="ad-head-tools">
            <Link className="button" href="/admin/blog/new">
              {posts?.length === 0 ? "Begin to write" : "New post"}
            </Link>
            {online.length > 0 && (
              <a href="/blog" target="_blank">
                Open the blog
              </a>
            )}
          </div>
        </Head>
      )}
      {!posts && !hasFailed && <Waiting />}
      <div className="ad-in ad-posts">
        {hasFailed && !posts && <Failed text="The posts did not load. Check your connection." onRetry={load} />}
        {posts?.length === 0 && (
          <ol className="ad-to-come">
            <li>
              <b>A title</b> Write it large into the night. The address of the post comes from it.
            </li>
            <li>
              <b>Text and a picture</b> Next to it you see the post as the website shows it.
            </li>
            <li>
              <b>Publish</b> Until then it is a draft, and only you can read it.
            </li>
          </ol>
        )}
        <Shelf title="Drafts" posts={drafts} />
        <Shelf title="On the website" posts={online} />
      </div>
    </>
  );
}

function Headline({ online, drafts }: { online: number; drafts: number }) {
  if (drafts === 0) {
    return (
      <>
        <Count name="online" value={online} /> {online === 1 ? "post is" : "posts are"} online
      </>
    );
  }
  return (
    <>
      <Count name="drafts" value={drafts} /> {drafts === 1 ? "draft waits" : "drafts wait"} for you
    </>
  );
}

function Shelf({ title, posts }: { title: string; posts: AdminPost[] }) {
  if (posts.length === 0) return null;
  return (
    <section>
      <h2>
        {title} <span>{posts.length}</span>
      </h2>
      <ul className="ad-shelf">
        {posts.map((post) => (
          <li key={post.id}>
            <Link href={`/admin/blog/${post.id}`}>
              <span className="ad-cover">
                {post.picture && <Image src={pictureAddress(post.picture)} alt="" width={480} height={320} sizes="(max-width: 760px) 100vw, 360px" />}
              </span>
              <span className="ad-cover-text" lang={post.lang} dir="auto">
                <strong>{post.title || "Without a title"}</strong>
                {post.description && <span>{post.description}</span>}
              </span>
              <small>{factsOf(post)}</small>
            </Link>
            {post.status === "published" && (
              <a href={to(post.lang, `/blog/${post.slug}`)} target="_blank">
                Open
              </a>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Such as "English, changed yesterday". */
function factsOf({ lang, status, published_on, updated_at }: AdminPost): string {
  const language = lang === "ar" ? "Arabic" : "English";
  const now = new Date();
  return status === "published" && published_on
    ? `${language}, since ${dayText(new Date(`${published_on}T12:00:00Z`), now)}`
    : `${language}, changed ${dayText(new Date(updated_at), now)}`;
}
