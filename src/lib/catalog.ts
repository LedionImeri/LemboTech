export const PAGE_SIZE = 12;

export const sortOptions = {
  popullariteti: "Më të kërkuarat",
  "te-rejat": "Më të rejat",
  "cmimi-rrites": "Çmimi: nga më i ulëti",
  "cmimi-zbrites": "Çmimi: nga më i larti",
} as const;

export type CatalogSort = keyof typeof sortOptions;
export const DEFAULT_SORT: CatalogSort = "popullariteti";

export type CatalogFilters = {
  search: string;
  category: string | null;
  brands: string[];
  minPrice: number | null;
  maxPrice: number | null;
  inStock: boolean;
  onSale: boolean;
  sort: CatalogSort;
  page: number;
};

export const emptyFilters: CatalogFilters = {
  search: "",
  category: null,
  brands: [],
  minPrice: null,
  maxPrice: null,
  inStock: false,
  onSale: false,
  sort: DEFAULT_SORT,
  page: 1,
};

// The largest price the database column can hold.
const MAX_PRICE = 99_999_999;

/** Accepts "1299", "1299.50" and "1299,50". Anything else counts as not set. */
export function parsePrice(value: string | null | undefined) {
  const text = value?.trim().replace(",", ".");
  if (!text || !/^\d+(\.\d{1,2})?$/.test(text)) return null;
  return Math.min(Number(text), MAX_PRICE);
}

/** Text from the address bar. PostgreSQL refuses the null character ("%00"). */
const toText = (value: string | null) => (value ?? "").replaceAll("\0", "").trim();

/** Reads filters from the address bar. Unusable values are ignored, never an error. */
export function parseCatalogFilters(params: URLSearchParams): CatalogFilters {
  let minPrice = parsePrice(params.get("nga"));
  let maxPrice = parsePrice(params.get("deri"));
  if (minPrice !== null && maxPrice !== null && minPrice > maxPrice) {
    [minPrice, maxPrice] = [maxPrice, minPrice];
  }

  const sort = params.get("rendit") ?? "";
  const page = params.get("faqja") ?? "";
  const brands = params
    .getAll("marka")
    .map(toText)
    .filter(Boolean);

  return {
    search: toText(params.get("kerko")).replace(/\s+/g, " ").slice(0, 80),
    category: toText(params.get("kategoria")) || null,
    brands: [...new Set(brands)].slice(0, 30),
    minPrice,
    maxPrice,
    inStock: params.get("stok") === "1",
    onSale: params.get("oferta") === "1",
    sort: Object.hasOwn(sortOptions, sort) ? (sort as CatalogSort) : DEFAULT_SORT,
    page: /^[1-9]\d{0,4}$/.test(page) ? Number(page) : 1,
  };
}

/** The address of a catalog view. Leaves out everything that has its default value. */
export function catalogHref(filters: Partial<CatalogFilters>) {
  const f = { ...emptyFilters, ...filters };
  const params = new URLSearchParams();
  if (f.search) params.set("kerko", f.search);
  if (f.category) params.set("kategoria", f.category);
  for (const brand of f.brands) params.append("marka", brand);
  if (f.minPrice !== null) params.set("nga", String(f.minPrice));
  if (f.maxPrice !== null) params.set("deri", String(f.maxPrice));
  if (f.inStock) params.set("stok", "1");
  if (f.onSale) params.set("oferta", "1");
  if (f.sort !== DEFAULT_SORT) params.set("rendit", f.sort);
  if (f.page > 1) params.set("faqja", String(f.page));

  const query = params.toString();
  return query ? `/produktet?${query}` : "/produktet";
}

/** Turns the page's `searchParams` object into the form the parser reads. */
export function toURLSearchParams(
  input: Record<string, string | string[] | undefined>,
) {
  const params = new URLSearchParams();
  for (const [name, value] of Object.entries(input)) {
    for (const item of [value ?? []].flat()) params.append(name, item);
  }
  return params;
}

/** Page numbers to show, with null for a gap: [1, null, 4, 5, 6, null, 9] */
export function pageWindow(current: number, total: number) {
  const shown = [1, current - 1, current, current + 1, total]
    .filter((page) => page >= 1 && page <= total)
    .filter((page, index, all) => all.indexOf(page) === index);

  return shown.flatMap((page, index) => {
    const gap = page - (shown[index - 1] ?? 0);
    if (gap === 2) return [page - 1, page]; // No point hiding a single page.
    return gap > 2 ? [null, page] : [page];
  });
}

/** Whole percent saved, or null when there is no visible discount. */
export function discountPercent(price: string, oldPrice: string | null) {
  if (oldPrice === null) return null;
  // Whole cents, because 1 - 80 / 100 is slightly less than 0.2 in floating point.
  const [now, before] = [price, oldPrice].map((amount) => Math.round(Number(amount) * 100));
  const percent = Math.floor(((before - now) * 100) / before);
  return percent > 0 ? percent : null;
}

/**
 * Prepares a searched word for comparison with category slugs, which have no accents.
 * Longer words lose a final vowel, so the singular "tastierë" finds "Tastiera".
 */
export function toCategoryTerm(word: string) {
  const plain = word.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
  return plain.length >= 5 ? plain.replace(/[ae]$/, "") : plain;
}
