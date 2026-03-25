import { NextRequest } from "next/server";
import {
  handleGetProjects,
  handleCreateProject,
} from "@/controllers/portfolio.controller";

export async function GET(request: NextRequest) {
  return handleGetProjects(request);
}

export async function POST(request: NextRequest) {
  return handleCreateProject(request);
}
