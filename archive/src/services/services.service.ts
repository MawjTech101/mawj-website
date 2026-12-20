import { supabase } from "@/lib/supabase";
import type { Service } from "@/lib/types";

export async function getServices(): Promise<Service[]> {
  const { data, error } = await supabase
    .from("services")
    .select("*")
    .order("order", { ascending: true });

  if (error) throw error;
  return data ?? [];
}

export async function createService(
  service: Omit<Service, "id">
): Promise<Service> {
  const { data, error } = await supabase
    .from("services")
    .insert(service)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateService(
  id: string,
  updates: Partial<Service>
): Promise<Service> {
  const { data, error } = await supabase
    .from("services")
    .update(updates)
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  return data;
}
