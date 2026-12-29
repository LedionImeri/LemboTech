"use client";

import { Search } from "lucide-react";
import Form from "next/form";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

function SearchField({ search }: { search: string }) {
  return (
    <Form action="/produktet" role="search" className="relative">
      <Search
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted"
      />
      <input
        // A new key shows the current search after navigation.
        key={search}
        type="search"
        name="kerko"
        defaultValue={search}
        maxLength={80}
        aria-label="Kërko produkte"
        placeholder="Kërko produkte"
        enterKeyHint="search"
        className="h-11 w-full rounded-full border border-transparent bg-mist pr-4 pl-11 text-base transition-colors placeholder:text-muted hover:border-line focus:border-ink focus:bg-paper focus:outline-none sm:text-sm"
      />
    </Form>
  );
}

function CurrentSearch() {
  return <SearchField search={useSearchParams().get("kerko") ?? ""} />;
}

export function SearchForm() {
  return (
    <Suspense fallback={<SearchField search="" />}>
      <CurrentSearch />
    </Suspense>
  );
}
