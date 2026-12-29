import { ShoppingBag } from "lucide-react";
import Link from "next/link";
import { getCart } from "@/server/cart/cart";

/** Without a count, for the moment before the cart is known. */
export function CartLink({ count = 0 }: { count?: number }) {
  return (
    <Link
      href="/shporta"
      aria-label={count > 0 ? `Shporta, ${count} ${count === 1 ? "artikull" : "artikuj"}` : "Shporta"}
      className="relative -mr-2.5 flex size-11 shrink-0 items-center justify-center hover:text-muted"
    >
      <ShoppingBag aria-hidden className="size-5" strokeWidth={1.75} />
      {count > 0 && (
        <span
          aria-hidden
          className="absolute top-0.5 right-0 flex h-5 min-w-5 items-center justify-center rounded-full bg-ink px-1 text-[0.6875rem] font-semibold text-paper tabular-nums"
        >
          {count}
        </span>
      )}
    </Link>
  );
}

export async function CurrentCartLink() {
  const { count } = await getCart();
  return <CartLink count={count} />;
}
