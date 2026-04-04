import { createSupabaseBrowserClient } from "./supabase-browser";

const supabase = createSupabaseBrowserClient();

export async function fetchTable<T>(
  table: string,
  orderBy = "order",
  ascending = true
): Promise<T[]> {
  const { data, error } = await supabase
    .from(table)
    .select("*")
    .order(orderBy, { ascending });

  if (error) throw error;
  return (data ?? []) as T[];
}

export async function insertRow<T extends Record<string, unknown>>(
  table: string,
  row: T
): Promise<T> {
  const { data, error } = await supabase
    .from(table)
    .insert(row)
    .select()
    .single();

  if (error) throw error;
  return data as T;
}

export async function updateRow<T extends Record<string, unknown>>(
  table: string,
  id: string,
  updates: Partial<T>
): Promise<T> {
  const { data, error } = await supabase
    .from(table)
    .update(updates)
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  return data as T;
}

export async function deleteRow(table: string, id: string): Promise<void> {
  const { error } = await supabase.from(table).delete().eq("id", id);
  if (error) throw error;
}

export async function fetchCount(table: string): Promise<number> {
  const { count, error } = await supabase
    .from(table)
    .select("*", { count: "exact", head: true });

  if (error) throw error;
  return count ?? 0;
}

/* ── Storage helpers ────────────────────────────────────── */

const BUCKET = "mawj_storage";

/**
 * Upload a file to `mawj-storage/<path>`.
 * Uses upsert so re-uploading the same name overwrites.
 */
export async function uploadFile(
  path: string,
  file: File
): Promise<string> {
  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(path, file, { upsert: true });

  if (error) throw error;

  const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
  return data.publicUrl;
}

/** Delete a file from `mawj-storage/<path>`. */
export async function deleteFile(path: string): Promise<void> {
  const { error } = await supabase.storage.from(BUCKET).remove([path]);
  if (error) throw error;
}

/** List files inside `mawj-storage/<folder>`. */
export async function listFiles(folder: string) {
  const { data, error } = await supabase.storage.from(BUCKET).list(folder);
  if (error) throw error;
  return data ?? [];
}
