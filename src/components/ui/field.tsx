"use client";

import { Eye, EyeOff } from "lucide-react";
import { useId, useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";

type FieldProps = { label: string; error?: string; hint?: string; className?: string };

// 16px text keeps iPhones from zooming in on focus.
const controlStyle =
  "w-full rounded-control border border-line bg-paper px-4 text-base transition-colors hover:border-muted focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink";
const errorStyle = "border-danger hover:border-danger";

/** Connects a label and a message to the control inside. */
function Field({
  label,
  error,
  hint,
  className,
  children,
}: FieldProps & {
  children: (control: {
    id: string;
    "aria-invalid"?: true;
    "aria-describedby"?: string;
  }) => ReactNode;
}) {
  const id = useId();
  const message = error ?? hint;

  return (
    <div className={className}>
      <label htmlFor={id} className="block text-sm font-medium">
        {label}
      </label>
      <div className="relative mt-2">
        {children({
          id,
          "aria-invalid": error ? true : undefined,
          "aria-describedby": message ? `${id}-message` : undefined,
        })}
      </div>
      {message && (
        <p id={`${id}-message`} className={cn("mt-2 text-sm", error ? "text-danger" : "text-muted")}>
          {message}
        </p>
      )}
    </div>
  );
}

/** A labelled input. Password fields get a button that shows what was typed. */
export function TextField({
  label,
  error,
  hint,
  type,
  className,
  ...props
}: FieldProps & Omit<ComponentProps<"input">, "id">) {
  const [visible, setVisible] = useState(false);
  const isPassword = type === "password";

  return (
    <Field label={label} error={error} hint={hint} className={className}>
      {(control) => (
        <>
          <input
            type={isPassword && visible ? "text" : type}
            className={cn(controlStyle, "h-12", isPassword && "pr-12", error && errorStyle)}
            {...control}
            {...props}
          />
          {isPassword && (
            <button
              type="button"
              onClick={() => setVisible(!visible)}
              aria-label={visible ? "Fshih fjalëkalimin" : "Shfaq fjalëkalimin"}
              className="absolute inset-y-0 right-0 flex w-12 items-center justify-center rounded-control text-muted hover:text-ink"
            >
              {visible ? <EyeOff aria-hidden className="size-5" /> : <Eye aria-hidden className="size-5" />}
            </button>
          )}
        </>
      )}
    </Field>
  );
}

export function TextAreaField({
  label,
  error,
  hint,
  className,
  ...props
}: FieldProps & Omit<ComponentProps<"textarea">, "id">) {
  return (
    <Field label={label} error={error} hint={hint} className={className}>
      {(control) => (
        <textarea
          rows={4}
          className={cn(controlStyle, "block py-3", error && errorStyle)}
          {...control}
          {...props}
        />
      )}
    </Field>
  );
}

export function SelectField({
  label,
  error,
  hint,
  className,
  children,
  ...props
}: FieldProps & Omit<ComponentProps<"select">, "id">) {
  return (
    <Field label={label} error={error} hint={hint} className={className}>
      {(control) => (
        <select className={cn(controlStyle, "h-12", error && errorStyle)} {...control} {...props}>
          {children}
        </select>
      )}
    </Field>
  );
}

export function CheckboxField({
  label,
  hint,
  className,
  ...props
}: Omit<FieldProps, "error"> & Omit<ComponentProps<"input">, "id" | "type">) {
  const id = useId();
  return (
    <div className={cn("flex gap-3", className)}>
      <input
        id={id}
        type="checkbox"
        aria-describedby={hint ? `${id}-hint` : undefined}
        className="mt-0.5 size-5 shrink-0 accent-ink"
        {...props}
      />
      <div className="text-sm">
        <label htmlFor={id} className="font-medium">
          {label}
        </label>
        {hint && (
          <p id={`${id}-hint`} className="mt-0.5 text-muted">
            {hint}
          </p>
        )}
      </div>
    </div>
  );
}
