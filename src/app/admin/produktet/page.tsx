import type { Metadata } from "next";
import Link from "next/link";
import { AdminSearch, AdminTable, AdminTitle, NoResults, rowLink } from "@/components/admin/admin-ui";
import { ProductImage } from "@/components/catalog/product-image";
import { ButtonLink } from "@/components/ui/button";
import { Pagination } from "@/components/ui/pagination";
import { listHref, readListParams } from "@/lib/admin-params";
import { formatPrice } from "@/lib/format";
import { LOW_STOCK, getAdminCategories, getAdminProducts, productStates } from "@/server/admin/products";
import type { ProductState } from "@/server/admin/products";
import { requireAdmin } from "@/server/auth/session";

export const metadata: Metadata = { title: "Produktet" };

const PATH = "/admin/produktet";

export default async function AdminProductsPage({ searchParams }: PageProps<"/admin/produktet">) {
  await requireAdmin(PATH);
  const params = readListParams(await searchParams);
  const { search } = params;
  const category = params.choice("kategoria");
  const requested = params.choice("gjendja");
  const state = Object.hasOwn(productStates, requested) ? (requested as ProductState) : null;
  const [{ rows, total, page, pageCount }, categories] = await Promise.all([
    getAdminProducts({ search, category, state, page: params.page }),
    getAdminCategories(),
  ]);

  return (
    <>
      <AdminTitle title="Produktet">
        <ButtonLink href={`${PATH}/i-ri`}>Shto produkt</ButtonLink>
      </AdminTitle>
      <AdminSearch
        action={PATH}
        placeholder="Emri ose marka"
        search={search}
        choices={[
          {
            name: "kategoria",
            label: "Kategoria",
            value: category,
            options: categories.map(({ slug, name }) => ({ value: slug, label: name })),
          },
          {
            name: "gjendja",
            label: "Gjendja",
            value: state ?? "",
            options: Object.entries(productStates).map(([value, label]) => ({ value, label })),
          },
        ]}
      />
      <p className="mb-4 text-sm text-muted">
        {total} {total === 1 ? "produkt" : "produkte"}
      </p>
      {rows.length === 0 ? (
        <NoResults>Nuk u gjet asnjë produkt.</NoResults>
      ) : (
        <AdminTable headings={["Produkti", "Kategoria", "Çmimi demo", "Stoku demo", "Gjendja"]}>
          {rows.map((product) => (
            <tr key={product.id}>
              <td>
                <div className="flex items-center gap-4">
                  <div className="relative aspect-4/3 w-16 shrink-0 overflow-hidden rounded-control bg-mist">
                    <ProductImage src={product.image} sizes="64px" />
                  </div>
                  <div className="min-w-0">
                    <Link href={`${PATH}/${product.id}`} className={rowLink}>
                      {product.name}
                    </Link>
                    <p className="text-muted">{product.brand}</p>
                  </div>
                </div>
              </td>
              <td className="whitespace-nowrap">{product.category}</td>
              <td className="whitespace-nowrap tabular-nums">{formatPrice(product.price)}</td>
              <td className={product.stock <= LOW_STOCK ? "text-danger tabular-nums" : "tabular-nums"}>
                {product.stock}
              </td>
              <td className={product.isActive ? "" : "text-muted"}>
                {product.isActive ? "Aktiv" : "I fshehur"}
              </td>
            </tr>
          ))}
        </AdminTable>
      )}
      <Pagination
        label="Faqet e produkteve"
        href={(target) =>
          listHref(PATH, { kerko: search, kategoria: category, gjendja: state ?? "" }, target)
        }
        page={page}
        pageCount={pageCount}
      />
    </>
  );
}
