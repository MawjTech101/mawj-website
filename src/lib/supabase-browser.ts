import { createBrowserClient } from "@supabase/ssr";

/**
 * Without a database the site still has to build. The admin pages then talk to an address that cannot exist, and
 * src/proxy.ts does not let anybody see them anyway.
 */
export function createSupabaseBrowserClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || "https://database.invalid",
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "not-connected"
  );
}
