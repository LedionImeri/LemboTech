"use client";

import { ChevronDown } from "lucide-react";
import { sortOptions, type CatalogSort } from "@/lib/catalog";
import { useCatalogFilters } from "./use-catalog-filters";

export function SortSelect() {
  const { filters, update } = useCatalogFilters();

  return (
    <label className="relative flex items-center gap-2 text-sm">
      <span className="hidden text-muted sm:inline">Rendit sipas</span>
      <span className="sr-only sm:hidden">Rendit sipas</span>
      <select
        value={filters.sort}
        onChange={(event) => update({ sort: event.target.value as CatalogSort })}
        className="h-11 cursor-pointer appearance-none rounded-full border border-line bg-paper pr-10 pl-4 text-base transition-colors hover:border-ink sm:text-sm"
      >
        {Object.entries(sortOptions).map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </select>
      <ChevronDown aria-hidden className="pointer-events-none absolute right-4 size-4" />
    </label>
  );
}
