import { describe, expect, it } from "vitest";
import { formatDate, formatDateTime, formatPrice } from "./format";

const normalize = (value: string) => value.replace(/\s/g, " ");

describe("formatPrice", () => {
  it("groups thousands and puts the euro sign last", () => {
    expect(normalize(formatPrice("1299.9"))).toBe("1.299,90 €");
    expect(normalize(formatPrice(0))).toBe("0,00 €");
  });

  it("keeps large decimal strings exact", () => {
    expect(normalize(formatPrice("9007199254740993.01"))).toBe(
      "9.007.199.254.740.993,01 €",
    );
  });
});

describe("formatDate", () => {
  it("uses Albanian month names and the local day", () => {
    // 23:30 in UTC is already the next day in Kosovo.
    expect(formatDate(new Date("2026-12-31T23:30:00Z"))).toBe("1 janar 2027");
    expect(formatDate(new Date("2026-11-05T10:00:00Z"))).toBe("5 nëntor 2026");
    expect(formatDateTime(new Date("2026-11-05T09:05:00Z"))).toBe("5 nëntor 2026, 10:05");
  });
});
