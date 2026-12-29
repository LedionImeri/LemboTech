import type { Metadata } from "next";
import { ProductImage } from "@/components/catalog/product-image";
import { Container } from "@/components/ui/container";
import { productImagePath, seedProducts } from "@/data/catalog";
import credits from "@/data/image-credits.json";

export const metadata: Metadata = {
  title: "Burimet e fotove",
  description: "Autorët dhe licencat e fotove të produkteve.",
};

const linkStyle = "text-ink underline underline-offset-4";

export default function ImageCreditsPage() {
  return (
    <Container className="max-w-4xl py-12 lg:py-16">
      <h1 className="text-title font-semibold">Burimet e fotove</h1>
      <p className="mt-4 max-w-2xl text-muted">
        Fotot vijnë nga Wikimedia Commons dhe përdoren sipas licencave të tyre. Fotot e
        përpunuara me licencë CC BY-SA ndahen me të njëjtën licencë. Autorët dhe markat nuk e
        mbështesin këtë projekt.
      </p>
      <ul className="mt-10 divide-y divide-line border-y border-line">
        {seedProducts.map(({ slug, name, specSource }) => {
          const credit = credits[slug as keyof typeof credits];
          return (
            <li key={slug} className="flex gap-5 py-5">
              <div className="relative aspect-4/3 w-24 shrink-0 self-start overflow-hidden rounded-control bg-mist sm:w-32">
                <ProductImage src={productImagePath(slug)} sizes="128px" />
              </div>
              <div className="min-w-0 text-sm leading-relaxed text-muted">
                <h2 className="font-medium text-ink">{name}</h2>
                <p className="break-words">
                  <a href={credit.source} className={linkStyle}>
                    {credit.title}
                  </a>
                  , nga {credit.author}
                </p>
                <p>
                  Licenca:{" "}
                  {credit.licenseUrl ? (
                    <a href={credit.licenseUrl} className={linkStyle}>
                      {credit.license}
                    </a>
                  ) : (
                    credit.license
                  )}
                  . Ndryshimet: {credit.changes}.
                </p>
                <p>
                  <a href={specSource} className={linkStyle}>
                    Burimi i specifikave
                  </a>
                </p>
              </div>
            </li>
          );
        })}
      </ul>
    </Container>
  );
}
