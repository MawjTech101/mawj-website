import { PLANTAI_URL } from "./plantai.ts";
import { plainText, parseInline } from "./inline.ts";
import type { Paper } from "./paper.ts";
import { obstacleIn, parseBody } from "./post-text.ts";

export { obstacleIn, type Obstacle } from "./post-text.ts";
import type { Lang } from "./lang.ts";

/** What the owner writes, as the database keeps it. */
export interface PostText {
  slug: string;
  lang: Lang;
  title: string;
  description: string;
  body: string;
  /** A picture of the website, "/plantai/photo-lily.webp", or one of the bucket, "posts/<uuid>.webp". */
  picture: string;
  picture_alt: string;
  author: string;
}

/** A post, ready to be shown. */
export interface Post extends Omit<Paper, "title"> {
  slug: string;
  lang: Lang;
  title: string;
  description: string;
  /** 2026-12-20 */
  date: string;
  author: string;
  /** The address of the picture. */
  picture: string;
  pictureAlt: string;
  minutes: number;
}

const WORDS_PER_MINUTE = 220;
const BUCKET = `${PLANTAI_URL}/storage/v1/object/public/website/`;

export const pictureAddress = (picture: string): string =>
  picture === "" || picture.startsWith("/") ? picture : `${BUCKET}${picture}`;

/** Throws when the text cannot be shown. */
export function toPost(text: PostText, date: string): Post {
  const obstacle = obstacleIn(text.body);
  if (obstacle) throw new Error(`${text.slug}, line ${obstacle.line}: ${obstacle.reason}`);
  const { intro, sections } = parseBody(text.body);
  const words = plainText(parseInline(text.body)).split(/\s+/).filter(Boolean).length;
  return {
    slug: text.slug,
    lang: text.lang,
    title: text.title,
    description: text.description,
    date,
    author: text.author,
    picture: pictureAddress(text.picture),
    pictureAlt: text.picture_alt,
    minutes: Math.max(1, Math.round(words / WORDS_PER_MINUTE)),
    intro,
    sections,
  };
}

const TEXTS = ["slug", "title", "description", "body", "picture", "picture_alt", "author", "published_on"] as const;

/** One row of the database function site_posts. Throws when it makes no sense. */
function readRow(row: unknown): Post {
  const given = (row ?? {}) as Record<string, unknown>;
  for (const name of TEXTS) {
    if (typeof given[name] !== "string" || given[name] === "") throw new Error(`A post without "${name}"`);
  }
  if (given.lang !== "en" && given.lang !== "ar") throw new Error("A post in no language of ours");
  const date = given.published_on as string;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error("A post without a day");
  return toPost(given as unknown as PostText, date);
}

/** The posts that can be shown, the newest first. One that cannot stays away and does not take the others with it. */
export function readPosts(rows: unknown, onRefused: (reason: string) => void = () => {}): Post[] {
  if (!Array.isArray(rows)) throw new Error("The posts are not a list");
  return rows
    .flatMap((row) => {
      try {
        return [readRow(row)];
      } catch (e) {
        onRefused(e instanceof Error ? e.message : String(e));
        return [];
      }
    })
    .sort((a, b) => b.date.localeCompare(a.date));
}

/** The posts for a language. As long as there is none in it, the others stand there. */
export function postsFor(lang: Lang, posts: Post[]): Post[] {
  const own = posts.filter((post) => post.lang === lang);
  return own.length > 0 ? own : posts;
}

/** The post behind an address: in this language, or else the one that exists. */
export const postAt = (lang: Lang, slug: string, posts: Post[]): Post | undefined =>
  posts.find((post) => post.slug === slug && post.lang === lang) ?? posts.find((post) => post.slug === slug);

/** "How we test, twenty times" becomes "how-we-test-twenty-times". Empty when no Latin letter is in it. */
export function slugOf(title: string): string {
  return title
    .normalize("NFKD")
    .replace(/\p{M}|['’]/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, 80)
    .replace(/^-+|-+$/g, "");
}
