"use client";

import { ShoppingBag } from "lucide-react";
import Link from "next/link";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { QuantityStepper } from "@/components/ui/quantity-stepper";
import { cn } from "@/lib/cn";
import { addToCartAction } from "@/server/cart/actions";
import type { CartActionResult } from "@/server/cart/actions";

export function AddToCart({ productId, max }: { productId: string; max: number }) {
  const [chosen, setChosen] = useState(1);
  const [result, setResult] = useState<CartActionResult | null>(null);
  const [isPending, startTransition] = useTransition();
  // The stock may have dropped since the quantity was chosen.
  const quantity = Math.min(chosen, max);

  function add() {
    if (isPending) return;
    startTransition(async () => {
      try {
        setResult(await addToCartAction(productId, quantity));
      } catch {
        setResult({ ok: false, message: "Produkti nuk u shtua. Provo përsëri." });
      }
    });
  }

  return (
    <div className="mt-6">
      <div className="flex flex-wrap items-center gap-3">
        <QuantityStepper label="Sasia" value={quantity} max={max} onChange={setChosen} />
        <Button size="lg" onClick={add} aria-disabled={isPending} className="flex-1 sm:flex-none">
          <ShoppingBag aria-hidden className="size-5" strokeWidth={1.75} />
          {isPending ? "Duke shtuar…" : "Shto në shportë"}
        </Button>
      </div>
      <p role="status" className="mt-4 min-h-6 text-sm">
        {result && !isPending && (
          <>
            <span className={cn(!result.ok && "text-danger")}>
              {result.message ?? "U shtua në shportë."}
            </span>{" "}
            {result.ok && (
              <Link href="/shporta" className="font-medium underline underline-offset-4">
                Shiko shportën
              </Link>
            )}
          </>
        )}
      </p>
    </div>
  );
}
