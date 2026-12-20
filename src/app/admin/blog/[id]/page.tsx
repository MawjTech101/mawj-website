import type { Metadata } from "next";
import { PostPage } from "@/components/admin/blog/PostPage";

export const metadata: Metadata = { title: "A post" };

/** The browser loads the post. Here is only its frame, the same for every id. */
export default async function EditPostPage({ params }: PageProps<"/admin/blog/[id]">) {
  const { id } = await params;
  return <PostPage key={id} id={id === "new" ? undefined : id} />;
}
