import { slugOf, type PostText } from "../blog.ts";
import { ServerError, type Json, type Server } from "../dashboard/server.ts";
import { objectionTo, readAdminPosts, refusalOf, textOf, type AdminPost } from "../dashboard/posts.ts";
import { FUNCTION } from "./overview.ts";

/** Something that the caller can put right. Its words go to Claude. */
export class Refusal extends Error {}

const EMPTY: PostText = { slug: "", lang: "en", title: "", description: "", body: "", picture: "", picture_alt: "", author: "" };

export const loadPosts = async (server: Server): Promise<AdminPost[]> =>
  readAdminPosts((await server.call(FUNCTION, { do: "posts" })).answer);

export async function postWith(server: Server, id: string): Promise<AdminPost> {
  const post = (await loadPosts(server)).find((one) => one.id === id);
  if (!post) throw new Refusal("There is no post with this id.");
  return post;
}

/** A change that the database may refuse by one of its rules. */
async function change(server: Server, body: Json): Promise<unknown> {
  try {
    return (await server.call(FUNCTION, body)).answer;
  } catch (e) {
    const objection = e instanceof ServerError ? refusalOf(e.code) : null;
    throw objection ? new Refusal(`${objection.field}: ${objection.text}`) : e;
  }
}

const refuse = (post: PostText, isOnline: boolean): void => {
  const objection = objectionTo(post, isOnline);
  if (!objection) return;
  const place = objection.line === undefined ? objection.field : `${objection.field}, line ${objection.line}`;
  throw new Refusal(`${place}: ${objection.text}`);
};

export type PostChange = Partial<PostText> & { id?: string };

/** Without an id it becomes a draft. With one, only the fields that are there change, online at once if the post is. */
export async function savePost(server: Server, { id, ...fields }: PostChange): Promise<AdminPost> {
  const old = id === undefined ? null : await postWith(server, id);
  const given = { ...(old ? textOf(old) : EMPTY), ...fields };
  const post = { ...given, slug: given.slug || slugOf(given.title) };
  refuse(post, old?.status === "published");
  const saved = await change(server, { do: "save_post", args: { post: old ? { ...post, id } : post } });
  if (typeof saved !== "string") throw new Refusal("There is no post with this id.");
  return await postWith(server, saved);
}

export async function setOnline(server: Server, id: string, isOnline: boolean): Promise<AdminPost> {
  if (isOnline) refuse(textOf(await postWith(server, id)), true);
  const isDone = await change(server, { do: "set_post_status", args: { id, status: isOnline ? "published" : "draft" } });
  if (isDone !== true) throw new Refusal("There is no post with this id.");
  return await postWith(server, id);
}

/** What is still missing before a post can go online, in words. Null when nothing is. */
export const missingIn = (post: AdminPost): string | null => objectionTo(textOf(post), true)?.text ?? null;
