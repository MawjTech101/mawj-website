import type { Metadata } from "next";
import { Posts } from "@/components/admin/blog/Posts";

export const metadata: Metadata = { title: "Blog" };

export default function BlogPage() {
  return <Posts />;
}
