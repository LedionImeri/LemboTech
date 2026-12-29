"use client";

import { SlidersHorizontal } from "lucide-react";
import { useId, useState, type FormEvent, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { parsePrice } from "@/lib/catalog";
import type { FilterOptions } from "@/server/catalog/queries";
import { useCatalogFilters } from "./use-catalog-filters";

function FilterGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="border-b border-line py-6 first:pt-0 last:border-0">
      <legend className="float-left mb-3 w-full text-sm font-semibold">{title}</legend>
      <div className="clear-both">{children}</div>
    </fieldset>
  );
}

type ChoiceProps = {
  type: "checkbox" | "radio";
  name: string;
  label: string;
  count?: number;
  checked: boolean;
  onChange: () => void;
};

function Choice({ type, name, label, count, checked, onChange }: ChoiceProps) {
  return (
    <label className="flex min-h-9 cursor-pointer items-center gap-3 text-sm">
      <input
        type={type}
        name={name}
        checked={checked}
        onChange={onChange}
        className="size-4 shrink-0 accent-ink"
      />
      <span className={cn("flex-1", checked && "font-medium")}>{label}</span>
      {count !== undefined && (
        <span className="text-xs text-muted tabular-nums">{count}</span>
      )}
    </label>
  );
}

/** Brands of the chosen category, or of the whole shop with their counts added up. */
function brandsFor(options: FilterOptions, category: string | null) {
  const counts = new Map<string, number>();
  for (const option of options) {
    if (category && option.slug !== category) continue;
    for (const { name, count } of option.brands) {
      counts.set(name, (counts.get(name) ?? 0) + count);
    }
  }
  return [...counts].sort(([a], [b]) => a.localeCompare(b));
}

export function FilterPanel({ options }: { options: FilterOptions }) {
  const { filters, update } = useCatalogFilters();
  const [isOpen, setIsOpen] = useState(false);
  const panelId = useId();
  const priceErrorId = useId();
  const [priceError, setPriceError] = useState(false);

  const brands = brandsFor(options, filters.category);
  const activeCount =
    filters.brands.length +
    [
      filters.category,
      filters.minPrice !== null || filters.maxPrice !== null,
      filters.inStock,
      filters.onSale,
    ].filter(Boolean).length;

  function toggleBrand(brand: string) {
    const isChosen = filters.brands.includes(brand);
    update({
      brands: isChosen
        ? filters.brands.filter((other) => other !== brand)
        : [...filters.brands, brand],
    });
  }

  // Brands of one category may not exist in another.
  const chooseCategory = (category: string | null) => update({ category, brands: [] });

  function applyPrice(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const [from, to] = ["nga", "deri"].map((name) => String(data.get(name)).trim());
    const [minPrice, maxPrice] = [parsePrice(from), parsePrice(to)];

    const isInvalid = (from && minPrice === null) || (to && maxPrice === null);
    setPriceError(Boolean(isInvalid));
    if (isInvalid) return;

    const isReversed = minPrice !== null && maxPrice !== null && minPrice > maxPrice;
    update(
      isReversed ? { minPrice: maxPrice, maxPrice: minPrice } : { minPrice, maxPrice },
    );
  }

  const priceFields = [
    { name: "nga", label: "Nga", value: filters.minPrice },
    { name: "deri", label: "Deri", value: filters.maxPrice },
  ];

  return (
    <div>
      <Button
        variant="secondary"
        className="w-full lg:hidden"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={() => setIsOpen(!isOpen)}
      >
        <SlidersHorizontal aria-hidden className="size-4" />
        {isOpen ? "Mbyll filtrat" : "Filtrat"}
        {activeCount > 0 && ` (${activeCount})`}
      </Button>

      <div id={panelId} className={cn("mt-6 lg:mt-0 lg:block", !isOpen && "hidden")}>
        <FilterGroup title="Kategoria">
          <Choice
            type="radio"
            name="kategoria"
            label="Të gjitha"
            checked={filters.category === null}
            onChange={() => chooseCategory(null)}
          />
          {options.map(({ name, slug }) => (
            <Choice
              key={slug}
              type="radio"
              name="kategoria"
              label={name}
              checked={filters.category === slug}
              onChange={() => chooseCategory(slug)}
            />
          ))}
        </FilterGroup>

        <FilterGroup title="Disponueshmëria">
          <Choice
            type="checkbox"
            name="stok"
            label="Vetëm me stok demo"
            checked={filters.inStock}
            onChange={() => update({ inStock: !filters.inStock })}
          />
          <Choice
            type="checkbox"
            name="oferta"
            label="Vetëm me zbritje"
            checked={filters.onSale}
            onChange={() => update({ onSale: !filters.onSale })}
          />
        </FilterGroup>

        <FilterGroup title="Çmimi (€)">
          <form
            // A new key refreshes the fields when the price changes elsewhere.
            key={`${filters.minPrice}-${filters.maxPrice}`}
            onSubmit={applyPrice}
            className="flex items-end gap-2"
          >
            {priceFields.map(({ name, label, value }) => (
              <label key={name} className="min-w-0 flex-1 text-xs text-muted">
                {label}
                <input
                  name={name}
                  inputMode="decimal"
                  autoComplete="off"
                  defaultValue={value ?? ""}
                  aria-invalid={priceError || undefined}
                  aria-describedby={priceError ? priceErrorId : undefined}
                  className="mt-1 h-10 w-full rounded-control border border-line px-3 text-base text-ink hover:border-muted focus:border-ink focus:outline-none sm:text-sm"
                />
              </label>
            ))}
            <Button type="submit" variant="secondary" className="h-10 px-4">
              Apliko
            </Button>
          </form>
          {priceError && (
            <p id={priceErrorId} role="alert" className="mt-2 text-xs text-danger">
              Shkruaj vetëm numra, p.sh. 250 ose 99,90.
            </p>
          )}
        </FilterGroup>

        {brands.length > 0 && (
          <FilterGroup title="Marka">
            {brands.map(([brand, count]) => (
              <Choice
                key={brand}
                type="checkbox"
                name="marka"
                label={brand}
                count={count}
                checked={filters.brands.includes(brand)}
                onChange={() => toggleBrand(brand)}
              />
            ))}
          </FilterGroup>
        )}
      </div>
    </div>
  );
}
