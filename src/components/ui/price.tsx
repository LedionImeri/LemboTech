import { formatPrice } from "@/lib/format";

type PriceProps = { price: `${number}`; oldPrice: `${number}` | null };

export function Price({ price, oldPrice }: PriceProps) {
  return (
    <p className="flex flex-wrap items-baseline gap-x-2 tabular-nums">
      <span className="font-semibold">{formatPrice(price)}</span>
      {oldPrice !== null && (
        <s className="text-[0.875em] text-muted">
          <span className="sr-only">Çmimi i mëparshëm: </span>
          {formatPrice(oldPrice)}
        </s>
      )}
    </p>
  );
}
