import { formatDateTime } from "@/lib/format";
import { orderStatusLabels } from "@/lib/orders";
import type { OrderDetailsData } from "@/server/orders/queries";
import { OrderLines } from "./order-lines";
import { OrderTotals } from "./order-totals";

/** Every status the order has reached, oldest first. */
function getHistory(order: OrderDetailsData) {
  return (
    [
      ["PENDING", order.createdAt],
      ["CONFIRMED", order.confirmedAt],
      ["PROCESSING", order.processingAt],
      ["SHIPPED", order.shippedAt],
      ["DELIVERED", order.deliveredAt],
      ["CANCELLED", order.cancelledAt],
    ] as const
  ).flatMap(([status, date]) => (date ? [{ status, date }] : []));
}

const panel = "rounded-card border border-line p-6";

export function OrderDetails({ order }: { order: OrderDetailsData }) {
  const { items } = order;
  const contact = [order.phone, order.email];
  const address = [
    `${order.firstName} ${order.lastName}`,
    order.street,
    [order.postalCode, order.city].filter(Boolean).join(" "),
  ];

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[1fr_22rem]">
      <section aria-labelledby="produktet" className={`min-w-0 ${panel}`}>
        <h2 id="produktet" className="mb-6 font-semibold">
          Produktet
        </h2>
        <OrderLines
          lines={items.map(({ productName, productImage, ...item }) => ({
            ...item,
            name: productName,
            image: productImage,
          }))}
        />
        <div className="mt-6 border-t border-line pt-6">
          <OrderTotals
            itemCount={items.reduce((sum, { quantity }) => sum + quantity, 0)}
            subtotal={order.subtotal}
            delivery={order.deliveryFee}
            total={order.total}
          />
        </div>
      </section>
      <div className="grid min-w-0 gap-6">
        <section aria-labelledby="statusi" className={panel}>
          <h2 id="statusi" className="font-semibold">
            Ecuria
          </h2>
          <ol className="mt-4 space-y-3 text-sm">
            {getHistory(order).map(({ status, date }) => (
              <li key={status}>
                <p className="font-medium">{orderStatusLabels[status]}</p>
                <p className="text-muted">{formatDateTime(date)}</p>
              </li>
            ))}
          </ol>
        </section>
        <section aria-labelledby="dergesa" className={panel}>
          <h2 id="dergesa" className="font-semibold">
            Dërgesa
          </h2>
          <address className="mt-4 text-sm leading-relaxed break-words not-italic">
            {address.map((line) => (
              <p key={line}>{line}</p>
            ))}
            {contact.map((line) => (
              <p key={line} className="text-muted">
                {line}
              </p>
            ))}
          </address>
          {order.notes && (
            <p className="mt-4 border-t border-line pt-4 text-sm leading-relaxed break-words whitespace-pre-line">
              <span className="text-muted">Shënime: </span>
              {order.notes}
            </p>
          )}
        </section>
        <section aria-labelledby="pagesa" className={panel}>
          <h2 id="pagesa" className="font-semibold">
            Pagesa
          </h2>
          <p className="mt-4 text-sm leading-relaxed">
            Pagesë gjatë pranimit të porosisë (demo). Nuk kryhet asnjë pagesë e vërtetë.
          </p>
        </section>
      </div>
    </div>
  );
}
