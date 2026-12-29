"use client";

import { Trash2 } from "lucide-react";
import Link from "next/link";
import { useOptimistic, useState, useTransition } from "react";
import { ProductImage } from "@/components/catalog/product-image";
import { Price } from "@/components/ui/price";
import { QuantityStepper } from "@/components/ui/quantity-stepper";
import { fromCents, toCents } from "@/lib/cart";
import { cn } from "@/lib/cn";
import { formatPrice } from "@/lib/format";
import { removeFromCartAction, setQuantityAction } from "@/server/cart/actions";
import type { CartActionResult } from "@/server/cart/actions";
import type { CartLine } from "@/server/cart/cart";

function availabilityProblem({ isActive, limit, quantity }: CartLine) {
  if (!isActive) return "Ky produkt nuk shitet më. Hiqe nga shporta.";
  if (limit === 0) return "Nuk ka më stok demo. Hiqe nga shporta.";
  if (quantity > limit) return `Mund të porosisësh deri në ${limit}. Zvogëlo sasinë.`;
  return null;
}

export function CartLineItem({ line }: { line: CartLine }) {
  const { product, limit, isActive } = line;
  const [quantity, showQuantity] = useOptimistic(line.quantity);
  const [message, setMessage] = useState<string | null>(null);
  const [, startTransition] = useTransition();
  const problem = availabilityProblem(line);

  function run(action: () => Promise<CartActionResult>, expected = quantity) {
    startTransition(async () => {
      showQuantity(expected);
      try {
        setMessage((await action()).message ?? null);
      } catch {
        setMessage("Shporta nuk u ndryshua. Provo përsëri.");
      }
    });
  }

  return (
    <li className="flex gap-4 py-6 sm:gap-6">
      <div className="relative aspect-4/3 w-24 shrink-0 self-start overflow-hidden rounded-control bg-mist sm:w-40">
        <ProductImage
          src={product.image}
          sizes="160px"
          className={cn(limit === 0 && "opacity-45")}
        />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-col gap-x-6 gap-y-2 sm:flex-row sm:justify-between">
          <div className="min-w-0">
            <p className="text-xs text-muted">{product.brand}</p>
            <h2 className="mt-1 font-medium break-words">
              {isActive ? (
                <Link
                  href={`/produkt/${product.slug}`}
                  className="underline-offset-4 hover:underline"
                >
                  {product.name}
                </Link>
              ) : (
                product.name
              )}
            </h2>
          </div>
          <div className="shrink-0 sm:text-right">
            <Price price={product.price} oldPrice={product.oldPrice} />
            {limit > 0 && quantity > 1 && (
              <p className="mt-1 text-sm text-muted tabular-nums">
                Gjithsej {formatPrice(fromCents(toCents(product.price) * quantity))}
              </p>
            )}
          </div>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          {limit > 0 && (
            <QuantityStepper
              label={`Sasia: ${product.name}`}
              value={quantity}
              max={limit}
              onChange={(value) => run(() => setQuantityAction(product.id, value), value)}
            />
          )}
          <button
            type="button"
            aria-label={`Hiq nga shporta: ${product.name}`}
            onClick={() => run(() => removeFromCartAction(product.id))}
            className="flex h-11 items-center gap-2 rounded-full px-3 text-sm text-muted hover:text-ink"
          >
            <Trash2 aria-hidden className="size-4" />
            Hiq
          </button>
        </div>
        <p role="status" className="text-sm text-danger">
          {(problem ?? message) && <span className="mt-3 block">{problem ?? message}</span>}
        </p>
      </div>
    </li>
  );
}
