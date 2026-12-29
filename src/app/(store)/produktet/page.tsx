import { PackageOpen, SearchX } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";
import { ActiveFilters } from "@/components/catalog/active-filters";
import { FilterPanel } from "@/components/catalog/filter-panel";
import { ProductGrid, ProductGridSkeleton } from "@/components/catalog/product-grid";
import { SortSelect } from "@/components/catalog/sort-select";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/empty-state";
import { Pagination } from "@/components/ui/pagination";
import { Skeleton } from "@/components/ui/skeleton";
import {
  PAGE_SIZE,
  catalogHref,
  emptyFilters,
  parseCatalogFilters,
  toURLSearchParams,
} from "@/lib/catalog";
import { getCategories, getFilterOptions, searchProducts } from "@/server/catalog/queries";

export const metadata: Metadata = {
  title: "Produktet",
  description: "Laptopë, telefona, monitorë, kufje dhe pajisje të tjera elektronike.",
};

type CatalogProps = Pick<PageProps<"/produktet">, "searchParams">;

const readFilters = async (searchParams: CatalogProps["searchParams"]) =>
  parseCatalogFilters(toURLSearchParams(await searchParams));

const gridColumns = "md:grid-cols-3";

export default async function CatalogPage({ searchParams }: CatalogProps) {
  const options = await getFilterOptions();

  return (
    <Container className="py-10 lg:py-14">
      <Suspense fallback={<h1 className="text-title font-semibold">Produktet</h1>}>
        <CatalogTitle searchParams={searchParams} />
      </Suspense>
      <div className="mt-8 grid gap-8 lg:mt-10 lg:grid-cols-[14rem_1fr] lg:gap-12">
        <Suspense fallback={<Skeleton className="h-11 lg:h-[36rem]" />}>
          <FilterPanel options={options} />
        </Suspense>
        {/* min-w-0 lets long words wrap instead of widening the column. */}
        <div className="min-w-0">
          <Suspense
            fallback={
              <>
                <Skeleton className="mb-6 h-11" />
                <ProductGridSkeleton count={PAGE_SIZE} className={gridColumns} />
              </>
            }
          >
            <CatalogResults searchParams={searchParams} />
          </Suspense>
        </div>
      </div>
    </Container>
  );
}

async function CatalogTitle({ searchParams }: CatalogProps) {
  const [{ category }, categories] = await Promise.all([
    readFilters(searchParams),
    getCategories(),
  ]);
  const name = categories.find(({ slug }) => slug === category)?.name;
  return <h1 className="text-title font-semibold">{name ?? "Produktet"}</h1>;
}

async function CatalogResults({ searchParams }: CatalogProps) {
  const filters = await readFilters(searchParams);
  const { products, total, page, pageCount } = await searchProducts(filters);
  // Without filters, an empty result means that the shop has no products yet.
  const choices = { ...filters, sort: emptyFilters.sort, page: emptyFilters.page };
  const unfiltered = catalogHref(choices) === catalogHref({});

  return (
    <>
      <div className="mb-6 flex items-center justify-between gap-4">
        <p role="status" className="text-sm text-muted">
          {total} {total === 1 ? "produkt" : "produkte"}
        </p>
        <SortSelect />
      </div>
      <ActiveFilters filters={filters} />
      {products.length > 0 ? (
        <>
          <ProductGrid products={products} className={gridColumns} />
          <Pagination
            label="Faqet e katalogut"
            href={(target) => catalogHref({ ...filters, page: target })}
            page={page}
            pageCount={pageCount}
          />
        </>
      ) : unfiltered ? (
        <EmptyState
          icon={PackageOpen}
          title="Produktet vijnë së shpejti"
          description="Katalogu është ende bosh. Kthehu pas pak."
        />
      ) : (
        <EmptyState
          icon={SearchX}
          title="Nuk u gjet asnjë produkt"
          description="Provo një fjalë tjetër ose hiq disa nga filtrat."
        >
          <ButtonLink href={catalogHref({})} variant="secondary">
            Shiko të gjitha produktet
          </ButtonLink>
        </EmptyState>
      )}
    </>
  );
}
