import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { ProductGrid } from "@/components/catalog/product-grid";
import { Container } from "@/components/ui/container";
import type { ProductCardData } from "@/server/catalog/queries";

type ProductRowProps = {
  id: string;
  title: string;
  href: string;
  products: ProductCardData[];
};

/** A titled row of products. Shows nothing when there are none. */
export function ProductRow({ id, title, href, products }: ProductRowProps) {
  if (products.length === 0) return null;

  return (
    <section aria-labelledby={id}>
      <Container className="pt-20 lg:pt-28">
        <div className="flex items-end justify-between gap-6">
          <h2 id={id} className="text-title font-semibold">
            {title}
          </h2>
          <Link
            href={href}
            aria-label={`Shiko të gjitha: ${title}`}
            className="flex shrink-0 items-center gap-1.5 py-2 text-sm font-medium underline-offset-4 hover:underline"
          >
            Shiko të gjitha
            <ArrowRight aria-hidden className="size-4" />
          </Link>
        </div>
        <ProductGrid products={products} className="mt-8 lg:mt-10 lg:grid-cols-4" />
      </Container>
    </section>
  );
}
