import { Price } from "@/components/ui/price";
import { quantityLimit } from "@/lib/cart";
import { getOffer } from "@/server/catalog/product";
import { AddToCart } from "./add-to-cart";

/** Current price and stock, with the add-to-cart form. */
export async function PurchasePanel({ productId }: { productId: string }) {
  const offer = await getOffer(productId);
  if (!offer) return <p className="text-muted">Ky produkt nuk shitet më.</p>;

  const { price, oldPrice, stock } = offer;
  return (
    <>
      <div className="text-2xl">
        <Price price={price} oldPrice={oldPrice} />
      </div>
      <p className="mt-2 text-sm text-muted">
        Çmim demonstrues. {stock === 0 ? "Pa stok demo." : `Stok demo: ${stock}.`}
      </p>
      {stock === 0 ? (
        <p className="mt-6 rounded-card bg-mist px-5 py-4 text-sm">
          Ky produkt nuk mund të shtohet në shportë, sepse nuk ka stok.
        </p>
      ) : (
        <AddToCart productId={productId} max={quantityLimit(stock)} />
      )}
    </>
  );
}
