import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/cn";
import type { ProductCardData } from "@/server/catalog/queries";
import { ProductCard } from "./product-card";

const grid = "grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6";

type ProductGridProps = { products: ProductCardData[]; className?: string };

export function ProductGrid({ products, className }: ProductGridProps) {
  return (
    <ul className={cn(grid, className)}>
      {products.map((product) => (
        <li key={product.id}>
          <ProductCard product={product} />
        </li>
      ))}
    </ul>
  );
}

export function ProductGridSkeleton({ count, className }: { count: number; className?: string }) {
  return (
    <div role="status">
      <span className="sr-only">Produktet po ngarkohen…</span>
      <div className={cn(grid, className)}>
        {Array.from({ length: count }, (_, index) => (
          <div key={index}>
            <Skeleton className="aspect-4/3 rounded-card" />
            <Skeleton className="mt-4 h-4 w-3/4" />
            <Skeleton className="mt-3 h-5 w-1/3" />
          </div>
        ))}
      </div>
    </div>
  );
}
