import type { Metadata } from "next";
import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { LogoutButton } from "@/components/auth/logout-button";
import { NavTabs } from "@/components/layout/nav-tabs";
import { Wordmark } from "@/components/layout/wordmark";
import { Container } from "@/components/ui/container";
import { Skeleton } from "@/components/ui/skeleton";
import { requireAdmin } from "@/server/auth/session";

export const metadata: Metadata = {
  title: { default: "Administrimi", template: "%s | Administrimi" },
  robots: { index: false },
};

const sections = [
  { name: "Përmbledhje", href: "/admin" },
  { name: "Porositë", href: "/admin/porosite" },
  { name: "Produktet", href: "/admin/produktet" },
  { name: "Kategoritë", href: "/admin/kategorite" },
  { name: "Përdoruesit", href: "/admin/perdoruesit" },
];

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <Container className="py-16">
          <Skeleton className="h-96" />
        </Container>
      }
    >
      <AdminFrame>{children}</AdminFrame>
    </Suspense>
  );
}

/** Keeps the frame hidden from others. Each page still calls `requireAdmin` itself. */
async function AdminFrame({ children }: { children: ReactNode }) {
  await requireAdmin();

  return (
    <div className="min-h-dvh bg-mist">
      <header className="border-b border-line bg-paper">
        <Container className="flex h-16 items-center justify-between gap-4">
          <div className="flex items-baseline gap-3">
            <Wordmark />
            <span className="hidden text-sm text-muted sm:inline">Administrimi</span>
          </div>
          <div className="flex items-center gap-4 sm:gap-6">
            <Link href="/" className="text-sm font-medium hover:text-muted">
              Shiko dyqanin
            </Link>
            <LogoutButton />
          </div>
        </Container>
        <Container>
          <NavTabs label="Administrimi" items={sections} />
        </Container>
      </header>
      <main>
        <Container className="py-10">{children}</Container>
      </main>
    </div>
  );
}
