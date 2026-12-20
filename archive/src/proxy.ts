import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { isAdmin } from "@/lib/admin-auth";

const LOGIN = "/admin/login";
const AUTH_TIMEOUT_MS = 5_000;

/** Guards the admin area. The data behind it has its own guard, the rules in supabase-admin-policies.sql. */
export async function proxy(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return new NextResponse("The admin area needs the database, and it is not connected.", { status: 503 });

  let response = NextResponse.next({ request });
  const supabase = createServerClient(url, key, {
    global: { fetch: (input, init) => fetch(input, { ...init, signal: AbortSignal.timeout(AUTH_TIMEOUT_MS) }) },
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  const { data } = await supabase.auth.getUser();
  const isLoginPage = request.nextUrl.pathname === LOGIN;
  const goTo = (pathname: string) => {
    const target = request.nextUrl.clone();
    target.pathname = pathname;
    return NextResponse.redirect(target);
  };

  if (isAdmin(data.user)) return isLoginPage ? goTo("/admin") : response;
  return isLoginPage ? response : goTo(LOGIN);
}

export const config = {
  matcher: ["/admin/:path*"],
};
