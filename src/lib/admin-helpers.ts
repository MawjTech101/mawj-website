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
