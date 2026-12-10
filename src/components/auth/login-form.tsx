"use client";

import { useActionState, useState, type FormEvent } from "react";
import { LogIn } from "lucide-react";
import { signIn } from "@/app/auth-actions";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { fieldErrors, loginSchema } from "@/lib/validation";
import { idleResult } from "@/lib/types";

export function LoginForm() {
  const [state, action, pending] = useActionState(signIn, idleResult);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [clientErrors, setClientErrors] = useState<Record<string, string> | null>(null);

  // Validate in the browser first for instant feedback; the server validates again.
  function onSubmit(event: FormEvent<HTMLFormElement>) {
    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      event.preventDefault();
      setClientErrors(fieldErrors(parsed.error));
      return;
    }
    setClientErrors(null);
  }

  const errors = clientErrors ?? (state.status === "error" ? state.fieldErrors : undefined) ?? {};
  const formError = !clientErrors && state.status === "error" && !state.fieldErrors ? state.message : null;

  return (
    <form action={action} onSubmit={onSubmit} noValidate className="space-y-5">
      {formError && <Alert tone="error">{formError}</Alert>}
      <Field label="Email address" name="email" type="email" autoComplete="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} error={errors.email} />
      <Field label="Password" name="password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} error={errors.password} />
      <Button type="submit" pending={pending} className="w-full" icon={<LogIn size={16} aria-hidden="true" />}>
        {pending ? "Logging in…" : "Log in"}
      </Button>
    </form>
  );
}
