import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ProductRow } from "@/components/home/product-row";
import { Gallery } from "@/components/product/gallery";
import { PurchasePanel } from "@/components/product/purchase-panel";
import { Reviews } from "@/components/product/reviews";
import { Container } from "@/components/ui/container";
import { Skeleton } from "@/components/ui/skeleton";
import { catalogHref } from "@/lib/catalog";
import { getProduct, getProductSlugs, getRelatedProducts } from "@/server/catalog/product";

type ProductPageProps = PageProps<"/produkt/[slug]">;

export async function generateStaticParams() {
  const slugs = await getProductSlugs();
  // Next.js needs at least one address, even while the shop is empty.
  return (slugs.length > 0 ? slugs : ["-"]).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const product = await getProduct((await params).slug);
  return product
    ? { title: product.name, description: product.description }
    : { title: "Faqja nuk u gjet" };
}

/**
 * The placeholder is required: after an order the prepared pages are thrown away, and
 * Next.js answers with an error if it then has nothing to show while it reads the product.
 */
export default function ProductPage({ params }: ProductPageProps) {
  return (
    <Suspense fallback={<ProductSkeleton />}>
      <ProductContent params={params} />
    </Suspense>
  );
}

function ProductSkeleton() {
  return (
    <Container className="py-8 lg:py-12">
      <div role="status" className="mt-11 grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:gap-16">
        <span className="sr-only">Produkti po ngarkohet…</span>
        <Skeleton className="aspect-4/3 rounded-panel" />
        <Skeleton className="h-80" />
      </div>
    </Container>
  );
}

async function ProductContent({ params }: Pick<ProductPageProps, "params">) {
  const product = await getProduct((await params).slug);
  if (!product) notFound();

  const { id, name, slug, brand, description, images, specifications, category } = product;
  const related = await getRelatedProducts(id, category.slug);
  const categoryHref = catalogHref({ category: category.slug });

  return (
    <>
      <Container className="py-8 lg:py-12">
        <nav aria-label="Vendndodhja" className="text-sm text-muted">
          <ol className="flex flex-wrap gap-x-2">
            <li>
              <Link href={catalogHref({})} className="underline-offset-4 hover:underline">
                Produktet
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li>
              <Link href={categoryHref} className="underline-offset-4 hover:underline">
                {category.name}
              </Link>
            </li>
          </ol>
        </nav>

        <div className="mt-6 grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:gap-16">
          <Gallery images={images} name={name} />
          <div className="min-w-0 lg:py-4">
            <p className="text-sm text-muted">{brand}</p>
            <h1 className="mt-2 text-title font-semibold break-words">{name}</h1>
            <p className="mt-5 leading-relaxed whitespace-pre-line text-muted">{description}</p>
            <div className="mt-8 border-t border-line pt-8">
              <Suspense fallback={<Skeleton className="h-44" />}>
                <PurchasePanel productId={id} />
              </Suspense>
            </div>
          </div>
        </div>
      </Container>

      {specifications.length > 0 && (
        <section aria-labelledby="specifikat">
          <Container className="pt-12 lg:pt-20">
            <h2 id="specifikat" className="text-title font-semibold">
              Specifikat
            </h2>
            <dl className="mt-8 divide-y divide-line border-y border-line">
              {specifications.map(({ label, value }) => (
                <div key={label} className="grid gap-1 py-4 sm:grid-cols-[16rem_1fr] sm:gap-8">
                  <dt className="text-muted">{label}</dt>
                  <dd className="min-w-0 break-words">{value}</dd>
                </div>
              ))}
            </dl>
          </Container>
        </section>
      )}

      <section aria-labelledby="vleresimet">
        <Container className="pt-20 lg:pt-28">
          <h2 id="vleresimet" className="text-title font-semibold">
            Vlerësimet
          </h2>
          <Suspense fallback={<Skeleton className="mt-8 h-40" />}>
            <Reviews productId={id} slug={slug} />
          </Suspense>
        </Container>
      </section>

      <div className="pb-20 lg:pb-28">
        <ProductRow
          id="te-ngjashme"
          title="Mund të të interesojnë"
          href={categoryHref}
          products={related}
        />
      </div>
    </>
  );
}
