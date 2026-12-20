"use client";

import { useEffect, useState } from "react";
import { PostView } from "@/components/site/PostView";
import { BLOG } from "@/content/blog";
import type { Post } from "@/lib/blog";
import { dirOf } from "@/lib/lang";

/** Shows what the editor sends. On its own it shows nothing. */
export function PreviewWindow() {
  const [post, setPost] = useState<Post>();

  useEffect(() => {
    if (window.parent === window) return;
    const onMessage = (event: MessageEvent<{ preview?: Post } | null>) => {
      // Tools in the browser send messages of their own.
      const next = event.data?.preview;
      if (!next || event.origin !== window.location.origin || event.source !== window.parent) return;
      document.documentElement.lang = next.lang;
      document.documentElement.dir = dirOf(next.lang);
      setPost(next);
    };
    // A link would lead the preview away from the post.
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element).closest("a");
      if (link && !link.getAttribute("href")?.startsWith("#")) event.preventDefault();
    };
    window.addEventListener("message", onMessage);
    window.addEventListener("click", onClick, { capture: true });
    window.parent.postMessage({ isPreviewReady: true }, window.location.origin);
    return () => {
      window.removeEventListener("message", onMessage);
      window.removeEventListener("click", onClick, { capture: true });
    };
  }, []);

  return post && <article className="bl-in bl-post bl-window"><PostView post={post} t={BLOG[post.lang]} /></article>;
}
