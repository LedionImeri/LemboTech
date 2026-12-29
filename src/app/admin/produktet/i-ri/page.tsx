import type { Metadata } from "next";
import { AdminTitle, Panel } from "@/components/admin/admin-ui";
import { ProductForm } from "@/components/admin/product-form";
import { getAdminCategories } from "@/server/admin/products";
import { requireAdmin } from "@/server/auth/session";

export const metadata: Metadata = { title: "Produkt i ri" };

export default async function NewProductPage() {
  await requireAdmin("/admin/produktet/i-ri");
  const categories = await getAdminCategories();

  return (
    <div className="mx-auto max-w-3xl">
      <AdminTitle title="Produkt i ri" />
      <Panel className="[&>form]:mt-0">
        <ProductForm categories={categories} />
      </Panel>
    </div>
  );
}
