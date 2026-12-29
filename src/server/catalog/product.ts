import "server-only";
import { io } from "next/cache";
import { z } from "zod";
import { db } from "@/server/db";
import { cacheCatalog, cardFields, orderBy, toCard } from "./queries";

export const specificationsSchema = z
  .array(z.object({ label: z.string(), value: z.string() }))
  .catch([]);

const RELATED_COUNT = 4;

/** What rarely changes about a product, or null. Price and stock are read separately. */
export async function getProduct(slug: string) {
  "use cache";
  cacheCatalog();
  if (!/^[a-z0-9-]{1,220}$/.test(slug)) return null;

  const product = await db.product.findFirst({
    where: { slug, isActive: true },
    select: {
      id: true,
      name: true,
      slug: true,
      brand: true,
      description: true,
      images: true,
      specifications: true,
      category: { select: { name: true, slug: true } },
    },
  });
  if (!product) return null;
  return { ...product, specifications: specificationsSchema.parse(product.specifications) };
}

/** The current price and stock. Null when the product is no longer sold. */
export async function getOffer(productId: string) {
  await io();
  const product = await db.product.findFirst({
    where: { id: productId, isActive: true },
    select: cardFields,
  });
  return product && toCard(product);
}

/** Products from the same category, then popular ones from the others. */
export async function getRelatedProducts(productId: string, categorySlug: string) {
  "use cache";
  cacheCatalog();
  const find = (category: { slug: string | { not: string } }) =>
    db.product.findMany({
      where: { isActive: true, id: { not: productId }, category },
      orderBy: orderBy.popullariteti,
      take: RELATED_COUNT,
      select: cardFields,
    });
  const [same, others] = await Promise.all([
    find({ slug: categorySlug }),
    find({ slug: { not: categorySlug } }),
  ]);
  return [...same, ...others].slice(0, RELATED_COUNT).map(toCard);
}

export async function getProductSlugs() {
  const products = await db.product.findMany({ where: { isActive: true }, select: { slug: true } });
  return products.map(({ slug }) => slug);
}
