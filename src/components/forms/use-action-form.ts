"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { unstable_rethrow } from "next/navigation";
import { useState, useTransition } from "react";
import { useForm, type DefaultValues, type FieldValues, type Path, type UseFormReturn } from "react-hook-form";
import type { z } from "zod";
import type { FormResult } from "@/lib/validation/text";

/**
 * Connects a form to a server action: checks the input in the browser first, then
 * shows whatever the server refuses. On success the action redirects or says so.
 */
export function useActionForm<Input extends FieldValues>(
  schema: z.ZodType<Input, Input>,
  defaultValues: DefaultValues<Input>,
  action: (input: Input) => Promise<FormResult<Input>>,
  onSuccess?: (form: UseFormReturn<Input>, input: Input) => void,
) {
  const [isPending, startTransition] = useTransition();
  const [success, setSuccess] = useState<string>();
  const form = useForm<Input>({ resolver: zodResolver(schema), defaultValues });
  const { errors } = form.formState;

  const onSubmit = form.handleSubmit((input) =>
    startTransition(async () => {
      setSuccess(undefined);
      const result = await action(input).catch((error: unknown) => {
        // A redirect also arrives as an error, and belongs to Next.js.
        unstable_rethrow(error);
        return { message: "Nuk pati përgjigje nga serveri. Provo përsëri." } as FormResult<Input>;
      });
      // A successful action navigates away and returns nothing.
      if (!result) return;

      if (result.success) {
        setSuccess(result.success);
        onSuccess?.(form, input);
      }
      if (result.message) form.setError("root", { message: result.message });
      for (const [field, messages] of Object.entries(result.fieldErrors ?? {})) {
        const message = (messages as string[] | undefined)?.[0];
        if (message) form.setError(field as Path<Input>, { message }, { shouldFocus: true });
      }
    }),
  );

  return {
    form,
    success,
    onSubmit,
    isPending,
    formError: errors.root?.message,
    field: (name: Path<Input>) => ({
      ...form.register(name),
      error: errors[name]?.message as string | undefined,
    }),
  };
}
