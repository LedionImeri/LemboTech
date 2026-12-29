import { Suspense } from "react";
import { Container } from "@/components/ui/container";
import { Skeleton } from "@/components/ui/skeleton";
import { site } from "@/config/site";
import { AccountMenu } from "./account-menu";
import { Wordmark } from "./wordmark";

export function SiteHeader() {
  return (
    <>
      <p className="bg-mist px-4 py-2 text-center text-xs text-muted">
        {site.demoNotice}
      </p>
      <header className="sticky top-0 z-40 border-b border-line bg-paper">
        <Container className="flex h-16 items-center justify-between gap-4">
          <Wordmark />
          <Suspense fallback={<Skeleton className="h-10 w-32" />}>
            <AccountMenu />
          </Suspense>
        </Container>
      </header>
    </>
  );
}
