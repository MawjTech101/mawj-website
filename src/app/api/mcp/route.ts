import { revalidatePath } from "next/cache";
import { createServer } from "@/lib/dashboard/server";
import { createHandler } from "@/lib/mcp/handler";
import { PLANTAI_KEY, PLANTAI_URL } from "@/lib/plantai";

/** Sentry is asked for ten errors with a break between them. */
export const maxDuration = 60;

const handle = createHandler({
  serverFor: (key) => createServer({ url: PLANTAI_URL, key: PLANTAI_KEY, token: async () => key }),
  // The blog stands in the menu of every page, so all of them are built again.
  onChange: () => revalidatePath("/", "layout"),
});

export { handle as GET, handle as POST, handle as DELETE };
