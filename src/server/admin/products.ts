import "server-only";
import type { Prisma } from "@/generated/prisma/client";
import { slugify } from "@/lib/slug";
import type { ProductInput } from "@/lib/validation/admin";
import { escapeLike } from "@/server/catalog/queries";
import { specificationsSchema } from "@/server/catalog/product";
import { db } from "@/server/db";
import { lockProducts } from "@/server/orders/lock-products";
import { money } from "@/server/orders/queries";
import { ADMIN_PAGE_SIZE, paginate } from "./paginate";

export const LOW_STOCK = 5;

export const productStates = {
  aktive: "Aktive",
  "stok-i-ulet": "Stok i ulët",
  fshehura: "Të fshehura",
} as const;
export type ProductState = keyof typeof productStates;

const stateConditions: Record<ProductState, Prisma.ProductWhereInput> = {
  aktive: { isActive: true },
  "stok-i-ulet": { isActive: true, stock: { lte: LOW_STOCK } },
  fshehura: { isActive: false },
};

export type AdminProductFilters = {
  search: string;
  category: string;
  state: ProductState | null;
  page: number;
};

export async function getAdminProducts({ search, category, state, page }: AdminProductFilters) {
  const where: Prisma.ProductWhereInput = {
    ...(state && stateConditions[state]),
    ...(category && { category: { slug: category } }),
    AND: search.split(" ").filter(Boolean).map((word) => {
      const contains = { contains: escapeLike(word), mode: "insensitive" } as const;
      return { OR: [{ name: contains }, { brand: contains }] };
    }),
  };
  const result = await paginate(page, db.product.count({ where }), (skip) =>
    db.product.findMany({
      where,
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      skip,
      take: ADMIN_PAGE_SIZE,
      select: {
        id: true,
        name: true,
        brand: true,
        price: true,
        stock: true,
        images: true,
        isActive: true,
        category: { select: { name: true } },
      },
    }),
  );
  return {
    ...result,
    rows: result.rows.map(({ price, images, category, ...product }) => ({
      ...product,
      price: money(price),
      image: images[0] ?? null,
      category: category.name,
    })),
  };
}

/** A product as the edit form needs it. */
export async function getProductForEdit(id: string) {
  const product = await db.product.findUnique({
    where: { id },
    include: { _count: { select: { orderItems: true } } },
  });
  if (!product) return null;
  const { slug, soldCount, _count, ...fields } = product;
  const values: ProductInput = {
    name: fields.name,
    brand: fields.brand,
    categoryId: fields.categoryId,
    description: fields.description,
    price: fields.price.toFixed(2),
    oldPrice: fields.oldPrice?.toFixed(2) ?? "",
    stock: String(fields.stock),
    isFeatured: fields.isFeatured,
    isActive: fields.isActive,
    images: fields.images,
    specifications: specificationsSchema.parse(fields.specifications),
  };
  return { id, slug, soldCount, stock: fields.stock, wasOrdered: _count.orderItems > 0, values };
}

const toData = ({ oldPrice, stock, ...input }: ProductInput) => ({
  ...input,
  oldPrice: oldPrice || null,
  stock: Number(stock),
});

export async function createProduct(input: ProductInput) {
  const base = slugify(input.name) || "produkt";
  const taken = await db.product.findMany({
    where: { slug: { startsWith: base } },
    select: { slug: true },
  });
  const slugs = new Set(taken.map(({ slug }) => slug));
  let slug = base;
  for (let number = 2; slugs.has(slug); number++) slug = `${base}-${number}`;
  return db.product.create({ data: { ...toData(input), slug }, select: { id: true } });
}

export type ProductUpdate = "saved" | "missing" | "stock_changed";

/**
 * The address (slug) stays the same, so links keep working. `seenStock` is the stock
 * the administrator saw: an order in the meantime must not be undone by saving.
 */
export function updateProduct(id: string, input: ProductInput, seenStock: number) {
  const { stock, ...data } = toData(input);
  return db.$transaction(async (tx): Promise<ProductUpdate> => {
    const current = (await lockProducts(tx, [id])).get(id);
    if (!current) return "missing";
    if (stock !== seenStock && current.stock !== seenStock) return "stock_changed";
    await tx.product.update({
      where: { id },
      data: { ...data, ...(stock !== seenStock && { stock }) },
      select: { id: true },
    });
    return "saved";
  });
}

/** Products that were ordered stay, because orders refer to them. They can be hidden. */
export function deleteProduct(id: string) {
  return db.$transaction(async (tx): Promise<"deleted" | "missing" | "ordered"> => {
    // Waits for orders that are being placed right now.
    if ((await lockProducts(tx, [id])).size === 0) return "missing";
    if ((await tx.orderItem.count({ where: { productId: id } })) > 0) return "ordered";
    await tx.product.delete({ where: { id }, select: { id: true } });
    return "deleted";
  });
}

export const getAdminCategories = () =>
  db.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    select: {
      id: true,
      name: true,
      slug: true,
      sortOrder: true,
      _count: { select: { products: true } },
    },
  });
