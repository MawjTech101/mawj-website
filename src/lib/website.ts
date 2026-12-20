import { CONTENT, type ContentName, type ContentOf } from "@/content";
import { readPosts, type Post } from "./blog";
import type { Lang } from "./lang";
import { PLANTAI_KEY, PLANTAI_URL } from "./plantai";
import { readChanges, withChanges } from "./texts";

/** A change in the dashboard is online after about this time. */
const SECONDS = 60;
const PATIENCE_MS = 8000;

/**
 * Asks the database for what the owner has written, once a minute for the whole website. Without an answer, a page that is
 * online stays as it is: Next.js keeps the last one when a new one fails. Only the build has none yet, so it goes on with
 * what is in the code.
 */
async function ask<T>(name: string, read: (answer: unknown) => T, fallback: T): Promise<T> {
  try {
    const response = await fetch(`${PLANTAI_URL}/rest/v1/rpc/${name}`, {
      headers: { apikey: PLANTAI_KEY },
      next: { revalidate: SECONDS },
      signal: AbortSignal.timeout(PATIENCE_MS),
    });
    if (!response.ok) throw new Error(`status ${response.status}`);
    return read(await response.json());
  } catch (e) {
    const isOnline = process.env.NODE_ENV === "production" && process.env.NEXT_PHASE !== "phase-production-build";
    if (isOnline) throw e;
    console.warn(`${name}: no answer, so the website is built without it (${e instanceof Error ? e.message : e})`);
    return fallback;
  }
}

const changes = () => ask("site_texts", readChanges, { en: new Map(), ar: new Map() });

/** The texts of a page as they are now: those in the code, with what the owner has changed in the dashboard. */
export async function contentOf<Name extends ContentName>(name: Name, lang: Lang): Promise<ContentOf<Name>> {
  return withChanges(CONTENT[name][lang] as ContentOf<Name>, name, (await changes())[lang]);
}

/** The posts that are online. */
export const sitePosts = (): Promise<Post[]> =>
  ask("site_posts", (rows) => readPosts(rows, (reason) => console.error(`A post is left out. ${reason}`)), []);
