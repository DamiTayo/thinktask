"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { fieldErrors, loginSchema, pick, signupSchema } from "@/lib/validation";
import type { ActionResult } from "@/lib/types";

const fail = (message: string, errors?: Record<string, string>): ActionResult => ({
  status: "error",
  message,
  fieldErrors: errors,
  nonce: Date.now(),
});

function friendlyAuthError(code: string | undefined, status: number | undefined): string {
  switch (code) {
    case "invalid_credentials":
      return "Incorrect email or password.";
    case "user_already_exists":
    case "email_exists":
      return "An account with this email already exists. Log in instead.";
    case "weak_password":
      return "That password is too weak. Use at least 8 characters with letters and numbers.";
    case "email_address_invalid":
      return "Enter a valid email address.";
    case "over_request_rate_limit":
    case "over_email_send_rate_limit":
      return "Too many attempts. Please wait a minute and try again.";
    case "email_not_confirmed":
      return "Please confirm your email address before logging in.";
    case "signup_disabled":
      return "New sign-ups are currently disabled.";
  }
  if (status === 0 || status === undefined || status >= 500) {
    return "We couldn't reach the server. Check your connection and try again.";
  }
  return "Something went wrong. Please try again.";
}

export async function signIn(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  const parsed = loginSchema.safeParse(pick(formData, ["email", "password"]));
  if (!parsed.success) return fail("Please fix the highlighted fields.", fieldErrors(parsed.error));

  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.signInWithPassword(parsed.data);
    if (error) return fail(friendlyAuthError(error.code, error.status));
  } catch {
    return fail("We couldn't reach the server. Check your connection and try again.");
  }
  redirect("/dashboard");
}

export async function signUp(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  const parsed = signupSchema.safeParse(pick(formData, ["email", "password", "confirmPassword"]));
  if (!parsed.success) return fail("Please fix the highlighted fields.", fieldErrors(parsed.error));

  let hasSession = false;
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.signUp({
      email: parsed.data.email,
      password: parsed.data.password,
    });
    if (error) {
      return fail(friendlyAuthError(error.code, error.status));
    }
    // With email confirmation enabled, Supabase hides duplicates by returning a user with no identities.
    if (data.user && data.user.identities?.length === 0) {
      return fail("An account with this email already exists. Log in instead.");
    }
    hasSession = Boolean(data.session);
  } catch {
    return fail("We couldn't reach the server. Check your connection and try again.");
  }

  if (!hasSession) {
    return { status: "success", message: "Account created. Check your email to confirm it, then log in.", nonce: Date.now() };
  }
  redirect("/dashboard");
}

export async function signOut(): Promise<void> {
  const supabase = await createClient();
  // scope "local" ends this browser's session; the cookie is removed.
  await supabase.auth.signOut({ scope: "local" });
  redirect("/login");
}
