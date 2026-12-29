"use client";

import { useState } from "react";
import { useAction } from "@/components/forms/use-action";
import { Button } from "@/components/ui/button";
import type { OrderStatus } from "@/generated/prisma/enums";
import { cn } from "@/lib/cn";
import { nextStatuses } from "@/lib/orders";
import { changeOrderStatusAction } from "@/server/admin/actions";

const actionLabels: Record<OrderStatus, string> = {
  PENDING: "",
  CONFIRMED: "Konfirmo porosinë",
  PROCESSING: "Fillo përgatitjen",
  SHIPPED: "Shëno si të dërguar",
  DELIVERED: "Shëno si të dorëzuar",
  CANCELLED: "Anulo porosinë",
};

type StatusActionsProps = { orderNumber: string; status: OrderStatus };

export function StatusActions({ orderNumber, status }: StatusActionsProps) {
  const { run, isPending, result } = useAction();
  const [isAsking, setIsAsking] = useState(false);
  const next = nextStatuses[status];

  function change(to: OrderStatus) {
    setIsAsking(false);
    run(() => changeOrderStatusAction(orderNumber, status, to));
  }

  return (
    <>
      {next.length === 0 && (
        <p className="text-sm text-muted">Kjo porosi ka përfunduar. Statusi nuk ndryshon më.</p>
      )}
      <div className="flex flex-wrap items-center gap-3">
        {isAsking ? (
          <>
            <p className="text-sm">Ta anuloj? Produktet kthehen në stok dhe kjo nuk zhbëhet.</p>
            <Button autoFocus onClick={() => change("CANCELLED")}>
              Po, anulo
            </Button>
            <Button variant="secondary" onClick={() => setIsAsking(false)}>
              Jo
            </Button>
          </>
        ) : (
          next.map((to) => (
            <Button
              key={to}
              variant={to === "CANCELLED" ? "secondary" : "primary"}
              aria-disabled={isPending}
              onClick={() => (to === "CANCELLED" ? setIsAsking(true) : change(to))}
            >
              {actionLabels[to]}
            </Button>
          ))
        )}
      </div>
      <p role="status" className={cn("text-sm", result?.ok ? "text-success" : "text-danger")}>
        {result && <span className="mt-3 block">{result.message}</span>}
      </p>
    </>
  );
}
