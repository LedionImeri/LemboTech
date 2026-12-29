import { Suspense } from "react";
import { Container } from "@/components/ui/container";
import { Skeleton } from "@/components/ui/skeleton";
import { site } from "@/config/site";
import { AccountMenu } from "./account-menu";
import { CartLink, CurrentCartLink } from "./cart-link";
import { CategoryStrip } from "./category-strip";
import { SearchForm } from "./search-form";
import { Wordmark } from "./wordmark";

export function SiteHeader() {
  return (
    <>
      <p className="bg-mist px-4 py-2 text-center text-xs text-muted">
        {site.demoNotice}
      </p>
      <header className="sticky top-0 z-40 border-b border-line bg-paper">
        <Container className="grid grid-cols-[auto_1fr] items-center gap-x-4 py-2.5 md:grid-cols-[1fr_minmax(0,26rem)_1fr] md:gap-x-8">
          <Wordmark />
          <div className="flex items-center justify-end gap-4 md:order-last sm:gap-6">
            <Suspense fallback={<Skeleton className="h-11 w-32" />}>
              <AccountMenu />
            </Suspense>
            <Suspense fallback={<CartLink />}>
              <CurrentCartLink />
            </Suspense>
          </div>
          <div className="col-span-2 mt-2 md:col-span-1 md:mt-0">
            <SearchForm />
          </div>
        </Container>
      </header>
      <CategoryStrip />
    </>
  );
}
