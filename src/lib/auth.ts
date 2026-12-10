import "server-only";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type CurrentUser = { id: string; email: string };

/**
 * Data Access Layer entry point. Verifies the session JWT signature with getClaims()
 * (never trusts an unverified cookie) and returns a minimal user object.
 * Redirects to /login when there is no valid session (e.g. expired or logged out).
 */
export async function requireUser(): Promise<{ user: CurrentUser; supabase: Awaited<ReturnType<typeof createClient>> }> {
  // Session checks compare the token's expiry with the current time, so they must run per
  // request, never in a prerendered shell. io() marks that request-time work for Next.js
  // (Cache Components) and resolves immediately during a real request or Server Action.
  await io();
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (error || !claims?.sub) {
    redirect("/login");
  }
  return {
    user: { id: claims.sub, email: typeof claims.email === "string" ? claims.email : "" },
    supabase,
  };
}
