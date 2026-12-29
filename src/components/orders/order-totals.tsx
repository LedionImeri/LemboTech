import { formatPrice } from "@/lib/format";

type Amount = `${number}`;
type OrderTotalsProps = { itemCount: number; subtotal: Amount; delivery: Amount; total: Amount };

export function OrderTotals({ itemCount, subtotal, delivery, total }: OrderTotalsProps) {
  return (
    <dl className="space-y-3 text-sm tabular-nums">
      <div className="flex justify-between gap-4">
        <dt className="text-muted">
          Nëntotali ({itemCount} {itemCount === 1 ? "artikull" : "artikuj"})
        </dt>
        <dd>{formatPrice(subtotal)}</dd>
      </div>
      <div className="flex justify-between gap-4">
        <dt className="text-muted">Dërgesa</dt>
        <dd>{Number(delivery) === 0 ? "Falas" : formatPrice(delivery)}</dd>
      </div>
      <div className="flex justify-between gap-4 border-t border-line pt-4 text-lg font-semibold">
        <dt>Totali</dt>
        <dd>{formatPrice(total)}</dd>
      </div>
    </dl>
  );
}
