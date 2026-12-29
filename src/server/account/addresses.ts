import "server-only";
import type { Prisma } from "@/generated/prisma/client";
import { MAX_ADDRESSES } from "@/lib/validation/account";
import type { AddressInput } from "@/lib/validation/account";
import { db } from "@/server/db";

/** A customer's own addresses, the default one first. */
export async function getAddresses(userId: string) {
  const addresses = await db.address.findMany({
    where: { userId },
    orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
    omit: { userId: true, createdAt: true, updatedAt: true },
  });
  return addresses.map((address) => ({ ...address, postalCode: address.postalCode ?? "" }));
}

export type SavedAddress = Awaited<ReturnType<typeof getAddresses>>[number];

/** One change at a time per customer, so that there is always exactly one default. */
function withAddressBook<Result>(
  userId: string,
  change: (tx: Prisma.TransactionClient) => Promise<Result>,
) {
  return db.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT "id" FROM "users" WHERE "id" = ${userId}::uuid FOR UPDATE`;
    return change(tx);
  });
}

export type AddressSave = "saved" | "missing" | "full";

/** Adds an address, or changes the customer's own address with this id. */
export function saveAddress(userId: string, id: string | null, input: AddressInput) {
  return withAddressBook(userId, async (tx): Promise<AddressSave> => {
    const existing = await tx.address.findMany({
      where: { userId },
      select: { id: true, isDefault: true },
    });
    const current = existing.find((address) => address.id === id);
    if (id && !current) return "missing";
    if (!id && existing.length >= MAX_ADDRESSES) return "full";

    // The default stays the default until another address takes over.
    const isDefault = input.isDefault || existing.length === 0 || current?.isDefault === true;
    if (isDefault) {
      await tx.address.updateMany({
        where: { userId, isDefault: true },
        data: { isDefault: false },
      });
    }
    const data = { ...input, postalCode: input.postalCode || null, isDefault };
    if (id) await tx.address.update({ where: { id }, data });
    else await tx.address.create({ data: { ...data, userId } });
    return "saved";
  });
}

export function deleteAddress(userId: string, id: string) {
  return withAddressBook(userId, async (tx) => {
    await tx.address.deleteMany({ where: { id, userId } });
    const rest = await tx.address.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      select: { id: true, isDefault: true },
    });
    if (rest[0] && !rest.some(({ isDefault }) => isDefault)) {
      await tx.address.update({ where: { id: rest[0].id }, data: { isDefault: true } });
    }
  });
}
