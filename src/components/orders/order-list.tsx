import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { formatDate, formatPrice } from "@/lib/format";
import { orderPath } from "@/lib/orders";
import type { OrderSummary } from "@/server/orders/queries";
import { OrderStatusBadge } from "./order-status";

export function OrderList({ orders }: { orders: OrderSummary[] }) {
  return (
    <ul className="divide-y divide-line border-y border-line">
      {orders.map(({ orderNumber, status, total, createdAt, itemCount }) => (
        <li key={orderNumber}>
          <Link href={orderPath(orderNumber)} className="group flex items-center gap-4 py-5">
            <div className="min-w-0 flex-1">
              <p className="font-medium tabular-nums underline-offset-4 group-hover:underline">
                {orderNumber}
              </p>
              <p className="mt-1 text-sm text-muted">
                {formatDate(createdAt)}, {itemCount} {itemCount === 1 ? "artikull" : "artikuj"}
              </p>
            </div>
            <div className="flex flex-col items-end gap-2 sm:flex-row-reverse sm:items-center sm:gap-6">
              <p className="font-medium tabular-nums">{formatPrice(total)}</p>
              <OrderStatusBadge status={status} />
            </div>
            <ChevronRight aria-hidden className="size-5 shrink-0 text-muted" />
          </Link>
        </li>
      ))}
    </ul>
  );
}
