import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseEnv } from "@/lib/env";

const AUTH_PAGES = ["/login", "/signup"];

function isProtected(pathname: string) {
  return pathname === "/dashboard" || pathname.startsWith("/dashboard/");
}

/**
 * Runs before every page request:
 * 1. Refreshes the Supabase session cookie when the access token is close to expiry.
 * 2. Sends signed-out visitors away from protected pages to /login.
 * 3. Sends signed-in users away from /login and /signup to their dashboard.
 *
 * This is a convenience layer only. Every page and Server Action re-checks the user,
 * and the database enforces ownership with Row-Level Security.
 */
export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });
  const { url, publishableKey } = getSupabaseEnv();

  const supabase = createServerClient(url, publishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        // Prevents CDNs from caching a response that sets a user's auth cookie.
        Object.entries(headers ?? {}).forEach(([key, value]) => response.headers.set(key, value));
      },
    },
  });

  // IMPORTANT: no code between createServerClient and getClaims().
  // getClaims() verifies the JWT signature; never trust getSession() for authorisation.
  const { data } = await supabase.auth.getClaims();
  const isSignedIn = Boolean(data?.claims?.sub);
  const { pathname } = request.nextUrl;

  const redirectTo = (path: string) => {
    const target = request.nextUrl.clone();
    target.pathname = path;
    target.search = "";
    const redirect = NextResponse.redirect(target);
    // Keep any refreshed session cookies on the redirect response.
    response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
    return redirect;
  };

  if (pathname === "/") return redirectTo(isSignedIn ? "/dashboard" : "/login");
  if (!isSignedIn && isProtected(pathname)) return redirectTo("/login");
  if (isSignedIn && AUTH_PAGES.includes(pathname)) return redirectTo("/dashboard");

  return response;
}
