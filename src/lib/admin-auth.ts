import { createSupabaseServerClient } from "./supabase-server";

/**
 * Who may change the website: a signed-in account with the role "admin" in its app_metadata.
 *
 * Being signed in is not enough. Anybody can sign up with the public key of a Supabase project as long as sign-ups are
 * open, and nobody can give themselves app_metadata. supabase-admin-policies.sql uses the same rule and says how to
 * give the role.
 */
export function isAdmin(user: { app_metadata?: Record<string, unknown> } | null | undefined): boolean {
  return user?.app_metadata?.role === "admin";
}

/** For route handlers: the answer to send back, or null if an admin is asking. */
export async function refuseUnlessAdmin(): Promise<Response | null> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return Response.json({ error: "The database is not connected" }, { status: 503 });
  }
  try {
    const supabase = await createSupabaseServerClient();
    // getUser asks Supabase. getSession would only read the cookie, which the visitor can write.
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) return Response.json({ error: "Please sign in" }, { status: 401 });
    if (!isAdmin(data.user)) return Response.json({ error: "Only an admin may do this" }, { status: 403 });
    return null;
  } catch (error) {
    console.error("[admin] could not check the account:", error);
    return Response.json({ error: "The account could not be checked" }, { status: 503 });
  }
}
