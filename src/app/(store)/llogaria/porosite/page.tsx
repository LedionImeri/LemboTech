import { Package } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";
import { OrderList } from "@/components/orders/order-list";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/empty-state";
import { Pagination } from "@/components/ui/pagination";
import { Skeleton } from "@/components/ui/skeleton";
import { catalogHref } from "@/lib/catalog";
import { requireUser } from "@/server/auth/session";
import { getOrders } from "@/server/orders/queries";

export const metadata: Metadata = { title: "Porositë e mia", robots: { index: false } };

type OrdersPageProps = PageProps<"/llogaria/porosite">;

export default function OrdersPage({ searchParams }: OrdersPageProps) {
  return (
    <Container className="max-w-4xl py-10 lg:py-14">
      <h1 className="mb-8 text-title font-semibold">Porositë e mia</h1>
      <Suspense fallback={<Skeleton className="h-96" />}>
        <Orders searchParams={searchParams} />
      </Suspense>
    </Container>
  );
}

const pageHref = (page: number) => `/llogaria/porosite${page > 1 ? `?faqja=${page}` : ""}`;

async function Orders({ searchParams }: Pick<OrdersPageProps, "searchParams">) {
  const { faqja } = await searchParams;
  const user = await requireUser("/llogaria/porosite");
  const requested = /^\d{1,6}$/.test(String(faqja)) ? Number(faqja) : 1;
  const { orders, page, pageCount } = await getOrders(user.id, requested);

  if (orders.length === 0) {
    return (
      <EmptyState
        icon={Package}
        title="Ende nuk ke porosi"
        description="Porositë demo që bën do të shfaqen këtu."
      >
        <ButtonLink href={catalogHref({})}>Shiko produktet</ButtonLink>
      </EmptyState>
    );
  }
  return (
    <>
      <OrderList orders={orders} />
      <Pagination label="Faqet e porosive" href={pageHref} page={page} pageCount={pageCount} />
    </>
  );
}
