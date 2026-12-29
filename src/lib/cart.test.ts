import { describe, expect, it } from "vitest";
import {
  MAX_LINES,
  cartTotals,
  fromCents,
  parseGuestCart,
  quantityLimit,
  serializeGuestCart,
  toCents,
} from "./cart";

const id = (n: number) => `019b0000-0000-7000-8000-${String(n).padStart(12, "0")}`;

describe("guest cart", () => {
  it("survives being saved and read again", () => {
    const cart = new Map([
      [id(1), 2],
      [id(2), 10],
    ]);
    expect(parseGuestCart(serializeGuestCart(cart))).toEqual(cart);
  });

  it("ignores damaged and out-of-range parts", () => {
    const value = `${id(1)}:0.${id(2)}:11.${id(3)}:-1.${id(5)}:x.abc:1..${id(6)}:3`;
    expect([...parseGuestCart(value)]).toEqual([[id(6), 3]]);
    expect(parseGuestCart(undefined).size).toBe(0);
  });

  it("limits the number of products", () => {
    const value = Array.from({ length: 50 }, (_, n) => `${id(n)}:1`).join(".");
    expect(parseGuestCart(value).size).toBe(MAX_LINES);
  });
});

it("limits a quantity to the stock and the maximum", () => {
  expect([-1, 0, 3, 500].map(quantityLimit)).toEqual([0, 0, 3, 10]);
});

describe("totals", () => {
  it("adds prices exactly", () => {
    expect(toCents("1.15")).toBe(115);
    expect(fromCents(toCents("99999999.99"))).toBe("99999999.99");
    const lines = [
      { price: "0.10", quantity: 3, limit: 5 },
      { price: "29.90", quantity: 2, limit: 5 },
    ];
    expect(cartTotals(lines)).toEqual({ itemCount: 5, subtotal: 6010, delivery: 250, total: 6260 });
  });

  it("delivers for free from 100 euro, and charges nothing for an empty cart", () => {
    const line = { quantity: 1, limit: 5 };
    expect(cartTotals([{ ...line, price: "99.99" }]).delivery).toBe(250);
    expect(cartTotals([{ ...line, price: "100.00" }]).delivery).toBe(0);
    expect(cartTotals([])).toEqual({ itemCount: 0, subtotal: 0, delivery: 0, total: 0 });
  });

  it("leaves out sold-out products", () => {
    expect(cartTotals([{ price: "50.00", quantity: 1, limit: 0 }]).total).toBe(0);
  });
});
