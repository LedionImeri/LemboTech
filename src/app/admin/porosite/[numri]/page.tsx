import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminTitle, Panel, rowLink } from "@/components/admin/admin-ui";
import { StatusActions } from "@/components/admin/status-actions";
import { OrderDetails } from "@/components/orders/order-details";
import { OrderStatusBadge } from "@/components/orders/order-status";
import { formatDateTime } from "@/lib/format";
import { requireAdmin } from "@/server/auth/session";
import { getOrderForAdmin } from "@/server/orders/queries";

export const metadata: Metadata = { title: "Porosia" };

export default async function AdminOrderPage({ params }: PageProps<"/admin/porosite/[numri]">) {
  const { numri } = await params;
  await requireAdmin(`/admin/porosite/${numri}`);
  const order = await getOrderForAdmin(numri);
  if (!order) notFound();

  return (
    <>
      <AdminTitle title={order.orderNumber}>
        <OrderStatusBadge status={order.status} />
      </AdminTitle>
      <p className="-mt-5 mb-8 text-sm text-muted">
        Porositur më {formatDateTime(order.createdAt)} nga{" "}
        <Link href={`/admin/perdoruesit/${order.userId}`} className={`text-ink ${rowLink}`}>
          {order.firstName} {order.lastName}
        </Link>
      </p>
      <Panel title="Ndrysho statusin" className="mb-6">
        <StatusActions orderNumber={order.orderNumber} status={order.status} />
      </Panel>
      <div className="[&_section]:bg-paper">
        <OrderDetails order={order} />
      </div>
    </>
  );
}
