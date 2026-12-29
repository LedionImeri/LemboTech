"use client";

import { Plus, Trash2 } from "lucide-react";
import { useEffect } from "react";
import { useFieldArray, useWatch } from "react-hook-form";
import { FormShell } from "@/components/forms/form-shell";
import { useActionForm } from "@/components/forms/use-action-form";
import { Button } from "@/components/ui/button";
import { CheckboxField, SelectField, TextAreaField, TextField } from "@/components/ui/field";
import { productSchema } from "@/lib/validation/admin";
import type { ProductInput } from "@/lib/validation/admin";
import { createProductAction, updateProductAction } from "@/server/admin/actions";
import { ImageManager } from "./image-manager";

type ProductFormProps = {
  categories: { id: string; name: string }[];
  /** Left out for a new product. */
  product?: { id: string; stock: number; values: ProductInput };
};

const emptyProduct: ProductInput = {
  name: "",
  brand: "",
  categoryId: "",
  description: "",
  price: "",
  oldPrice: "",
  stock: "0",
  isFeatured: false,
  isActive: true,
  images: [],
  specifications: [],
};

export function ProductForm({ categories, product }: ProductFormProps) {
  const { form, field, formError, success, isPending, onSubmit } = useActionForm(
    productSchema,
    product?.values ?? emptyProduct,
    (input) =>
      product ? updateProductAction(product.id, product.stock, input) : createProductAction(input),
    // What was saved is no longer a change; see the stock below.
    (saved) => saved.reset(saved.getValues()),
  );
  const { control, register, setValue, formState } = form;
  const images = useWatch({ control, name: "images" });
  const specifications = useFieldArray({ control, name: "specifications" });
  const { isDirty: isStockChanged } = form.getFieldState("stock", formState);
  const currentStock = product?.stock;

  // Orders lower the stock while the form is open. An untouched field has to follow, or
  // the next save would put the old number back.
  useEffect(() => {
    if (currentStock !== undefined && !isStockChanged) {
      form.resetField("stock", { defaultValue: String(currentStock) });
    }
  }, [form, currentStock, isStockChanged]);

  const specificationErrors = formState.errors.specifications;

  return (
    <FormShell
      onSubmit={onSubmit}
      error={formError}
      success={success}
      isPending={isPending}
      submitLabel={product ? "Ruaj ndryshimet" : "Shto produktin"}
      pendingLabel="Duke ruajtur…"
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField label="Emri" className="sm:col-span-2" {...field("name")} />
        <TextField label="Marka" {...field("brand")} />
        <SelectField label="Kategoria" {...field("categoryId")}>
          <option value="">Zgjidh kategorinë</option>
          {categories.map(({ id, name }) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </SelectField>
        <TextField label="Çmimi demo (€)" inputMode="decimal" {...field("price")} />
        <TextField
          label="Çmimi i vjetër (€, opsional)"
          inputMode="decimal"
          hint="Shfaqet si zbritje."
          {...field("oldPrice")}
        />
        <TextField
          label="Stoku demo"
          inputMode="numeric"
          hint={product ? `Tani: ${product.stock}` : undefined}
          {...field("stock")}
        />
        <TextAreaField
          label="Përshkrimi"
          rows={5}
          className="sm:col-span-2"
          {...field("description")}
        />
        <CheckboxField
          label="Shfaqe në dyqan"
          hint="Përndryshe produkti është i fshehur."
          {...register("isActive")}
        />
        <CheckboxField
          label="Produkt i zgjedhur"
          hint="Shfaqet në faqen kryesore."
          {...register("isFeatured")}
        />
      </div>

      <fieldset className="mt-4">
        <legend className="mb-4 font-semibold">Fotot</legend>
        <ImageManager
          images={images}
          error={formState.errors.images?.message}
          onChange={(next) => setValue("images", next, { shouldDirty: true })}
        />
      </fieldset>

      <fieldset className="mt-4">
        <legend className="mb-4 font-semibold">Specifikat</legend>
        <ul className="space-y-4">
          {specifications.fields.map(({ id }, index) => (
            <li key={id} className="flex items-start gap-3">
              <div className="grid flex-1 gap-3 sm:grid-cols-[1fr_2fr]">
                <TextField
                  label="Emri"
                  error={specificationErrors?.[index]?.label?.message}
                  {...register(`specifications.${index}.label`)}
                />
                <TextField
                  label="Vlera"
                  error={specificationErrors?.[index]?.value?.message}
                  {...register(`specifications.${index}.value`)}
                />
              </div>
              <button
                type="button"
                aria-label={`Hiq specifikimin ${index + 1}`}
                onClick={() => specifications.remove(index)}
                className="mt-7 flex size-12 shrink-0 items-center justify-center rounded-full text-muted hover:text-ink"
              >
                <Trash2 aria-hidden className="size-4" />
              </button>
            </li>
          ))}
        </ul>
        {specificationErrors?.message && (
          <p className="mt-2 text-sm text-danger">{specificationErrors.message}</p>
        )}
        <Button
          variant="secondary"
          className="mt-4"
          onClick={() => specifications.append({ label: "", value: "" })}
        >
          <Plus aria-hidden className="size-4" />
          Shto specifikim
        </Button>
      </fieldset>
    </FormShell>
  );
}
