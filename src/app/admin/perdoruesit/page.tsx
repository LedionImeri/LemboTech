import type { Metadata } from "next";
import Link from "next/link";
import { AdminSearch, AdminTable, AdminTitle, NoResults, rowLink } from "@/components/admin/admin-ui";
import { Pagination } from "@/components/ui/pagination";
import { listHref, readListParams } from "@/lib/admin-params";
import { formatDate } from "@/lib/format";
import { getAdminUsers } from "@/server/admin/users";
import { requireAdmin } from "@/server/auth/session";

export const metadata: Metadata = { title: "Përdoruesit" };

const PATH = "/admin/perdoruesit";

export default async function AdminUsersPage({ searchParams }: PageProps<"/admin/perdoruesit">) {
  await requireAdmin(PATH);
  const params = readListParams(await searchParams);
  const { rows, total, page, pageCount } = await getAdminUsers(params);

  return (
    <>
      <AdminTitle title="Përdoruesit">
        <p className="text-sm text-muted">{total} gjithsej</p>
      </AdminTitle>
      <AdminSearch action={PATH} placeholder="Emri ose email-i" search={params.search} />
      {rows.length === 0 ? (
        <NoResults>Nuk u gjet asnjë përdorues.</NoResults>
      ) : (
        <AdminTable headings={["Përdoruesi", "Roli", "Regjistruar", "Porosi", "Llogaria"]}>
          {rows.map((user) => (
            <tr key={user.id}>
              <td>
                <Link href={`${PATH}/${user.id}`} className={rowLink}>
                  {user.firstName} {user.lastName}
                </Link>
                <p className="text-muted">{user.email}</p>
              </td>
              <td>{user.role === "ADMIN" ? "Administrator" : "Klient"}</td>
              <td className="whitespace-nowrap text-muted">{formatDate(user.createdAt)}</td>
              <td className="tabular-nums">{user._count.orders}</td>
              <td className={user.isActive ? "" : "text-danger"}>
                {user.isActive ? "Aktive" : "Çaktivizuar"}
              </td>
            </tr>
          ))}
        </AdminTable>
      )}
      <Pagination
        label="Faqet e përdoruesve"
        href={(target) => listHref(PATH, { kerko: params.search }, target)}
        page={page}
        pageCount={pageCount}
      />
    </>
  );
}
