import { useCallback, useEffect, useState } from "react";
import { useAccess } from "@/components/admin/access";
import type { AdminPost } from "@/lib/dashboard/posts";
import { loadPosts } from "@/lib/dashboard/posts-api";

/** All posts, also the drafts. What was changed last stands at the top. */
export function usePosts() {
  const { leave } = useAccess();
  const [posts, setPosts] = useState<AdminPost[]>();
  const [hasFailed, setHasFailed] = useState(false);

  const load = useCallback(() => {
    void loadPosts().then((loaded) => {
      if (loaded.ok) setPosts(loaded.value);
      else if (loaded.trouble !== "failed") leave(loaded.trouble);
      setHasFailed(!loaded.ok);
    });
  }, [leave]);

  useEffect(load, [load]);

  return { posts, hasFailed, load };
}
