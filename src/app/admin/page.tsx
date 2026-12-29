import { requireAdmin } from "@/server/auth/session";
import { db } from "@/server/db";

export default async function AdminPage() {
  const admin = await requireAdmin();
  const customers = await db.user.count({ where: { role: "CUSTOMER" } });

  return (
    <>
      <h1 className="text-title font-semibold">Paneli i administrimit</h1>
      <p className="mt-2 break-words text-muted">Ke hyrë si {admin.email}.</p>
      <dl className="mt-8 max-w-xs rounded-card border border-line bg-paper p-6">
        <dt className="text-sm text-muted">Klientë të regjistruar</dt>
        <dd className="mt-2 text-3xl font-semibold tabular-nums">{customers}</dd>
      </dl>
    </>
  );
}
