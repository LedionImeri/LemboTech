import Link from "next/link";
import { OrderStatusBadge } from "@/components/orders/order-status";
import { formatDateTime, formatPrice } from "@/lib/format";
import type { AdminOrderRow } from "@/server/admin/orders";
import { AdminTable, rowLink } from "./admin-ui";

export function OrdersTable({ orders }: { orders: AdminOrderRow[] }) {
  return (
    <AdminTable headings={["Porosia", "Klienti", "Data", "Statusi", "Totali"]}>
      {orders.map(({ orderNumber, firstName, lastName, email, createdAt, status, total }) => (
        <tr key={orderNumber}>
          <td className="whitespace-nowrap">
            <Link href={`/admin/porosite/${orderNumber}`} className={rowLink}>
              {orderNumber}
            </Link>
          </td>
          <td>
            <p>
              {firstName} {lastName}
            </p>
            <p className="text-muted">{email}</p>
          </td>
          <td className="whitespace-nowrap text-muted">{formatDateTime(createdAt)}</td>
          <td>
            <OrderStatusBadge status={status} />
          </td>
          <td className="font-medium whitespace-nowrap tabular-nums">{formatPrice(total)}</td>
        </tr>
      ))}
    </AdminTable>
  );
}
