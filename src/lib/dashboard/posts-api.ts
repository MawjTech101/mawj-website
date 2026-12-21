import { plantAi, troubleOf, type Result, type Trouble } from "../plantai-admin";
import { pictureAddress, type PostText } from "../blog";
import { picturesOf, readAdminPosts, refusalOf, type AdminPost, type Objection } from "./posts";

const BUCKET = "website";
const A_YEAR = "31536000";

/** "gone": somebody has deleted the post in the meantime. */
export type SaveResult =
  | { ok: true; id: string }
  | { ok: false; trouble: Trouble | "gone" }
  | { ok: false; objection: Objection };

type Failure = { code: string; message: string };

const failed = (status: number, { code, message }: Failure): SaveResult => {
  const objection = refusalOf(message);
  return objection ? { ok: false, objection } : { ok: false, trouble: troubleOf(status, code) };
};

export async function loadPosts(): Promise<Result<AdminPost[]>> {
  const { data, error, status } = await plantAi().rpc("admin_posts");
  if (error) return { ok: false, trouble: troubleOf(status, error.code) };
  try {
    return { ok: true, value: readAdminPosts(data) };
  } catch {
    return { ok: false, trouble: "failed" };
  }
}

/** Without an id it becomes a new draft. */
export async function savePost(post: PostText, id: string | undefined): Promise<SaveResult> {
  const { data, error, status } = await plantAi().rpc("save_post", { p_post: id ? { ...post, id } : post });
  if (error) return failed(status, error);
  return typeof data === "string" ? { ok: true, id: data } : { ok: false, trouble: "gone" };
}

export async function setPostStatus(id: string, to: AdminPost["status"]): Promise<SaveResult> {
  const { data, error, status } = await plantAi().rpc("set_post_status", { p_id: id, p_status: to });
  if (error) return failed(status, error);
  return data === true ? { ok: true, id } : { ok: false, trouble: "gone" };
}

/**
 * Deletes pictures of the bucket that no other post shows. When this fails, pictures that nobody sees are left over, and
 * nothing else happens.
 */
export async function removePictures(paths: readonly string[], others: readonly AdminPost[]): Promise<void> {
  const used = new Set(others.flatMap(picturesOf));
  const away = [...new Set(paths)].filter((path) => path.startsWith("posts/") && !used.has(path));
  if (away.length > 0) await plantAi().storage.from(BUCKET).remove(away);
}

/** The pictures go with the post, unless another post shows them as well. */
export async function deletePost(post: AdminPost, others: readonly AdminPost[]): Promise<Result<true>> {
  const { error, status } = await plantAi().rpc("delete_post", { p_id: post.id });
  if (error) return { ok: false, trouble: troubleOf(status, error.code) };
  await removePictures(picturesOf(post), others.filter((other) => other.id !== post.id));
  return { ok: true, value: true };
}

/** Gives back the path that belongs into the post, or null. Every upload gets a name of its own. */
export async function uploadPicture(picture: Blob): Promise<string | null> {
  const path = `posts/${crypto.randomUUID()}.${picture.type === "image/webp" ? "webp" : "jpg"}`;
  const { error } = await plantAi()
    .storage.from(BUCKET)
    .upload(path, picture, { contentType: picture.type, upsert: false, cacheControl: A_YEAR });
  return error ? null : path;
}

export { pictureAddress };
