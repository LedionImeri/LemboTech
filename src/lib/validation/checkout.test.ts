import { expect, it } from "vitest";
import { checkoutSchema } from "./checkout";

const valid = {
  firstName: "Arta",
  lastName: "Krasniqi",
  email: "arta@example.com",
  phone: "+383 44 123 456",
  city: "Prishtinë",
  street: "Rruga e Provës 1",
  postalCode: "",
  notes: "Kati 2\nZilja e dytë",
};

const fieldsWithErrors = (input: object) =>
  checkoutSchema.safeParse({ ...valid, ...input }).error?.issues.map(({ path }) => path[0]);

it("accepts a complete form, with and without the optional fields", () => {
  expect(checkoutSchema.parse(valid)).toEqual(valid);
  expect(fieldsWithErrors({ postalCode: "10000", notes: "", phone: "044/123-456" })).toBeUndefined();
});

it("names each field that is wrong", () => {
  expect(fieldsWithErrors({ phone: "044-abc" })).toEqual(["phone"]);
  expect(fieldsWithErrors({ phone: "12345" })).toEqual(["phone"]);
  expect(fieldsWithErrors({ city: "Atlantis" })).toEqual(["city"]);
  expect(fieldsWithErrors({ street: " " })).toEqual(["street"]);
  expect(fieldsWithErrors({ postalCode: "123" })).toEqual(["postalCode"]);
  expect(fieldsWithErrors({ notes: "x".repeat(501) })).toEqual(["notes"]);
  expect(fieldsWithErrors({ street: "Rruga\0 1" })).toEqual(["street"]);
});

it("drops amounts and prices sent by the browser", () => {
  expect(checkoutSchema.parse({ ...valid, total: "0.01" })).not.toHaveProperty("total");
});
