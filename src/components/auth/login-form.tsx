"use client";

import { FormShell } from "@/components/forms/form-shell";
import { useActionForm } from "@/components/forms/use-action-form";
import { TextField } from "@/components/ui/field";
import { loginSchema } from "@/lib/validation/auth";
import { loginAction } from "@/server/auth/actions";

export function LoginForm({ returnTo }: { returnTo: string }) {
  const { field, formError, isPending, onSubmit } = useActionForm(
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
