"use client";

import { useActionState, useState, type FormEvent } from "react";
import { UserPlus } from "lucide-react";
import { signUp } from "@/app/auth-actions";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { fieldErrors, LIMITS, signupSchema } from "@/lib/validation";
import { idleResult } from "@/lib/types";

export function SignupForm() {
  const [state, action, pending] = useActionState(signUp, idleResult);
  const [values, setValues] = useState({ email: "", password: "", confirmPassword: "" });
  const [clientErrors, setClientErrors] = useState<Record<string, string> | null>(null);

  const set = (key: keyof typeof values) => (e: React.ChangeEvent<HTMLInputElement>) => setValues((v) => ({ ...v, [key]: e.target.value }));

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    const parsed = signupSchema.safeParse(values);
    if (!parsed.success) {
      event.preventDefault();
      setClientErrors(fieldErrors(parsed.error));
      return;
    }
    setClientErrors(null);
  }

  const errors = clientErrors ?? (state.status === "error" ? state.fieldErrors : undefined) ?? {};
  const formError = !clientErrors && state.status === "error" && !state.fieldErrors ? state.message : null;

  if (state.status === "success") {
    return <Alert tone="success">{state.message}</Alert>;
  }

  return (
    <form action={action} onSubmit={onSubmit} noValidate className="space-y-5">
      {formError && <Alert tone="error">{formError}</Alert>}
      <Field label="Email address" name="email" type="email" autoComplete="email" inputMode="email" value={values.email} onChange={set("email")} error={errors.email} />
      <Field
        label="Password"
        name="password"
        type="password"
        autoComplete="new-password"
        value={values.password}
        onChange={set("password")}
        error={errors.password}
        hint={`At least ${LIMITS.passwordMin} characters, including a letter and a number.`}
      />
      <Field label="Confirm password" name="confirmPassword" type="password" autoComplete="new-password" value={values.confirmPassword} onChange={set("confirmPassword")} error={errors.confirmPassword} />
      <Button type="submit" pending={pending} className="w-full" icon={<UserPlus size={16} aria-hidden="true" />}>
        {pending ? "Creating account…" : "Create account"}
      </Button>
    </form>
  );
}
