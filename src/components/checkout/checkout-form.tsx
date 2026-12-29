"use client";

import { Banknote } from "lucide-react";
import { FormShell } from "@/components/forms/form-shell";
import { useActionForm } from "@/components/forms/use-action-form";
import { SelectField, TextAreaField, TextField } from "@/components/ui/field";
import { cities } from "@/config/cities";
import { checkoutSchema } from "@/lib/validation/checkout";
import type { CheckoutInput, CheckoutMeta } from "@/lib/validation/checkout";
import type { SavedAddress } from "@/server/account/addresses";
import { placeOrderAction } from "@/server/orders/actions";

type CheckoutFormProps = {
  defaults: CheckoutInput;
  /** Saved addresses, the one already filled in first. */
  addresses: SavedAddress[];
  meta: CheckoutMeta;
  submitLabel: string;
};

const addressFields = ["firstName", "lastName", "phone", "city", "street", "postalCode"] as const;

export function CheckoutForm({ defaults, addresses, meta, submitLabel }: CheckoutFormProps) {
  const { form, field, formError, isPending, onSubmit } = useActionForm(
    checkoutSchema,
    defaults,
    (input) => placeOrderAction(input, meta),
  );

  return (
    <FormShell
      onSubmit={onSubmit}
      error={formError}
      isPending={isPending}
      submitLabel={submitLabel}
      pendingLabel="Duke e regjistruar porosinë…"
    >
      <h2 className="text-lg font-semibold">Të dhënat e dërgesës</h2>
      <p className="-mt-3 text-sm text-muted">
        Ky është projekt demonstrues. Përdor të dhëna të trilluara, jo adresën tënde të vërtetë.
      </p>
      {addresses.length > 1 && (
        <SelectField
          label="Adresat e ruajtura"
          onChange={(event) => {
            const chosen = addresses.find(({ id }) => id === event.target.value);
            for (const name of addressFields) {
              if (chosen) form.setValue(name, chosen[name], { shouldValidate: true });
            }
          }}
        >
          {addresses.map(({ id, firstName, street, city }) => (
            <option key={id} value={id}>
              {firstName}, {street}, {city}
            </option>
          ))}
        </SelectField>
      )}
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField label="Emri" autoComplete="given-name" {...field("firstName")} />
        <TextField label="Mbiemri" autoComplete="family-name" {...field("lastName")} />
        <TextField label="Email" type="email" autoComplete="email" {...field("email")} />
        <TextField label="Numri i telefonit" type="tel" autoComplete="tel" {...field("phone")} />
        <SelectField label="Qyteti" autoComplete="address-level2" {...field("city")}>
          <option value="">Zgjidh qytetin</option>
          {cities.map((city) => (
            <option key={city}>{city}</option>
          ))}
        </SelectField>
        <TextField
          label="Kodi postar (opsional)"
          inputMode="numeric"
          autoComplete="postal-code"
          {...field("postalCode")}
        />
        <TextField
          label="Adresa"
          autoComplete="street-address"
          className="sm:col-span-2"
          {...field("street")}
        />
        <TextAreaField
          label="Shënime për porosinë (opsionale)"
          className="sm:col-span-2"
          {...field("notes")}
        />
      </div>
      <section aria-labelledby="menyra-e-pageses" className="mt-4">
        <h2 id="menyra-e-pageses" className="text-lg font-semibold">
          Mënyra e pagesës
        </h2>
        <div className="mt-4 flex gap-4 rounded-card border border-ink p-5">
          <Banknote aria-hidden className="size-6 shrink-0" strokeWidth={1.5} />
          <div className="text-sm">
            <p className="font-medium">Pagesë gjatë pranimit të porosisë (Demo)</p>
            <p className="mt-1 text-muted">
              Porosia është e simuluar. Asgjë nuk dërgohet dhe nuk paguhet.
            </p>
          </div>
        </div>
      </section>
    </FormShell>
  );
}
