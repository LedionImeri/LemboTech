import { describe, expect, it } from "vitest";
import { loginPath, safeReturnPath } from "./return-path";

describe("safeReturnPath", () => {
  it("keeps pages of this site", () => {
    expect(safeReturnPath("/checkout")).toBe("/checkout");
    expect(safeReturnPath("/produktet?marka=Sony")).toBe("/produktet?marka=Sony");
  });

  it.each([
    "https://evil.com",
    "//evil.com",
    "/\\evil.com",
    "/..//evil.com",
    "/\t/evil.com",
    "javascript:alert(1)",
    "evil.com",
    "",
    undefined,
    ["/a", "/b"],
  ])("replaces %j", (value) => {
    expect(safeReturnPath(value)).toBe("/llogaria");
  });

  it("round-trips through the login address", () => {
    const query = new URLSearchParams(loginPath("/a?b=1&c=2").split("?")[1]);
    expect(safeReturnPath(query.get("vazhdo"))).toBe("/a?b=1&c=2");
  });
});
