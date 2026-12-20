"use client";

import { useEffect, useRef, useState } from "react";
import { toPost, type Post, type PostText } from "@/lib/blog";

const today = () => new Date().toISOString().slice(0, 10);

function tryPost(text: PostText, date: string): Post | null {
  try {
    return toPost({ ...text, title: text.title || "The title" }, date);
  } catch {
    return null;
  }
}

/**
 * The post as the website shows it: a small window with the styles of the website, on /post-preview. While the text has
 * something in it that does not work, the window keeps what it had.
 */
export function Preview({ text, date }: { text: PostText; date: string | null }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      const isOurs = event.origin === window.location.origin && event.source === frame.current?.contentWindow;
      if (isOurs && event.data?.isPreviewReady) setIsReady(true);
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  useEffect(() => {
    const post = tryPost(text, date ?? today());
    if (isReady && post) frame.current?.contentWindow?.postMessage({ preview: post }, window.location.origin);
  }, [isReady, text, date]);

  return <iframe ref={frame} className="ad-preview" src="/post-preview" title="The post as on the website" />;
}
