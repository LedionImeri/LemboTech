import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { OrderDetails } from "@/components/orders/order-details";
import { OrderStatusBadge } from "@/components/orders/order-status";
import { Container } from "@/components/ui/container";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDateTime } from "@/lib/format";
import { orderPath } from "@/lib/orders";
import { requireUser } from "@/server/auth/session";
import { getOrder } from "@/server/orders/queries";

export const metadata: Metadata = { title: "Detajet e porosisë", robots: { index: false } };

type OrderPageProps = PageProps<"/llogaria/porosite/[numri]">;

export default function OrderPage({ params }: OrderPageProps) {
  return (
    <Container className="py-10 lg:py-14">
      <Link
        href="/llogaria/porosite"
        className="text-sm text-muted underline-offset-4 hover:underline"
      >
        Porositë e mia
      </Link>
      <Suspense fallback={<Skeleton className="mt-6 h-[36rem]" />}>
        <OrderContent params={params} />
      </Suspense>
    </Container>
  );
}

async function OrderContent({ params }: Pick<OrderPageProps, "params">) {
  const { numri } = await params;
  const user = await requireUser(orderPath(numri));
  const order = await getOrder(user.id, numri);
  if (!order) notFound();

  return (
    <>
      <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
        <h1 className="text-title font-semibold">{order.orderNumber}</h1>
        <OrderStatusBadge status={order.status} />
      </div>
      <p className="mt-2 mb-8 text-sm text-muted">Porositur më {formatDateTime(order.createdAt)}</p>
      <OrderDetails order={order} />
    </>
  );
}
