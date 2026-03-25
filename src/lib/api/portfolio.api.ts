import type { Project, ProjectType } from "@/lib/types";

export async function fetchProjects(type?: ProjectType): Promise<Project[]> {
  const params = type ? `?type=${type}` : "";
  const res = await fetch(`/api/portfolio${params}`);
  if (!res.ok) throw new Error("Failed to fetch projects");
  return res.json();
}

export async function fetchProject(slug: string): Promise<Project> {
  const res = await fetch(`/api/portfolio?slug=${slug}`);
  if (!res.ok) throw new Error("Failed to fetch project");
  return res.json();
}
