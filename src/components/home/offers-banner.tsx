import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { catalogHref } from "@/lib/catalog";

/** Announces discounts only while some products really have one. */
export function OffersBanner({ count }: { count: number }) {
  if (count === 0) return null;

  return (
    <Container className="pt-20 lg:pt-28">
      <section
        aria-labelledby="offers-title"
        className="flex flex-col items-start gap-8 rounded-panel bg-mist p-6 sm:p-10 md:flex-row md:items-center md:justify-between lg:p-14"
      >
        <div>
          <h2 id="offers-title" className="text-title font-semibold">
            Çmime të ulura
          </h2>
          <p className="mt-3 max-w-md text-muted">
            {count === 1
              ? "Një produkt ka tani çmim më të ulët."
              : `${count} produkte kanë tani çmim më të ulët.`}
          </p>
        </div>
        <ButtonLink href={catalogHref({ onSale: true })} size="lg">
          Shiko ofertat
        </ButtonLink>
      </section>
    </Container>
  );
}
