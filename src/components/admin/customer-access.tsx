"use client";

import { ActionButton } from "@/components/forms/action-button";
import { setCustomerActiveAction } from "@/server/admin/actions";

export function CustomerAccess({ id, isActive }: { id: string; isActive: boolean }) {
  return (
    <>
      <p className="mb-4 text-sm text-muted">
        {isActive
          ? "Llogaria është aktive. Nëse e çaktivizon, klienti del menjëherë dhe nuk mund të hyjë. Porositë ruhen."
          : "Llogaria është çaktivizuar. Klienti nuk mund të hyjë."}
      </p>
      <ActionButton
        label={isActive ? "Çaktivizo llogarinë" : "Aktivizo llogarinë"}
        question={isActive ? "Ta çaktivizoj?" : undefined}
        confirmLabel="Po, çaktivizo"
        action={() => setCustomerActiveAction(id, !isActive)}
      />
    </>
  );
}
