import type { Metadata } from "next";
import { Suspense } from "react";
import { LogoutButton } from "@/components/auth/logout-button";
import { Container } from "@/components/ui/container";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate } from "@/lib/format";
import { requireUser } from "@/server/auth/session";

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
  const details = [
    { label: "Emri", value: user.firstName },
    { label: "Mbiemri", value: user.lastName },
    { label: "Email", value: user.email },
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
      <section aria-labelledby="details-title" className="mt-10 max-w-2xl rounded-card border border-line p-6 sm:p-8">
        <h2 id="details-title" className="font-semibold">
          Të dhënat personale
        </h2>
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
