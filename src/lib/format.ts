import { site } from "@/config/site";

const priceFormatter = new Intl.NumberFormat(site.numberLocale, {
  style: "currency",
  currency: site.currency,
});

/**
 * Formats an amount in euros. Pass database decimals as strings
 * (`price.toString()`), so they never go through floating point.
 */
export function formatPrice(amount: number | `${number}`) {
  return priceFormatter.format(amount);
}

const months = [
  "janar",
  "shkurt",
  "mars",
  "prill",
  "maj",
  "qershor",
  "korrik",
  "gusht",
  "shtator",
  "tetor",
  "nëntor",
  "dhjetor",
];

const dateParts = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/Belgrade", // Kosovo's time; it has no zone name of its own.
  day: "numeric",
  month: "numeric",
  year: "numeric",
});

const timeFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/Belgrade",
  hour: "2-digit",
  minute: "2-digit",
});

/** "29 dhjetor 2026". Month names are ours because browsers may lack Albanian ones. */
export function formatDate(date: Date) {
  const [day, month, year] = dateParts.format(date).split("/").map(Number);
  return `${day} ${months[month - 1]} ${year}`;
}

/** "29 dhjetor 2026, 14:05" */
export const formatDateTime = (date: Date) => `${formatDate(date)}, ${timeFormatter.format(date)}`;
