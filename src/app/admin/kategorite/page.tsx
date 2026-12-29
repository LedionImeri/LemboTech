import type { Metadata } from "next";
import Link from "next/link";
import { AdminTitle, NoResults, Panel, rowLink } from "@/components/admin/admin-ui";
import { CategoryForm, DeleteCategory } from "@/components/admin/category-forms";
import { getAdminCategories } from "@/server/admin/products";
import { requireAdmin } from "@/server/auth/session";

export const metadata: Metadata = { title: "Kategoritë" };

export default async function AdminCategoriesPage() {
  await requireAdmin("/admin/kategorite");
  const categories = await getAdminCategories();
  const nextOrder = Math.max(-1, ...categories.map(({ sortOrder }) => sortOrder)) + 1;

  return (
    <>
      <AdminTitle title="Kategoritë" />
      <div className="grid items-start gap-6 lg:grid-cols-[2fr_1fr]">
        {categories.length === 0 ? (
          <NoResults>Ende nuk ka kategori.</NoResults>
        ) : (
          <ul className="divide-y divide-line rounded-card border border-line bg-paper px-6">
            {categories.map(({ id, name, slug, sortOrder, _count }) => (
              <li key={id} className="py-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-medium">{name}</p>
                    <Link
                      href={`/admin/produktet?kategoria=${slug}`}
                      className={`text-sm font-normal text-muted ${rowLink}`}
                    >
                      {_count.products} {_count.products === 1 ? "produkt" : "produkte"}
                    </Link>
                  </div>
                  {_count.products === 0 && <DeleteCategory id={id} name={name} />}
                </div>
                <details className="mt-2 text-sm">
                  <summary className="w-fit cursor-pointer text-muted hover:text-ink">Ndrysho</summary>
                  <div className="max-w-sm [&>form]:mt-4">
                    <CategoryForm id={id} name={name} sortOrder={sortOrder} />
                  </div>
                </details>
              </li>
            ))}
          </ul>
        )}
        <Panel title="Kategori e re" className="[&>form]:mt-0">
          <CategoryForm sortOrder={nextOrder} />
          <p className="mt-4 text-sm text-muted">
            Një kategori me produkte nuk mund të fshihet derisa produktet të zhvendosen.
          </p>
        </Panel>
      </div>
    </>
  );
}
