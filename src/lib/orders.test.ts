import { randomInt } from "node:crypto";
import { expect, it } from "vitest";
import { createOrderNumber, isOrderNumber } from "./orders";

it("creates order numbers that are readable and recognized", () => {
  const date = new Date("2026-12-29T10:00:00Z");
  expect(createOrderNumber(date, () => 0)).toBe("LT-261229-222222");
  const numbers = Array.from({ length: 500 }, () => createOrderNumber(date, (n) => randomInt(n)));
  expect(numbers.every(isOrderNumber)).toBe(true);
  expect(new Set(numbers).size).toBe(500);
});

it("does not recognize anything else", () => {
  expect(["", "LT-1", "LT-261229-22222\0", "x LT-261229-222222"].some(isOrderNumber)).toBe(false);
});
