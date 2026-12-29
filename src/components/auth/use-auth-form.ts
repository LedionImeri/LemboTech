"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTransition } from "react";
import { useForm, type DefaultValues, type FieldValues, type Path } from "react-hook-form";
import type { z } from "zod";
import type { FormFailure } from "@/server/auth/actions";

/**
 * Connects a form to a server action: checks the input in the browser first, then
 * shows whatever the server refuses. On success the action redirects.
 */
export function useAuthForm<Input extends FieldValues>(
  schema: z.ZodType<Input, Input>,
  defaultValues: DefaultValues<Input>,
  action: (input: Input) => Promise<FormFailure<Input>>,
) {
  const [isPending, startTransition] = useTransition();
  const form = useForm<Input>({ resolver: zodResolver(schema), defaultValues });
  const { errors } = form.formState;

  const onSubmit = form.handleSubmit((input) =>
    startTransition(async () => {
      const failure = await action(input);
      // A successful action navigates away and returns nothing.
      if (!failure) return;

      if (failure.message) form.setError("root", { message: failure.message });
      for (const [field, messages] of Object.entries(failure.fieldErrors ?? {})) {
        const message = (messages as string[] | undefined)?.[0];
        if (message) form.setError(field as Path<Input>, { message }, { shouldFocus: true });
      }
    }),
  );

  return {
    onSubmit,
    isPending,
    formError: errors.root?.message,
    field: (name: Path<Input>) => ({
      ...form.register(name),
      error: errors[name]?.message as string | undefined,
    }),
  };
}
