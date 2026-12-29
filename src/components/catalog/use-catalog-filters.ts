"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useOptimistic, useTransition } from "react";
import { catalogHref, parseCatalogFilters } from "@/lib/catalog";
import type { CatalogFilters } from "@/lib/catalog";

/**
 * The address bar is the single source of the filters, so a filtered view can be
 * shared, and the back button works. Controls respond before the page has loaded.
 */
export function useCatalogFilters() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [filters, setOptimistic] = useOptimistic(parseCatalogFilters(useSearchParams()));

  /** Applies changes and returns to the first page. */
  function update(changes: Partial<CatalogFilters>) {
    const next = { ...filters, ...changes, page: 1 };
    startTransition(() => {
      setOptimistic(next);
      router.push(catalogHref(next), { scroll: false });
    });
  }

  return { filters, update, isPending };
}
