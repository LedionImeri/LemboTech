/**
 * Loads the demo catalog from src/data/catalog.ts.
 * `npm run db:seed` only shows what would change; `npm run db:seed -- --apply` saves it.
 *
 * Running it again updates texts, prices and photos. It never changes stock or sales of
 * existing products, and never deletes anything.
 */
import { productImagePath, seedCategories, seedProducts } from "@/data/catalog";
import { findCatalogProblems } from "@/data/check-catalog";
import { getServerEnv } from "@/lib/env";
import { db } from "@/server/db";

async function main() {
  const problems = findCatalogProblems();
  if (problems.length > 0) throw new Error(`The catalog has problems:\n${problems.join("\n")}`);

  const existing = await db.product.findMany({
    where: { slug: { in: seedProducts.map(({ slug }) => slug) } },
    select: { slug: true },
  });
  console.log(`Database: ${new URL(getServerEnv().DATABASE_URL).hostname}`);
  console.log(
    `${seedCategories.length} categories, ${seedProducts.length - existing.length} new products, ${existing.length} to update.`,
  );
  if (!process.argv.includes("--apply")) {
    console.log("Nothing was saved. Run `npm run db:seed -- --apply` to save.");
    return;
  }

  await db.$transaction(
    async (tx) => {
      const categoryIds = new Map<string, string>();
      for (const [sortOrder, { slug, name }] of seedCategories.entries()) {
        const { id } = await tx.category.upsert({
          where: { slug },
          create: { slug, name, sortOrder },
          update: {},
        });
        categoryIds.set(slug, id);
      }
      for (const product of seedProducts) {
        const { slug, category, stock, specs, brand, name, description, price } = product;
        const data = {
          categoryId: categoryIds.get(category)!,
          brand,
          name,
          description,
          price,
          oldPrice: product.oldPrice ?? null,
          isFeatured: product.isFeatured ?? false,
          images: [productImagePath(slug)],
          specifications: Object.entries(specs).map(([label, value]) => ({ label, value })),
        };
        await tx.product.upsert({
          where: { slug },
          create: { ...data, slug, stock },
          update: data,
        });
      }
    },
    { timeout: 60_000 },
  );
  console.log("Saved.");
}

main()
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
