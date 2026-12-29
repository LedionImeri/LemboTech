import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { AdminTitle, Panel } from "@/components/admin/admin-ui";
import { DeleteProduct } from "@/components/admin/delete-product";
import { ProductForm } from "@/components/admin/product-form";
import { getAdminCategories, getProductForEdit } from "@/server/admin/products";
import { requireAdmin } from "@/server/auth/session";

export const metadata: Metadata = { title: "Ndrysho produktin" };

export default async function EditProductPage({ params }: PageProps<"/admin/produktet/[id]">) {
  const { id } = await params;
  await requireAdmin(`/admin/produktet/${id}`);
  const [product, categories] = await Promise.all([
    z.uuid().safeParse(id).success ? getProductForEdit(id) : null,
    getAdminCategories(),
  ]);
  if (!product) notFound();

  return (
    <div className="mx-auto max-w-3xl">
      <AdminTitle title={product.values.name}>
        {product.values.isActive && (
          <Link href={`/produkt/${product.slug}`} className="text-sm underline underline-offset-4">
            Shiko në dyqan
          </Link>
        )}
      </AdminTitle>
      <Panel className="[&>form]:mt-0">
        <ProductForm
          key={product.id}
          categories={categories}
          product={{ id: product.id, stock: product.stock, values: product.values }}
        />
      </Panel>
      <Panel title="Fshirja" className="mt-6">
        {product.wasOrdered ? (
          <p className="text-sm text-muted">
            Ky produkt është porositur ({product.soldCount} copë të shitura) dhe nuk mund të fshihet,
            sepse porositë i referohen. Për ta hequr nga dyqani, hiq shenjën te “Shfaqe në dyqan”.
          </p>
        ) : (
          <DeleteProduct id={product.id} />
        )}
      </Panel>
    </div>
  );
}
