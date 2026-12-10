"use client";

import { LogOut } from "lucide-react";
import { useFormStatus } from "react-dom";
import { signOut } from "@/app/auth-actions";
import { Button } from "@/components/ui/button";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" variant="secondary" size="sm" pending={pending} icon={<LogOut size={16} aria-hidden="true" />}>
      Sign out
    </Button>
  );
}

/** Logout is a POST (Server Action), never a GET link, so it cannot be triggered cross-site. */
export function SignOutButton() {
  return (
    <form action={signOut}>
      <SubmitButton />
    </form>
  );
}
