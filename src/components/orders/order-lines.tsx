import Link from "next/link";
import { ProductImage } from "@/components/catalog/product-image";
import { fromCents, toCents } from "@/lib/cart";
import { formatPrice } from "@/lib/format";

export type OrderLine = {
  id: string;
  name: string;
  image: string | null;
  unitPrice: `${number}`;
  quantity: number;
  /** The product's page, if it still has one. */
  slug: string | null;
};

export function OrderLines({ lines }: { lines: OrderLine[] }) {
  return (
    <ul className="divide-y divide-line">
      {lines.map(({ id, name, image, unitPrice, quantity, slug }) => (
        <li key={id} className="flex gap-4 py-4 text-sm first:pt-0 last:pb-0">
          <div className="relative aspect-4/3 w-20 shrink-0 self-start overflow-hidden rounded-control bg-mist">
            <ProductImage src={image} sizes="80px" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-medium break-words">
              {slug ? (
                <Link href={`/produkt/${slug}`} className="underline-offset-4 hover:underline">
                  {name}
                </Link>
              ) : (
                name
              )}
            </p>
            <p className="mt-1 text-muted tabular-nums">
              {quantity} × {formatPrice(unitPrice)}
            </p>
          </div>
          <p className="shrink-0 font-medium tabular-nums">
            {formatPrice(fromCents(toCents(unitPrice) * quantity))}
          </p>
        </li>
      ))}
    </ul>
  );
}
