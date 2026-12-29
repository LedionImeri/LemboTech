import { describe, expect, it } from "vitest";
import { parseServerEnv } from "./env";

const valid = {
  DATABASE_URL: "postgresql://user:pw@ep-demo-pooler.neon.tech/shop",
  AUTH_SECRET: "x".repeat(32),
};

describe("parseServerEnv", () => {
  it("accepts the minimum configuration", () => {
    expect(parseServerEnv(valid)).toEqual(valid);
  });

  it("treats blank optional variables as not set", () => {
    const env = parseServerEnv({ ...valid, AUTH_URL: "", ADMIN_EMAIL: "  " });
    expect(env).toEqual(valid);
  });

  it("lists every missing variable", () => {
    expect(() => parseServerEnv({})).toThrow(
      /DATABASE_URL: is missing[\s\S]*AUTH_SECRET: is missing/,
    );
  });

  it("never prints the rejected value", () => {
    const run = () =>
      parseServerEnv({ DATABASE_URL: "mysql://root:hunter2@db", AUTH_SECRET: "tooshort" });
    expect(run).toThrow(/DATABASE_URL: must be a postgresql/);
    expect(run).not.toThrow(/hunter2|tooshort/);
  });
});
