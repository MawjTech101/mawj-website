"use client";

import Link from "next/link";
import { Failed } from "@/components/admin/Failed";
import { Head } from "@/components/admin/Head";
import { Waiting } from "@/components/admin/Waiting";
import { Editor } from "./Editor";
import { usePosts } from "./use-posts";

/** Loads the post before the editor begins, so that nothing typed is overwritten by an answer that comes late. */
export function PostPage({ id }: { id: string | undefined }) {
  const { posts, hasFailed, load } = usePosts();
  const post = posts?.find((one) => one.id === id);

  if (posts && (post || !id)) return <Editor post={post} others={posts.filter((one) => one !== post)} />;
  if (!posts && !hasFailed) return <Waiting />;
  return (
    <>
      <Head>
        <h1>{posts ? "This post is gone" : "Blog"}</h1>
        <p>
          <Link href="/admin/blog">All posts</Link>
        </p>
      </Head>
      <div className="ad-in ad-parts">
        {!posts && <Failed text="The post did not load. Check your connection." onRetry={load} />}
      </div>
    </>
  );
}
