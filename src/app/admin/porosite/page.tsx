import type { Metadata } from "next";
import { AdminSearch, AdminTitle, NoResults } from "@/components/admin/admin-ui";
import { OrdersTable } from "@/components/admin/orders-table";
import { Pagination } from "@/components/ui/pagination";
import { OrderStatus } from "@/generated/prisma/enums";
import { listHref, readListParams } from "@/lib/admin-params";
import { orderStatusLabels } from "@/lib/orders";
import { getAdminOrders } from "@/server/admin/orders";
import { requireAdmin } from "@/server/auth/session";

export const metadata: Metadata = { title: "Porositë" };

const PATH = "/admin/porosite";

export default async function AdminOrdersPage({ searchParams }: PageProps<"/admin/porosite">) {
  await requireAdmin(PATH);
  const params = readListParams(await searchParams);
  const status = Object.values(OrderStatus).find((value) => value === params.choice("statusi")) ?? null;
  const { search } = params;
  const { rows, total, page, pageCount } = await getAdminOrders({ ...params, status });

  return (
    <>
      <AdminTitle title="Porositë">
        <p className="text-sm text-muted">{total} gjithsej</p>
      </AdminTitle>
      <AdminSearch
        action={PATH}
        placeholder="Numri, emri ose email-i"
        search={search}
        choices={[
          {
            name: "statusi",
            label: "Statusi",
            value: status ?? "",
            options: Object.values(OrderStatus).map((value) => ({ value, label: orderStatusLabels[value] })),
          },
        ]}
      />
      {rows.length === 0 ? <NoResults>Nuk u gjet asnjë porosi.</NoResults> : <OrdersTable orders={rows} />}
      <Pagination
        label="Faqet e porosive"
        href={(target) => listHref(PATH, { kerko: search, statusi: status ?? "" }, target)}
        page={page}
        pageCount={pageCount}
      />
    </>
  );
}
