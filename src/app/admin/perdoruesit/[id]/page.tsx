import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { z } from "zod";
import { AdminTitle, NoResults, Panel } from "@/components/admin/admin-ui";
import { CustomerAccess } from "@/components/admin/customer-access";
import { OrdersTable } from "@/components/admin/orders-table";
import { Pagination } from "@/components/ui/pagination";
import { listHref, readListParams } from "@/lib/admin-params";
import { formatDate, formatPrice } from "@/lib/format";
import { getAdminOrders } from "@/server/admin/orders";
import { getAdminUser } from "@/server/admin/users";
import { requireAdmin } from "@/server/auth/session";

export const metadata: Metadata = { title: "Përdoruesi" };

type UserPageProps = PageProps<"/admin/perdoruesit/[id]">;

export default async function AdminUserPage({ params, searchParams }: UserPageProps) {
  const { id } = await params;
  const path = `/admin/perdoruesit/${id}`;
  await requireAdmin(path);
  const user = z.uuid().safeParse(id).success ? await getAdminUser(id) : null;
  if (!user) notFound();

  const orders = await getAdminOrders({
    search: "",
    status: null,
    userId: id,
    page: readListParams(await searchParams).page,
  });
  const details = [
    { label: "Email", value: user.email },
    { label: "Telefoni", value: user.phone ?? "Nuk është dhënë" },
    { label: "Roli", value: user.role === "ADMIN" ? "Administrator" : "Klient" },
    { label: "Regjistruar më", value: formatDate(user.createdAt) },
    { label: "Porosi", value: user._count.orders },
    { label: "Blerje demo", value: formatPrice(user.spent) },
  ];

  return (
    <>
      <AdminTitle title={`${user.firstName} ${user.lastName}`} />
      <div className="grid items-start gap-6 lg:grid-cols-[2fr_1fr]">
        <Panel title="Të dhënat">
          <dl className="grid gap-5 text-sm sm:grid-cols-2">
            {details.map(({ label, value }) => (
              <div key={label} className="min-w-0">
                <dt className="text-muted">{label}</dt>
                <dd className="mt-1 break-words">{value}</dd>
              </div>
            ))}
          </dl>
        </Panel>
        <Panel title="Qasja">
          {user.role === "ADMIN" ? (
            <p className="text-sm text-muted">Llogaritë e administratorëve nuk ndryshohen këtu.</p>
          ) : (
            <CustomerAccess id={user.id} isActive={user.isActive} />
          )}
        </Panel>
      </div>
      <h2 className="mt-10 mb-4 font-semibold">Porositë</h2>
      {orders.rows.length === 0 ? (
        <NoResults>Ky përdorues nuk ka porosi.</NoResults>
      ) : (
        <OrdersTable orders={orders.rows} />
      )}
      <Pagination
        label="Faqet e porosive"
        href={(target) => listHref(path, {}, target)}
        page={orders.page}
        pageCount={orders.pageCount}
      />
    </>
  );
}
