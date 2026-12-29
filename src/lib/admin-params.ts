type SearchParams = Record<string, string | string[] | undefined>;

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

/** Reads the search text, the page and any other filters of an admin list. */
export function readListParams(params: SearchParams) {
  const page = first(params.faqja) ?? "";
  return {
    search: (first(params.kerko) ?? "").trim().replace(/\s+/g, " ").replace(/\0/g, "").slice(0, 80),
    page: /^[1-9]\d{0,4}$/.test(page) ? Number(page) : 1,
    choice: (name: string) => (first(params[name]) ?? "").replace(/\0/g, "").slice(0, 100),
  };
}

/** The address of one page of a list. Empty filters are left out. */
export function listHref(path: string, filters: Record<string, string>, page: number) {
  const query = new URLSearchParams(Object.entries(filters).filter(([, value]) => value));
  if (page > 1) query.set("faqja", String(page));
  return query.size > 0 ? `${path}?${query}` : path;
}
