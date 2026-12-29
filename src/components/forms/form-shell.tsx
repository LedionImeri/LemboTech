import type { ComponentProps } from "react";
import { Button } from "@/components/ui/button";

type FormShellProps = ComponentProps<"form"> & {
  error?: string;
  success?: string;
  isPending: boolean;
  submitLabel: string;
  pendingLabel: string;
};

export function FormShell({
  error,
  success,
  isPending,
  submitLabel,
  pendingLabel,
  children,
  ...props
}: FormShellProps) {
  return (
    // POST, so that submitting before the page is ready never puts a password in the URL.
    <form method="post" noValidate className="mt-8 grid gap-5" {...props}>
      {error && (
        <p role="alert" className="rounded-control border border-danger/30 bg-danger/5 px-4 py-3 text-sm text-danger">
          {error}
        </p>
      )}
      {children}
      <Button type="submit" size="lg" disabled={isPending} className="mt-2 w-full">
        {isPending ? pendingLabel : submitLabel}
      </Button>
      {success && !isPending && (
        <p role="status" className="text-center text-sm text-success">
          {success}
        </p>
      )}
    </form>
  );
}
