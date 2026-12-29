import Link from "next/link";
import { AdminTitle, Panel, rowLink } from "@/components/admin/admin-ui";
import { OrdersTable } from "@/components/admin/orders-table";
import { SalesChart } from "@/components/admin/sales-chart";
import { formatPrice } from "@/lib/format";
import { CHART_DAYS, getOverview } from "@/server/admin/stats";
import { requireAdmin } from "@/server/auth/session";

export default async function AdminPage() {
  await requireAdmin();
  const data = await getOverview();
  const tiles = [
    { label: "Shitjet demo", value: formatPrice(data.sales), href: "/admin/porosite" },
    { label: "Porosi", value: data.orders, note: `${data.pending} në pritje`, href: "/admin/porosite" },
    { label: "Klientë", value: data.customers, href: "/admin/perdoruesit" },
    { label: "Produkte aktive", value: data.products, href: "/admin/produktet?gjendja=aktive" },
  ];
  const topTotal = data.topProducts[0]?.total ?? 0;

  return (
    <>
      <AdminTitle title="Përmbledhje" />
      <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {tiles.map(({ label, value, note, href }) => (
          <div key={label} className="relative rounded-card border border-line bg-paper p-5 hover:border-muted">
            <dt className="text-sm text-muted">
              <Link href={href} className="after:absolute after:inset-0 after:rounded-card">
                {label}
              </Link>
            </dt>
            <dd className="mt-2 text-xl font-semibold tabular-nums sm:text-2xl">{value}</dd>
            {note && <dd className="mt-1 text-sm text-muted">{note}</dd>}
          </div>
        ))}
      </dl>
      <p className="mt-3 text-sm text-muted">Porositë e anuluara nuk llogariten te shitjet.</p>

      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[2fr_1fr]">
        <Panel title={`Shitjet demo, ${CHART_DAYS} ditët e fundit`}>
          <SalesChart days={data.dailySales} />
        </Panel>
        <div className="grid min-w-0 gap-6">
          <Panel title="Produktet më të shitura">
            {data.topProducts.length === 0 ? (
              <p className="text-sm text-muted">Ende nuk ka shitje demo.</p>
            ) : (
              <ol className="space-y-4 text-sm">
                {data.topProducts.map(({ name, total, quantity }) => (
                  <li key={name}>
                    <div className="flex justify-between gap-4">
                      <span className="min-w-0 truncate" title={name}>{name}</span>
                      <span className="shrink-0 font-medium tabular-nums">{formatPrice(total)}</span>
                    </div>
                    <div aria-hidden className="mt-1.5 h-2">
                      <div className="h-full rounded-r-sm bg-ink" style={{ width: `${(total / topTotal) * 100}%` }} />
                    </div>
                    <p className="mt-1 text-xs text-muted">
                      {quantity} copë
                    </p>
                  </li>
                ))}
              </ol>
            )}
          </Panel>
          <Panel title="Stok i ulët">
            {data.lowStock.length === 0 ? (
              <p className="text-sm text-muted">Të gjitha produktet kanë stok.</p>
            ) : (
              <>
                <ul className="divide-y divide-line text-sm">
                  {data.lowStock.map(({ id, name, stock }) => (
                    <li key={id} className="flex justify-between gap-4 py-2.5 first:pt-0">
                      <Link href={`/admin/produktet/${id}`} className={`min-w-0 truncate ${rowLink}`}>
                        {name}
                      </Link>
                      <span className={stock === 0 ? "shrink-0 text-danger" : "shrink-0 text-muted"}>
                        {stock === 0 ? "Pa stok" : `${stock} copë`}
                      </span>
                    </li>
                  ))}
                </ul>
                <Link href="/admin/produktet?gjendja=stok-i-ulet" className="mt-3 inline-block text-sm underline underline-offset-4">
                  Shiko të gjitha
                </Link>
              </>
            )}
          </Panel>
        </div>
      </div>

      <h2 className="mt-10 mb-4 font-semibold">Porositë e fundit</h2>
      {data.recentOrders.length === 0 ? (
        <p className="text-sm text-muted">Ende nuk ka porosi.</p>
      ) : (
        <OrdersTable orders={data.recentOrders} />
      )}
    </>
  );
}
