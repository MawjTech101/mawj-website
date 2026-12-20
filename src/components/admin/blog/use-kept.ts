import { useEffect, useState } from "react";
import { isSame, type AdminPost } from "@/lib/dashboard/posts";
import type { PostText } from "@/lib/blog";

interface Kept {
  text: PostText;
  at: string;
}

const KEEP_AFTER_MS = 400;

function read(key: string): Kept | null {
  try {
    const kept = JSON.parse(localStorage.getItem(key) ?? "null") as Kept | null;
    return typeof kept?.at === "string" && typeof kept.text?.body === "string" ? kept : null;
  } catch {
    return null;
  }
}

/**
 * Keeps in this browser what is not saved yet. What was left over from the last time is offered, and what is written now
 * does not overwrite it before there is an answer.
 */
export function useKept(id: string | undefined, saved: AdminPost | PostText, text: PostText) {
  const key = `mawj-post-${id ?? "new"}`;
  const [offer, setOffer] = useState(() => {
    const kept = read(key);
    return kept && !isSame(kept.text, saved) ? kept : null;
  });
  const isChanged = !isSame(text, saved);

  useEffect(() => {
    if (offer) return;
    const timer = setTimeout(() => {
      try {
        if (isChanged) localStorage.setItem(key, JSON.stringify({ text, at: new Date().toISOString() }));
        else localStorage.removeItem(key);
      } catch {
        // A full or closed storage. Saving to the database still works.
      }
    }, KEEP_AFTER_MS);
    return () => clearTimeout(timer);
  }, [key, offer, isChanged, text]);

  const forget = () => {
    localStorage.removeItem(key);
    setOffer(null);
  };

  return { offer, forget, take: () => setOffer(null) };
}
