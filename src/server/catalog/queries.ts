import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type { Prisma } from "@/generated/prisma/client";
import { PAGE_SIZE, toCategoryTerm } from "@/lib/catalog";
import type { CatalogFilters, CatalogSort } from "@/lib/catalog";
import { db } from "@/server/db";

/** Cached catalog data carries this tag. Call `updateTag(CATALOG_TAG)` after changes. */
export const CATALOG_TAG = "catalog";

export function cacheCatalog() {
  cacheTag(CATALOG_TAG);
  cacheLife("minutes");
}

export const cardFields = {
  id: true,
  name: true,
  slug: true,
  brand: true,
  price: true,
  oldPrice: true,
  stock: true,
  images: true,
} satisfies Prisma.ProductSelect;

type CardRow = Prisma.ProductGetPayload<{ select: typeof cardFields }>;

/** Prices become strings: decimals cannot be cached or sent to the browser. */
export function toCard({ images, price, oldPrice, ...product }: CardRow) {
  return {
    ...product,
    price: price.toFixed(2) as `${number}`,
    oldPrice: (oldPrice?.toFixed(2) ?? null) as `${number}` | null,
    image: images[0] ?? null,
  };
}

export type ProductCardData = ReturnType<typeof toCard>;

// The id settles ties, so no product repeats or goes missing between pages.
export const orderBy: Record<CatalogSort, Prisma.ProductOrderByWithRelationInput[]> = {
  popullariteti: [{ soldCount: "desc" }, { createdAt: "desc" }, { id: "desc" }],
  "te-rejat": [{ createdAt: "desc" }, { id: "desc" }],
  "cmimi-rrites": [{ price: "asc" }, { id: "desc" }],
  "cmimi-zbrites": [{ price: "desc" }, { id: "desc" }],
};

// In a LIKE pattern % and _ match anything; a customer typing them means the character.
export const escapeLike = (text: string) => text.replace(/[\\%_]/g, "\\$&");

/** Every word must appear in the name, the brand or the category. */
function searchCondition(search: string): Prisma.ProductWhereInput[] {
  return search.split(" ").filter(Boolean).map((word) => {
    const contains = { contains: escapeLike(word), mode: "insensitive" } as const;
    return {
      OR: [
        { name: contains },
        { brand: contains },
        { category: { slug: { contains: escapeLike(toCategoryTerm(word)) } } },
      ],
    };
  });
}

function toWhere(filters: CatalogFilters): Prisma.ProductWhereInput {
  const { category, brands, minPrice, maxPrice } = filters;
  return {
    isActive: true,
    AND: searchCondition(filters.search),
    ...(category && { category: { slug: category } }),
    ...(brands.length > 0 && { brand: { in: brands } }),
    ...((minPrice !== null || maxPrice !== null) && {
      price: { gte: minPrice ?? undefined, lte: maxPrice ?? undefined },
    }),
    ...(filters.inStock && { stock: { gt: 0 } }),
    // The database guarantees that an old price is higher than the current one.
    ...(filters.onSale && { oldPrice: { not: null } }),
  };
}

/** One page of the catalog. Not cached, so stock and prices are current. */
export async function searchProducts(filters: CatalogFilters) {
  const where = toWhere(filters);
  const findPage = (page: number) =>
    db.product.findMany({
      where,
      orderBy: orderBy[filters.sort],
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      select: cardFields,
    });

  const [total, requested] = await Promise.all([
    db.product.count({ where }),
    findPage(filters.page),
  ]);
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(filters.page, pageCount);
  // An old link may point past the end; show the last page instead of nothing.
  const products = page === filters.page ? requested : await findPage(page);

  return { products: products.map(toCard), total, page, pageCount };
}

export async function getCategories() {
  "use cache";
  cacheCatalog();
  return db.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    select: { name: true, slug: true },
  });
}

/** Everything the filter panel offers: categories, and brands per category. */
export async function getFilterOptions() {
  "use cache";
  cacheCatalog();
  const [categories, groups] = await Promise.all([
    db.category.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      select: { id: true, name: true, slug: true },
    }),
    db.product.groupBy({
      by: ["categoryId", "brand"],
      where: { isActive: true },
      orderBy: { brand: "asc" },
      _count: true,
    }),
  ]);
  return categories.map(({ id, ...category }) => ({
    ...category,
    brands: groups
      .filter((group) => group.categoryId === id)
      .map((group) => ({ name: group.brand, count: group._count })),
  }));
}

export type FilterOptions = Awaited<ReturnType<typeof getFilterOptions>>;

const HOME_ROW_SIZE = 4;

/** All database content of the homepage. */
export async function getHomeContent() {
  "use cache";
  cacheCatalog();
  const row = (where: Prisma.ProductWhereInput, sort: CatalogSort) =>
    db.product.findMany({
      where: { isActive: true, ...where },
      orderBy: orderBy[sort],
      take: HOME_ROW_SIZE,
      select: cardFields,
    });

  const [featured, newest, bestSellers, offerCount, categories, sales] =
    await Promise.all([
      row({ isFeatured: true }, "te-rejat"),
      row({}, "te-rejat"),
      row({ soldCount: { gt: 0 } }, "popullariteti"),
      db.product.count({ where: { isActive: true, oldPrice: { not: null } } }),
      db.category.findMany({
        where: { products: { some: { isActive: true } } },
        orderBy: { sortOrder: "asc" },
        select: {
          id: true,
          name: true,
          slug: true,
          _count: { select: { products: { where: { isActive: true } } } },
        },
      }),
      db.product.groupBy({ by: ["categoryId"], _sum: { soldCount: true } }),
    ]);

  const sold = new Map(sales.map((s) => [s.categoryId, s._sum.soldCount ?? 0]));
  const popularCategories = categories
    .toSorted((a, b) => (sold.get(b.id) ?? 0) - (sold.get(a.id) ?? 0))
    .slice(0, 6)
    .map(({ name, slug, _count }) => ({ name, slug, count: _count.products }));

  return {
    featured: featured.map(toCard),
    newest: newest.map(toCard),
    bestSellers: bestSellers.map(toCard),
    offerCount,
    popularCategories,
  };
}
