import "server-only";
import { db } from "@/server/db";

/** A customer's latest notifications, and how many are still unread. */
export async function getNotifications(userId: string) {
  const [latest, unread] = await Promise.all([
    db.notification.findMany({
      where: { userId },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      take: 5,
      select: {
        id: true,
        title: true,
        message: true,
        readAt: true,
        createdAt: true,
        order: { select: { orderNumber: true } },
      },
    }),
    db.notification.count({ where: { userId, readAt: null } }),
  ]);
  return { latest, unread };
}

export const markAllRead = (userId: string) =>
  db.notification.updateMany({ where: { userId, readAt: null }, data: { readAt: new Date() } });
