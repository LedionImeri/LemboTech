import { ShoppingBag } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CartLineItem } from "@/components/cart/cart-line";
import { OrderTotals } from "@/components/orders/order-totals";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { DELIVERY_FEE, FREE_DELIVERY_FROM, fromCents } from "@/lib/cart";
import { catalogHref } from "@/lib/catalog";
import { formatPrice } from "@/lib/format";
import { loginPath } from "@/lib/return-path";
import { getCart } from "@/server/cart/cart";

export const metadata: Metadata = {
  title: "Shporta",
  robots: { index: false },
};

export default function CartPage() {
  return (
    <Container className="py-10 lg:py-14">
      <h1 className="text-title font-semibold">Shporta</h1>
      <Suspense fallback={<Skeleton className="mt-8 h-96" />}>
        <CartContent />
      </Suspense>
    </Container>
  );
}

const money = (cents: number) => formatPrice(fromCents(cents));

async function CartContent() {
  const { lines, itemCount, subtotal, delivery, total, isGuest, canCheckout } = await getCart();

  if (lines.length === 0) {
    return (
      <div className="mt-8">
        <EmptyState
          icon={ShoppingBag}
          title="Shporta është bosh"
          description="Produktet që shton do të shfaqen këtu."
        >
          <ButtonLink href={catalogHref({})}>Shiko produktet</ButtonLink>
        </EmptyState>
      </div>
    );
  }

  return (
    <div className="mt-8 grid items-start gap-10 lg:grid-cols-[1fr_22rem] lg:gap-16">
      <ul className="min-w-0 divide-y divide-line border-y border-line">
        {lines.map((line) => (
          <CartLineItem key={line.product.id} line={line} />
        ))}
      </ul>
      <section
        aria-labelledby="permbledhja"
        className="rounded-card bg-mist p-6 lg:sticky lg:top-28"
      >
        <h2 id="permbledhja" className="text-lg font-semibold">
          Përmbledhja
        </h2>
        <div className="mt-6">
          <OrderTotals
            itemCount={itemCount}
            subtotal={fromCents(subtotal)}
            delivery={fromCents(delivery)}
            total={fromCents(total)}
          />
        </div>
        {canCheckout ? (
          <ButtonLink href="/checkout" size="lg" className="mt-6 w-full">
            Vazhdo te porosia
          </ButtonLink>
        ) : (
          <p className="mt-6 text-sm leading-relaxed text-danger">
            Rregullo produktet e shënuara me të kuqe për të vazhduar.
          </p>
        )}
        <p className="mt-6 text-sm leading-relaxed text-muted">
          Çmimet dhe dërgesa janë demonstruese. Dërgesa kushton {money(DELIVERY_FEE)} dhe është
          falas nga {money(FREE_DELIVERY_FROM)}.
        </p>
        {isGuest && (
          <p className="mt-3 text-sm leading-relaxed text-muted">
            <Link
              href={loginPath("/shporta")}
              className="font-medium text-ink underline underline-offset-4"
            >
              Hyr në llogari
            </Link>{" "}
            që shporta të ruhet edhe në pajisjet e tjera. Për të porositur duhet llogari.
          </p>
        )}
      </section>
    </div>
  );
}
