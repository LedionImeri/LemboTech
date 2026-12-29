import { describe, expect, it } from "vitest";
import {
  catalogHref,
  discountPercent,
  emptyFilters,
  pageWindow,
  parseCatalogFilters,
  toCategoryTerm,
  toURLSearchParams,
} from "./catalog";

const parse = (query: string) => parseCatalogFilters(new URLSearchParams(query));

describe("parseCatalogFilters", () => {
  it("returns defaults for an empty address", () => {
    expect(parse("")).toEqual(emptyFilters);
  });

  it("reads every filter", () => {
    expect(
      parse(
        "kerko=+mac++book&kategoria=laptope&marka=Apple&marka=HP&marka=HP&nga=100&deri=1299,50&stok=1&oferta=1&rendit=cmimi-rrites&faqja=3",
      ),
    ).toEqual({
      search: "mac book",
      category: "laptope",
      brands: ["Apple", "HP"],
      minPrice: 100,
      maxPrice: 1299.5,
      inStock: true,
      onSale: true,
      sort: "cmimi-rrites",
      page: 3,
    });
  });

  it("ignores values that make no sense", () => {
    expect(
      parse("nga=-5&deri=abc&rendit=constructor&faqja=0&stok=po&marka=+"),
    ).toEqual(emptyFilters);
    expect(parse("faqja=1e9").page).toBe(1);
    expect(parse("nga=99999999999999").minPrice).toBe(99_999_999);
  });

  it("removes null characters, which the database refuses", () => {
    expect(parse("kerko=mac%00book&kategoria=%00&marka=%00&marka=JBL%00")).toEqual({
      ...emptyFilters,
      search: "macbook",
      brands: ["JBL"],
    });
  });

  it("swaps a reversed price range", () => {
    expect(parse("nga=500&deri=100")).toMatchObject({ minPrice: 100, maxPrice: 500 });
  });
});

describe("catalogHref", () => {
  it("leaves out defaults", () => {
    expect(catalogHref({})).toBe("/produktet");
    expect(catalogHref({ category: "kufje", page: 1 })).toBe("/produktet?kategoria=kufje");
  });

  it("round-trips through the parser", () => {
    const filters = {
      ...emptyFilters,
      search: "50% & më",
      brands: ["Bang & Olufsen", "JBL"],
      minPrice: 0,
      page: 2,
    };
    expect(parse(catalogHref(filters).split("?")[1])).toEqual(filters);
  });
});

it("toURLSearchParams keeps repeated values", () => {
  const params = toURLSearchParams({ marka: ["HP", "JBL"], kerko: "x", nga: undefined });
  expect(params.toString()).toBe("marka=HP&marka=JBL&kerko=x");
});

it.each([
  [1, 1, [1]],
  [1, 3, [1, 2, 3]],
  [1, 9, [1, 2, null, 9]],
  [3, 9, [1, 2, 3, 4, null, 9]],
  [5, 9, [1, null, 4, 5, 6, null, 9]],
  [9, 9, [1, null, 8, 9]],
])("pageWindow(%i, %i)", (current, total, expected) => {
  expect(pageWindow(current, total)).toEqual(expected);
});

it("discountPercent never overstates the discount", () => {
  expect(discountPercent("80.00", "100.00")).toBe(20);
  expect(discountPercent("66.67", "100.00")).toBe(33);
  expect(discountPercent("99.90", "100.00")).toBeNull();
  expect(discountPercent("80.00", null)).toBeNull();
});

it.each([
  ["Tastierë", "tastiera"],
  ["LAPTOPË", "laptope"],
  ["laptop", "laptope"],
  ["telefon", "telefona"],
  ["kufja", "kufje"],
  ["komponentë", "komponente-pc"],
])("the search %s matches the category slug %s", (word, slug) => {
  expect(slug).toContain(toCategoryTerm(word));
});
