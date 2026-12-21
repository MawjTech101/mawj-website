import { obstacleIn, type PostText } from "../blog.ts";
import { picturesIn, readPicture } from "../post-text.ts";
import type { Lang } from "../lang.ts";

/** A post as the dashboard knows it: also a draft in which something is missing. */
export interface AdminPost extends PostText {
  id: string;
  status: "draft" | "published";
  /** 2026-12-20. Null as long as it was never online. */
  published_on: string | null;
  updated_at: string;
}

const FIELDS = ["slug", "title", "description", "body", "picture", "picture_alt", "author"] as const;

const isLang = (value: unknown): value is Lang => value === "en" || value === "ar";

/** The rows of the database function admin_posts. Throws when they make no sense. */
export function readAdminPosts(rows: unknown): AdminPost[] {
  if (!Array.isArray(rows)) throw new Error("The posts are not a list");
  return rows.map((row: Record<string, unknown> | null) => {
    const { id, lang, status, published_on, updated_at } = row ?? {};
    if (typeof id !== "string" || !isLang(lang) || (status !== "draft" && status !== "published") || typeof updated_at !== "string") {
      throw new Error("A post that this page cannot read");
    }
    const texts = Object.fromEntries(FIELDS.map((name) => [name, typeof row?.[name] === "string" ? row[name] : ""]));
    return {
      ...(texts as Omit<PostText, "lang">),
      id,
      lang,
      status,
      updated_at,
      published_on: typeof published_on === "string" ? published_on : null,
    };
  });
}

/** The pictures of the bucket that a post shows: its cover and those in its text. */
export const picturesOf = (post: PostText): string[] => [
  ...(post.picture.startsWith("posts/") ? [post.picture] : []),
  ...picturesIn(post.body),
];

/** What the editor changes. */
export const textOf = (post: PostText): PostText => ({
  slug: post.slug,
  lang: post.lang,
  title: post.title,
  description: post.description,
  body: post.body,
  picture: post.picture,
  picture_alt: post.picture_alt,
  author: post.author,
});

export const isSame = (a: PostText, b: PostText): boolean =>
  a.lang === b.lang && FIELDS.every((name) => a[name] === b[name]);

const LONGEST: Partial<Record<keyof PostText, number>> = {
  title: 120,
  description: 300,
  body: 60_000,
  picture_alt: 300,
  author: 80,
  slug: 80,
};

/** Something that has to change first, and where. */
export interface Objection {
  field: keyof PostText;
  text: string;
  /** In the text of the post. */
  line?: number;
}

const MISSING: [field: keyof PostText, text: string][] = [
  ["title", "A title is missing."],
  ["description", "The short description is missing."],
  ["picture", "A picture is missing."],
  ["picture_alt", "Say in a few words what the picture shows."],
  ["body", "The text is missing."],
  ["author", "Who has written it?"],
];

/** What keeps a post from being saved, or with `isOnline` from being online. */
export function objectionTo(post: PostText, isOnline: boolean): Objection | null {
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(post.slug)) {
    return { field: "slug", text: "The address needs small Latin letters, numbers and dashes, such as how-we-test." };
  }
  for (const [field, most] of Object.entries(LONGEST) as [keyof PostText, number][]) {
    if (post[field].length > most) return { field, text: `At most ${most.toLocaleString("en-US")} signs. These are ${post[field].length.toLocaleString("en-US")}.` };
  }
  const obstacle = obstacleIn(post.body);
  if (obstacle) return { field: "body", text: obstacle.reason, line: obstacle.line };
  const unnamed = post.body.split("\n").findIndex((line) => readPicture(line)?.alt.trim() === "");
  if (isOnline && unnamed >= 0) return { field: "body", text: "Say below each picture in the text what it shows.", line: unnamed + 1 };
  const missing = isOnline && MISSING.find(([field]) => post[field].trim() === "");
  return missing ? { field: missing[0], text: missing[1] } : null;
}

const REFUSALS: Record<string, Objection> = {
  slug_taken: { field: "slug", text: "Another post has this address already." },
  address_fixed: { field: "slug", text: "The address of a post that is online cannot change. Take it offline first." },
};

/** What the database says about a post that it does not take, such as "missing_author" or "invalid_picture". */
export function refusalOf(message: string): Objection | null {
  if (REFUSALS[message]) return REFUSALS[message];
  const [, kind, name] = /^(invalid|missing)_(\w+)$/.exec(message) ?? [];
  const field = [...FIELDS, "lang" as const].find((one) => one === name);
  if (!field) return null;
  const missing = MISSING.find(([one]) => one === field)?.[1];
  return { field, text: kind === "missing" && missing ? missing : "The database does not take this. Please look at it again." };
}
