import { randomUUID } from "node:crypto";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { CheckoutForm } from "@/components/checkout/checkout-form";
import { OrderLines } from "@/components/orders/order-lines";
import { OrderTotals } from "@/components/orders/order-totals";
import { Container } from "@/components/ui/container";
import { Skeleton } from "@/components/ui/skeleton";
import { fromCents } from "@/lib/cart";
import { formatPrice } from "@/lib/format";
import { getAddresses } from "@/server/account/addresses";
import { requireUser } from "@/server/auth/session";
import { getCart } from "@/server/cart/cart";
import { getLastDelivery } from "@/server/orders/queries";

export const metadata: Metadata = { title: "Përfundo porosinë", robots: { index: false } };

export default function CheckoutPage() {
  return (
    <Container className="py-10 lg:py-14">
      <h1 className="text-title font-semibold">Përfundo porosinë</h1>
      <Suspense fallback={<Skeleton className="mt-8 h-[40rem]" />}>
        <CheckoutContent />
      </Suspense>
    </Container>
  );
}

async function CheckoutContent() {
  const user = await requireUser("/checkout");
  const [cart, last, addresses] = await Promise.all([
    getCart(),
    getLastDelivery(user.id),
    getAddresses(user.id),
  ]);
  // The default address comes first; without saved addresses, the last order helps.
  const delivery = addresses[0] ?? last;
  // The cart explains what is missing or has to be changed.
  if (!cart.canCheckout) redirect("/shporta");

  const total = fromCents(cart.total);
  return (
    <div className="mt-8 grid items-start gap-10 lg:grid-cols-[1fr_24rem] lg:gap-16">
      <section
        aria-labelledby="porosia"
        className="min-w-0 rounded-card border border-line p-6 lg:sticky lg:top-28 lg:order-last"
      >
        <div className="mb-6 flex items-baseline justify-between gap-4">
          <h2 id="porosia" className="text-lg font-semibold">
            Porosia jote
          </h2>
          <Link href="/shporta" className="text-sm font-medium underline underline-offset-4">
            Ndrysho
          </Link>
        </div>
        <OrderLines
          lines={cart.lines.map(({ product, quantity }) => ({
            id: product.id,
            name: product.name,
            image: product.image,
            unitPrice: product.price,
            slug: product.slug,
            quantity,
          }))}
        />
        <div className="mt-6 border-t border-line pt-6">
          <OrderTotals
            itemCount={cart.itemCount}
            subtotal={fromCents(cart.subtotal)}
            delivery={fromCents(cart.delivery)}
            total={total}
          />
        </div>
        <p className="mt-4 text-sm text-muted">Çmimet dhe dërgesa janë demonstruese.</p>
      </section>
      <div className="min-w-0 [&>form]:mt-0">
        <CheckoutForm
          defaults={{
            firstName: delivery?.firstName ?? user.firstName,
            lastName: delivery?.lastName ?? user.lastName,
            email: last?.email ?? user.email,
            phone: delivery?.phone ?? user.phone ?? "",
            city: delivery?.city ?? "",
            street: delivery?.street ?? "",
            postalCode: delivery?.postalCode ?? "",
            notes: "",
          }}
          addresses={addresses}
          meta={{ idempotencyKey: randomUUID(), expectedTotal: cart.total }}
          submitLabel={`Konfirmo porosinë demo, ${formatPrice(total)}`}
        />
      </div>
    </div>
  );
}
