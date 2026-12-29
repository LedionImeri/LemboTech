import { PackageOpen } from "lucide-react";
import { Benefits } from "@/components/home/benefits";
import { Hero } from "@/components/home/hero";
import { Newsletter } from "@/components/home/newsletter";
import { OffersBanner } from "@/components/home/offers-banner";
import { PopularCategories } from "@/components/home/popular-categories";
import { ProductRow } from "@/components/home/product-row";
import { Container } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/empty-state";
import { catalogHref } from "@/lib/catalog";
import { getHomeContent } from "@/server/catalog/queries";

export default async function HomePage() {
  const { featured, newest, bestSellers, offerCount, popularCategories } =
    await getHomeContent();

  return (
    <>
      <Hero />
      {newest.length === 0 && (
        <Container className="pt-16">
          <EmptyState
            icon={PackageOpen}
            title="Produktet vijnë së shpejti"
            description="Katalogu është ende bosh. Kthehu pas pak."
          />
        </Container>
      )}
      <ProductRow id="featured" title="Të zgjedhura" href={catalogHref({})} products={featured} />
      <PopularCategories categories={popularCategories} />
      <ProductRow
        id="newest"
        title="Të sapoardhura"
        href={catalogHref({ sort: "te-rejat" })}
        products={newest}
      />
      <OffersBanner count={offerCount} />
      <ProductRow
        id="best-sellers"
        title="Më të shiturat"
        href={catalogHref({ sort: "popullariteti" })}
        products={bestSellers}
      />
      <Benefits />
      <Newsletter />
    </>
  );
}
