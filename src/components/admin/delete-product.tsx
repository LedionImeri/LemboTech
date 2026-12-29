"use client";

import { ActionButton } from "@/components/forms/action-button";
import { deleteProductAction } from "@/server/admin/actions";

export function DeleteProduct({ id }: { id: string }) {
  return (
    <ActionButton
      label="Fshi produktin"
      question="Ta fshij përgjithmonë, bashkë me vlerësimet?"
      confirmLabel="Po, fshije"
      action={() => deleteProductAction(id)}
    />
  );
}
