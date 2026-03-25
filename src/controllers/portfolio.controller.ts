import { NextRequest } from "next/server";
import * as portfolioService from "@/services/portfolio.service";
import type { ProjectType } from "@/lib/types";

export async function handleGetProjects(request: NextRequest) {
  try {
    const type = request.nextUrl.searchParams.get("type") as
      | ProjectType
      | null;
    const projects = await portfolioService.getProjects(type ?? undefined);
    return Response.json(projects);
  } catch {
    return Response.json({ error: "Failed to fetch projects" }, { status: 500 });
  }
}

export async function handleCreateProject(request: NextRequest) {
  try {
    const body = await request.json();
    const project = await portfolioService.createProject(body);
    return Response.json(project, { status: 201 });
  } catch {
    return Response.json(
      { error: "Failed to create project" },
      { status: 500 }
    );
  }
}
