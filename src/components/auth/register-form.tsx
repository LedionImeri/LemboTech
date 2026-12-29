"use client";

import { TextField } from "@/components/ui/field";
import { registerSchema } from "@/lib/validation/auth";
import { registerAction } from "@/server/auth/actions";
import { FormShell } from "./form-shell";
import { useAuthForm } from "./use-auth-form";

export function RegisterForm({ returnTo }: { returnTo: string }) {
  const { field, formError, isPending, onSubmit } = useAuthForm(
    registerSchema,
    { firstName: "", lastName: "", email: "", password: "", confirmPassword: "" },
    (input) => registerAction(input, returnTo),
  );

  return (
    <FormShell
      onSubmit={onSubmit}
      error={formError}
      isPending={isPending}
      submitLabel="Krijo llogarinë"
      pendingLabel="Duke krijuar llogarinë…"
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField label="Emri" autoComplete="given-name" {...field("firstName")} />
        <TextField label="Mbiemri" autoComplete="family-name" {...field("lastName")} />
      </div>
      <TextField label="Email" type="email" autoComplete="email" {...field("email")} />
      <TextField
        label="Fjalëkalimi"
        type="password"
        autoComplete="new-password"
        hint="Së paku 8 karaktere. Mos përdor një fjalëkalim që e ke diku tjetër."
        {...field("password")}
      />
      <TextField
        label="Përsërit fjalëkalimin"
        type="password"
        autoComplete="new-password"
        {...field("confirmPassword")}
      />
    </FormShell>
  );
}
