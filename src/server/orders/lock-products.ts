import "server-only";
import type { Prisma } from "@/generated/prisma/client";

/**
 * Reads products and keeps others from changing them until the transaction ends. Always
 * locks in the order of ids, so that two orders never wait for each other in a circle.
 */
export async function lockProducts(tx: Prisma.TransactionClient, ids: string[]) {
  await tx.$queryRaw`
    SELECT "id" FROM "products" WHERE "id" = ANY(${ids}::uuid[]) ORDER BY "id" FOR UPDATE`;
  const products = await tx.product.findMany({
    where: { id: { in: ids } },
    select: { id: true, name: true, images: true, price: true, stock: true, isActive: true },
  });
  return new Map(products.map((product) => [product.id, product]));
}
