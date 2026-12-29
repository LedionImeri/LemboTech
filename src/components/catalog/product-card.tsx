import Link from "next/link";
import { Price } from "@/components/ui/price";
import { cn } from "@/lib/cn";
import { discountPercent } from "@/lib/catalog";
import type { ProductCardData } from "@/server/catalog/queries";
import { ProductImage } from "./product-image";

export function ProductCard({ product }: { product: ProductCardData }) {
  const { name, slug, brand, price, oldPrice, stock, image } = product;
  const discount = discountPercent(price, oldPrice);

  return (
    <article className="group relative flex h-full flex-col">
      <div className="relative aspect-4/3 overflow-hidden rounded-card bg-mist">
        <ProductImage
          src={image}
          sizes="(min-width: 1280px) 300px, (min-width: 768px) 33vw, 50vw"
          className={cn(
            "transition-transform duration-500 ease-out group-hover:scale-105",
            stock === 0 && "opacity-45",
          )}
        />
        {discount !== null && (
          <p className="absolute top-3 left-3 rounded-full bg-ink px-2.5 py-1 text-xs font-medium text-paper">
            <span className="sr-only">Zbritje </span>−{discount}%
          </p>
        )}
      </div>
      <div className="flex flex-1 flex-col pt-4">
        <p className="text-xs text-muted">{brand}</p>
        <h3 className="mt-1 text-sm leading-snug font-medium break-words sm:text-base">
          {/* The link covers the whole card. */}
          <Link
            href={`/produkt/${slug}`}
            className="line-clamp-2 underline-offset-4 group-hover:underline after:absolute after:inset-0 after:rounded-card"
          >
            {name}
          </Link>
        </h3>
        <div className="mt-auto pt-3">
          <Price price={price} oldPrice={oldPrice} />
          <p className="mt-1.5 text-xs text-muted">Çmim demonstrues</p>
          <p className="mt-0.5 text-xs text-muted">
            {stock === 0 ? "Pa stok demo" : `Stok demo: ${stock}`}
          </p>
        </div>
      </div>
    </article>
  );
}
