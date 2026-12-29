import { CircleCheck } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { OrderDetails } from "@/components/orders/order-details";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Skeleton } from "@/components/ui/skeleton";
import { catalogHref } from "@/lib/catalog";
import { orderPath } from "@/lib/orders";
import { requireUser } from "@/server/auth/session";
import { getOrder } from "@/server/orders/queries";

export const metadata: Metadata = { title: "Porosia u regjistrua", robots: { index: false } };

type ConfirmationProps = PageProps<"/checkout/konfirmimi/[numri]">;

export default function ConfirmationPage({ params }: ConfirmationProps) {
  return (
    <Container className="py-10 lg:py-14">
      <Suspense fallback={<Skeleton className="h-[36rem]" />}>
        <Confirmation params={params} />
      </Suspense>
    </Container>
  );
}

async function Confirmation({ params }: Pick<ConfirmationProps, "params">) {
  const { numri } = await params;
  const user = await requireUser(orderPath(numri));
  const order = await getOrder(user.id, numri);
  if (!order) notFound();

  return (
    <>
      <CircleCheck aria-hidden className="size-10 text-success" strokeWidth={1.5} />
      <h1 className="mt-6 text-title font-semibold break-words">
        Faleminderit, {order.firstName}!
      </h1>
      <p className="mt-3 max-w-xl leading-relaxed text-muted">
        Porosia demo <strong className="font-semibold text-ink">{order.orderNumber}</strong> u
        regjistrua. Nuk dërgohet asnjë produkt dhe nuk kryhet asnjë pagesë. Statusin e gjen te
        llogaria jote.
      </p>
      <div className="mt-6 mb-10 flex flex-wrap gap-3">
        <ButtonLink href="/llogaria/porosite">Porositë e mia</ButtonLink>
        <ButtonLink href={catalogHref({})} variant="secondary">
          Vazhdo blerjen
        </ButtonLink>
      </div>
      <OrderDetails order={order} />
    </>
  );
}
