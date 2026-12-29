import "server-only";
import type { Prisma } from "@/generated/prisma/client";
import { escapeLike } from "@/server/catalog/queries";
import { db } from "@/server/db";
import { money } from "@/server/orders/queries";
import { ADMIN_PAGE_SIZE, paginate } from "./paginate";

// Listed one by one, so that password data can never slip in.
const userFields = {
  id: true,
  firstName: true,
  lastName: true,
  email: true,
  phone: true,
  role: true,
  isActive: true,
  createdAt: true,
  _count: { select: { orders: true } },
} satisfies Prisma.UserSelect;

export async function getAdminUsers({ search, page }: { search: string; page: number }) {
  const where: Prisma.UserWhereInput = {
    AND: search.split(" ").filter(Boolean).map((word) => {
      const contains = { contains: escapeLike(word), mode: "insensitive" } as const;
      return { OR: [{ firstName: contains }, { lastName: contains }, { email: contains }] };
    }),
  };
  return paginate(page, db.user.count({ where }), (skip) =>
    db.user.findMany({
      where,
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      skip,
      take: ADMIN_PAGE_SIZE,
      select: userFields,
    }),
  );
}

export async function getAdminUser(id: string) {
  const [user, spent] = await Promise.all([
    db.user.findUnique({ where: { id }, select: userFields }),
    db.order.aggregate({
      where: { userId: id, status: { not: "CANCELLED" } },
      _sum: { total: true },
    }),
  ]);
  return user && { ...user, spent: money(spent._sum.total ?? 0) };
}

/** Only customers: administrators cannot lock out each other or themselves. */
export async function setCustomerActive(id: string, isActive: boolean) {
  const { count } = await db.user.updateMany({
    where: { id, role: "CUSTOMER" },
    data: { isActive },
  });
  return count === 1;
}
