import type { OrderStatus } from "@/generated/prisma/enums";

export const orderStatusLabels: Record<OrderStatus, string> = {
  PENDING: "Në pritje",
  CONFIRMED: "E konfirmuar",
  PROCESSING: "Në përgatitje",
  SHIPPED: "E dërguar",
  DELIVERED: "E dorëzuar",
  CANCELLED: "E anuluar",
};

/** Which statuses may follow. Goods that are on their way can no longer be cancelled. */
export const nextStatuses: Record<OrderStatus, OrderStatus[]> = {
  PENDING: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["PROCESSING", "CANCELLED"],
  PROCESSING: ["SHIPPED", "CANCELLED"],
  SHIPPED: ["DELIVERED"],
  DELIVERED: [],
  CANCELLED: [],
};

export const orderPath = (orderNumber: string) => `/llogaria/porosite/${orderNumber}`;

// Without characters that are easily confused: 0/O, 1/I/L.
const ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
const RANDOM_LENGTH = 6;

/** For example "LT-261229-7KQ2MX". `randomIndex(n)` returns a number from 0 to n − 1. */
export function createOrderNumber(date: Date, randomIndex: (max: number) => number) {
  const day = date.toISOString().slice(2, 10).replaceAll("-", "");
  const random = Array.from({ length: RANDOM_LENGTH }, () => ALPHABET[randomIndex(ALPHABET.length)]);
  return `LT-${day}-${random.join("")}`;
}

export const isOrderNumber = (value: string) => /^LT-\d{6}-[0-9A-Z]{6}$/.test(value);
