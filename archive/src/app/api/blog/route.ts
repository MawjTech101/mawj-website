import { NextRequest } from "next/server";
import {
  handleGetPosts,
  handleCreatePost,
} from "@/controllers/blog.controller";

export async function GET(request: NextRequest) {
  return handleGetPosts(request);
}

export async function POST(request: NextRequest) {
  return handleCreatePost(request);
}
