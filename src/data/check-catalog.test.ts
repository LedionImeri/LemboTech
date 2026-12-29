import { expect, it } from "vitest";
import { seedProducts } from "./catalog";
import { findCatalogProblems } from "./check-catalog";

it("every demo product has its own photo, a full credit and valid data", () => {
  expect(findCatalogProblems()).toEqual([]);
});

it("covers all planned brands", () => {
  const brands = [...new Set(seedProducts.map(({ brand }) => brand))].toSorted();
  expect(brands).toEqual(
    expect.arrayContaining([
      "ASUS", "Acer", "Apple", "Corsair", "Dell", "HP", "JBL", "LG", "Lenovo", "Logitech",
      "MSI", "Razer", "Samsung", "Sony",
    ]),
  );
});
