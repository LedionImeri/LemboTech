import { expect, it } from "vitest";
import { lastDays, niceMax } from "./chart";
import { slugify } from "./slug";

it("lists days across a change of year", () => {
  expect(lastDays("2027-01-02", 4)).toEqual(["2026-12-30", "2026-12-31", "2027-01-01", "2027-01-02"]);
});

it("rounds the top of a chart up", () => {
  expect([0, 0.5, 1, 72.3, 100, 101, 2495, 9001].map(niceMax)).toEqual([
    100, 0.5, 1, 100, 100, 200, 4000, 10000,
  ]);
});

it("makes addresses from Albanian names", () => {
  expect(slugify(" Çantë për Laptop, 15,6″ (e zezë) ")).toBe("cante-per-laptop-15-6-e-zeze");
  expect(slugify("!!!")).toBe("");
});
