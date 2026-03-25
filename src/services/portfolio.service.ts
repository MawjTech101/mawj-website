import { supabase } from "@/lib/supabase";
import type { Project, ProjectType } from "@/lib/types";

export async function getProjects(type?: ProjectType): Promise<Project[]> {
  let query = supabase
    .from("projects")
    .select("*")
    .order("order", { ascending: true });

  if (type) {
    query = query.eq("project_type", type);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data ?? [];
}

export async function getProjectBySlug(
  slug: string
): Promise<Project | null> {
  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .eq("slug", slug)
    .single();

  if (error) return null;
  return data;
}

export async function createProject(
  project: Omit<Project, "id" | "created_at">
): Promise<Project> {
  const { data, error } = await supabase
    .from("projects")
    .insert(project)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateProject(
  id: string,
  updates: Partial<Project>
): Promise<Project> {
  const { data, error } = await supabase
    .from("projects")
    .update(updates)
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  return data;
}
