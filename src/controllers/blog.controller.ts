import { NextRequest } from "next/server";
import * as blogService from "@/services/blog.service";

export async function handleGetPosts(request: NextRequest) {
  try {
    const category =
      request.nextUrl.searchParams.get("category") ?? undefined;
    const limit = request.nextUrl.searchParams.get("limit");
    const posts = await blogService.getPosts(
      category,
      limit ? parseInt(limit) : undefined
    );
    return Response.json(posts);
  } catch {
    return Response.json({ error: "Failed to fetch posts" }, { status: 500 });
  }
}

export async function handleCreatePost(request: NextRequest) {
  try {
    const body = await request.json();
    const post = await blogService.createPost(body);
    return Response.json(post, { status: 201 });
  } catch {
    return Response.json(
      { error: "Failed to create post" },
      { status: 500 }
    );
  }
}
