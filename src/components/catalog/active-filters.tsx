import { X } from "lucide-react";
import Link from "next/link";
import { catalogHref, type CatalogFilters } from "@/lib/catalog";
import { formatPrice } from "@/lib/format";

function priceLabel({ minPrice, maxPrice }: CatalogFilters) {
  if (minPrice !== null && maxPrice !== null) {
    return `${formatPrice(minPrice)} – ${formatPrice(maxPrice)}`;
  }
  return minPrice !== null
    ? `Nga ${formatPrice(minPrice)}`
    : `Deri ${formatPrice(maxPrice ?? 0)}`;
}

/** The chosen filters as chips; each one links to the same view without it. */
export function ActiveFilters({ filters }: { filters: CatalogFilters }) {
  const chips: { label: string; without: Partial<CatalogFilters> }[] = [];
  if (filters.search) {
    chips.push({ label: `“${filters.search}”`, without: { search: "" } });
  }
  for (const brand of filters.brands) {
    chips.push({
      label: brand,
      without: { brands: filters.brands.filter((other) => other !== brand) },
    });
  }
  if (filters.minPrice !== null || filters.maxPrice !== null) {
    chips.push({
      label: priceLabel(filters),
      without: { minPrice: null, maxPrice: null },
    });
  }
  if (filters.inStock) chips.push({ label: "Me stok demo", without: { inStock: false } });
  if (filters.onSale) chips.push({ label: "Me zbritje", without: { onSale: false } });
  if (chips.length === 0) return null;

  return (
    <ul aria-label="Filtrat e zgjedhur" className="mb-6 flex flex-wrap gap-2">
      {chips.map(({ label, without }) => (
        <li key={label}>
          <Link
            href={catalogHref({ ...filters, ...without, page: 1 })}
            scroll={false}
            className="flex min-h-9 items-center gap-2 rounded-full bg-mist px-4 text-sm break-all transition-colors hover:bg-line"
          >
            <span className="sr-only">Hiq filtrin </span>
            {label}
            <X aria-hidden className="size-3.5 shrink-0" />
          </Link>
        </li>
      ))}
    </ul>
  );
}
