import { describe, expect, it } from "vitest";
import { loginSchema, registerSchema } from "./auth";

const valid = {
  firstName: " Arta ",
  lastName: "Krasniqi",
  email: " Arta@Example.com ",
  password: "fjalekalim1",
  confirmPassword: "fjalekalim1",
};

const fieldsWithErrors = (input: object) =>
  registerSchema
    .safeParse({ ...valid, ...input })
    .error?.issues.map((issue) => issue.path[0]);

describe("registerSchema", () => {
  it("trims names and stores emails in lowercase", () => {
    expect(registerSchema.parse(valid)).toMatchObject({
      firstName: "Arta",
      email: "arta@example.com",
    });
  });

  it("drops fields it does not know, such as a role", () => {
    const parsed = registerSchema.parse({ ...valid, role: "ADMIN" });
    expect(parsed).not.toHaveProperty("role");
  });

  it("rejects invalid input", () => {
    expect(fieldsWithErrors({ firstName: "  " })).toEqual(["firstName"]);
    expect(fieldsWithErrors({ email: "arta@" })).toEqual(["email"]);
    expect(fieldsWithErrors({ confirmPassword: "tjeter" })).toEqual([
      "confirmPassword",
    ]);
    expect(
      fieldsWithErrors({ password: "x".repeat(129), confirmPassword: "x".repeat(129) }),
    ).toEqual(["password"]);
  });
});

describe("loginSchema", () => {
  it("does not reveal the password rules", () => {
    expect(loginSchema.safeParse({ email: "a@b.co", password: "x" }).success).toBe(true);
  });
});
