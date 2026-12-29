"use client";

import { ActionButton } from "@/components/forms/action-button";
import { FormShell } from "@/components/forms/form-shell";
import { useActionForm } from "@/components/forms/use-action-form";
import { TextField } from "@/components/ui/field";
import { categorySchema } from "@/lib/validation/admin";
import { deleteCategoryAction, saveCategoryAction } from "@/server/admin/actions";

type CategoryFormProps = {
  /** Left out for a new category. */
  id?: string;
  name?: string;
  sortOrder: number;
};

export function CategoryForm({ id, name = "", sortOrder }: CategoryFormProps) {
  const { field, formError, success, isPending, onSubmit } = useActionForm(
    categorySchema,
    { name, sortOrder: String(sortOrder) },
    (input) => saveCategoryAction(id ?? null, input),
    // Makes room for the next new category.
    (form, input) => {
      if (!id) form.reset({ name: "", sortOrder: String(Number(input.sortOrder) + 1) });
    },
  );

  return (
    <FormShell
      onSubmit={onSubmit}
      error={formError}
      success={success}
      isPending={isPending}
      submitLabel={id ? "Ruaj" : "Shto kategorinë"}
      pendingLabel="Duke ruajtur…"
    >
      <TextField label="Emri" {...field("name")} />
      <TextField
        label="Renditja"
        inputMode="numeric"
        hint="Numri më i vogël shfaqet i pari."
        {...field("sortOrder")}
      />
    </FormShell>
  );
}

export function DeleteCategory({ id, name }: { id: string; name: string }) {
  return (
    <ActionButton
      label="Fshi"
      question={`Ta fshij "${name}"?`}
      confirmLabel="Po, fshije"
      action={() => deleteCategoryAction(id)}
    />
  );
}
