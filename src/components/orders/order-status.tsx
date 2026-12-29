import type { OrderStatus } from "@/generated/prisma/enums";
import { cn } from "@/lib/cn";
import { orderStatusLabels } from "@/lib/orders";

const styles: Record<OrderStatus, string> = {
  PENDING: "border-line text-ink",
  CONFIRMED: "border-ink text-ink",
  PROCESSING: "border-ink text-ink",
  SHIPPED: "border-ink bg-ink text-paper",
  DELIVERED: "border-success/30 bg-success/5 text-success",
  CANCELLED: "border-danger/30 bg-danger/5 text-danger",
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span
      className={cn(
        "inline-flex h-7 items-center rounded-full border px-3 text-xs font-medium whitespace-nowrap",
        styles[status],
      )}
    >
      {orderStatusLabels[status]}
    </span>
  );
}
