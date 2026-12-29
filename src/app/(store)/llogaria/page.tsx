import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { MarkNotificationsRead } from "@/components/account/account-forms";
import { LogoutButton } from "@/components/auth/logout-button";
import { OrderList } from "@/components/orders/order-list";
import { Container } from "@/components/ui/container";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate, formatDateTime } from "@/lib/format";
import { orderPath } from "@/lib/orders";
import { getNotifications } from "@/server/account/notifications";
import { requireUser } from "@/server/auth/session";
import { getOrders } from "@/server/orders/queries";

export const metadata: Metadata = { title: "Llogaria ime" };

export default function AccountPage() {
  return (
    <Container className="py-12 lg:py-16">
      <Suspense fallback={<Skeleton className="h-80" />}>
        <AccountOverview />
      </Suspense>
    </Container>
  );
}

async function AccountOverview() {
  const user = await requireUser("/llogaria");
  const [{ orders, total }, { latest, unread }] = await Promise.all([
    getOrders(user.id, 1, 3),
    getNotifications(user.id),
  ]);
  const details = [
    { label: "Emri", value: user.firstName },
    { label: "Mbiemri", value: user.lastName },
    { label: "Email", value: user.email },
    { label: "Telefoni", value: user.phone ?? "Nuk është dhënë" },
    { label: "Anëtar që nga", value: formatDate(user.createdAt) },
  ];

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-title font-semibold break-words">
          Përshëndetje, {user.firstName}
        </h1>
        <LogoutButton />
      </div>
      <section aria-labelledby="orders-title" className="mt-10 max-w-4xl">
        <div className="mb-4 flex items-baseline justify-between gap-4">
          <h2 id="orders-title" className="font-semibold">
            Porositë e fundit
          </h2>
          {total > 0 && (
            <Link
              href="/llogaria/porosite"
              className="text-sm font-medium underline underline-offset-4"
            >
              Shiko të gjitha ({total})
            </Link>
          )}
        </div>
        {total > 0 ? (
          <OrderList orders={orders} />
        ) : (
          <p className="text-sm text-muted">Ende nuk ke porosi.</p>
        )}
      </section>
      {latest.length > 0 && (
        <section aria-labelledby="notifications-title" className="mt-12 max-w-4xl">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
            <h2 id="notifications-title" className="font-semibold">
              Njoftimet{unread > 0 && ` (${unread} të reja)`}
            </h2>
            {unread > 0 && <MarkNotificationsRead />}
          </div>
          <ul className="divide-y divide-line rounded-card border border-line px-6 text-sm">
            {latest.map(({ id, title, message, readAt, createdAt, order }) => (
              <li key={id} className="py-4">
                <p className={readAt ? undefined : "font-semibold"}>
                  {title}
                  {!readAt && <span className="sr-only"> (e re)</span>}
                </p>
                <p className="mt-1">
                  {order ? (
                    <Link href={orderPath(order.orderNumber)} className="underline-offset-4 hover:underline">
                      {message}
                    </Link>
                  ) : (
                    message
                  )}
                </p>
                <p className="mt-1 text-muted">{formatDateTime(createdAt)}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
      <section aria-labelledby="details-title" className="mt-12 max-w-4xl rounded-card border border-line p-6 sm:p-8">
        <div className="flex items-baseline justify-between gap-4">
          <h2 id="details-title" className="font-semibold">
            Të dhënat personale
          </h2>
          <Link
            href="/llogaria/te-dhenat"
            className="text-sm font-medium underline underline-offset-4"
          >
            Ndrysho
          </Link>
        </div>
        <dl className="mt-6 grid gap-6 sm:grid-cols-2">
          {details.map(({ label, value }) => (
            <div key={label} className="min-w-0">
              <dt className="text-sm text-muted">{label}</dt>
              <dd className="mt-1 break-words">{value}</dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  );
}
