import { expect, it } from "vitest";
import { profileSchema } from "./account";

const profile = (phone: string) =>
  profileSchema.safeParse({ firstName: "Arta", lastName: "Krasniqi", phone });

it("accepts no phone number or a valid one", () => {
  expect(profile(" ").data?.phone).toBe("");
  expect(profile(" 044 123 456 ").data?.phone).toBe("044 123 456");
});

it("explains an invalid phone number in Albanian", () => {
  expect(profile("abc").error?.issues[0].message).toMatch(/^Shkruaj një numër/);
});
