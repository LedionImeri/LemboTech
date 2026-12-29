"use client";

import { TextField } from "@/components/ui/field";
import { loginSchema } from "@/lib/validation/auth";
import { loginAction } from "@/server/auth/actions";
import { FormShell } from "./form-shell";
import { useAuthForm } from "./use-auth-form";

export function LoginForm({ returnTo }: { returnTo: string }) {
  const { field, formError, isPending, onSubmit } = useAuthForm(
    loginSchema,
    { email: "", password: "" },
    (input) => loginAction(input, returnTo),
  );

  return (
    <FormShell
      onSubmit={onSubmit}
      error={formError}
      isPending={isPending}
      submitLabel="Hyr"
      pendingLabel="Duke hyrë…"
    >
      <TextField label="Email" type="email" autoComplete="email" {...field("email")} />
      <TextField
        label="Fjalëkalimi"
        type="password"
        autoComplete="current-password"
        {...field("password")}
      />
    </FormShell>
  );
}
