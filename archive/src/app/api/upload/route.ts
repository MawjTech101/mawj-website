import { createClient } from "@supabase/supabase-js";
import { refuseUnlessAdmin } from "@/lib/admin-auth";
import { MAX_UPLOAD_BYTES, isAllowedPath, pictureType } from "@/lib/upload-rules";

const BUCKET = "mawj_storage";

/** The form around the file needs a little room too. */
const MAX_REQUEST_BYTES = MAX_UPLOAD_BYTES + 64 * 1024;

const refuse = (error: string, status: number) => Response.json({ error }, { status });

/** Saves a picture of a project. It writes with the service key, which no rule of the database stops: admins only. */
export async function POST(request: Request) {
  const refusal = await refuseUnlessAdmin();
  if (refusal) return refusal;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return refuse("The storage is not connected", 503);

  if (Number(request.headers.get("content-length") ?? 0) > MAX_REQUEST_BYTES) return refuse("The picture is too large", 413);

  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  const path = form?.get("path");
  if (!(file instanceof File) || typeof path !== "string") return refuse("Missing file or path", 400);
  if (!isAllowedPath(path)) return refuse("This path is not allowed", 400);
  if (file.size > MAX_UPLOAD_BYTES) return refuse("The picture is too large", 413);

  const bytes = new Uint8Array(await file.arrayBuffer());
  const contentType = pictureType(bytes);
  if (!contentType) return refuse("Only JPEG, PNG, WebP, AVIF and GIF", 415);

  const storage = createClient(url, serviceKey, { auth: { persistSession: false } }).storage.from(BUCKET);
  const { error } = await storage.upload(path, bytes, { contentType, upsert: false });
  if (error) {
    console.error("[upload]", error);
    return refuse("The picture could not be saved", 502);
  }
  return Response.json({ url: storage.getPublicUrl(path).data.publicUrl });
}
