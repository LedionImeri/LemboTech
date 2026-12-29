"use client";

import { ActionButton } from "@/components/forms/action-button";
import { FormShell } from "@/components/forms/form-shell";
import { useActionForm } from "@/components/forms/use-action-form";
import { CheckboxField, SelectField, TextField } from "@/components/ui/field";
import { cities } from "@/config/cities";
import { addressSchema, passwordSchema, profileSchema } from "@/lib/validation/account";
import type { AddressInput, ProfileInput } from "@/lib/validation/account";
import {
  changePasswordAction,
  deleteAddressAction,
  markNotificationsReadAction,
  saveAddressAction,
  updateProfileAction,
} from "@/server/account/actions";

export function ProfileForm({ defaults }: { defaults: ProfileInput }) {
  const { field, formError, success, isPending, onSubmit } = useActionForm(
    profileSchema,
    defaults,
    updateProfileAction,
  );
  return (
    <FormShell
      onSubmit={onSubmit}
      error={formError}
      success={success}
      isPending={isPending}
      submitLabel="Ruaj ndryshimet"
      pendingLabel="Duke ruajtur…"
    >
      <TextField label="Emri" autoComplete="given-name" {...field("firstName")} />
      <TextField label="Mbiemri" autoComplete="family-name" {...field("lastName")} />
      <TextField
        label="Numri i telefonit (opsional)"
        type="tel"
        autoComplete="tel"
        {...field("phone")}
      />
    </FormShell>
  );
}

export function PasswordForm() {
  const { field, formError, isPending, onSubmit } = useActionForm(
    passwordSchema,
    { currentPassword: "", password: "", confirmPassword: "" },
    changePasswordAction,
  );
  return (
    <FormShell
      onSubmit={onSubmit}
      error={formError}
      isPending={isPending}
      submitLabel="Ndrysho fjalëkalimin"
      pendingLabel="Duke ndryshuar…"
    >
      <TextField
        label="Fjalëkalimi i tanishëm"
        type="password"
        autoComplete="current-password"
        {...field("currentPassword")}
      />
      <TextField
        label="Fjalëkalimi i ri"
        type="password"
        autoComplete="new-password"
        hint="Së paku 8 karaktere."
        {...field("password")}
      />
      <TextField
        label="Përsërite fjalëkalimin e ri"
        type="password"
        autoComplete="new-password"
        {...field("confirmPassword")}
      />
    </FormShell>
  );
}

/** Without an id it adds a new address. */
export function AddressForm({ id, defaults }: { id?: string; defaults: AddressInput }) {
  const { form, field, formError, success, isPending, onSubmit } = useActionForm(
    addressSchema,
    defaults,
    (input) => saveAddressAction(id ?? null, input),
    (current) => {
      if (!id) current.reset(defaults);
    },
  );
  return (
    <FormShell
      onSubmit={onSubmit}
      error={formError}
      success={success}
      isPending={isPending}
      submitLabel={id ? "Ruaj ndryshimet" : "Shto adresën"}
      pendingLabel="Duke ruajtur…"
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField label="Emri" autoComplete="given-name" {...field("firstName")} />
        <TextField label="Mbiemri" autoComplete="family-name" {...field("lastName")} />
        <TextField label="Numri i telefonit" type="tel" autoComplete="tel" {...field("phone")} />
        <SelectField label="Qyteti" autoComplete="address-level2" {...field("city")}>
          <option value="">Zgjidh qytetin</option>
          {cities.map((city) => (
            <option key={city}>{city}</option>
          ))}
        </SelectField>
        <TextField label="Adresa" autoComplete="street-address" {...field("street")} />
        <TextField
          label="Kodi postar (opsional)"
          inputMode="numeric"
          autoComplete="postal-code"
          {...field("postalCode")}
        />
        {!(id && defaults.isDefault) && (
          <CheckboxField
            label="Përdore si adresë kryesore"
            hint="Plotësohet vetë kur bën një porosi."
            className="sm:col-span-2"
            {...form.register("isDefault")}
          />
        )}
      </div>
    </FormShell>
  );
}

export function DeleteAddress({ id }: { id: string }) {
  return (
    <ActionButton
      label="Fshi"
      question="Ta fshij këtë adresë?"
      confirmLabel="Po, fshije"
      action={() => deleteAddressAction(id)}
    />
  );
}

export function MarkNotificationsRead() {
  return <ActionButton label="Shëno si të lexuara" action={markNotificationsReadAction} />;
}
