import Link from "next/link";
import { Container } from "@/components/ui/container";
import { catalogHref } from "@/lib/catalog";

type PopularCategoriesProps = {
  categories: { name: string; slug: string; count: number }[];
};

export function PopularCategories({ categories }: PopularCategoriesProps) {
  if (categories.length === 0) return null;

  return (
    <section aria-labelledby="popular-categories">
      <Container className="pt-20 lg:pt-28">
        <h2 id="popular-categories" className="text-title font-semibold">
          Kategoritë më të kërkuara
        </h2>
        <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:mt-10 lg:grid-cols-3">
          {categories.map(({ name, slug, count }) => (
            <li key={slug}>
              <Link
                href={catalogHref({ category: slug })}
                className="flex items-baseline justify-between gap-4 rounded-card bg-mist px-6 py-7 transition-colors duration-300 hover:bg-ink hover:text-paper"
              >
                <span className="text-xl font-semibold tracking-tight">{name}</span>
                <span className="text-sm whitespace-nowrap opacity-70">
                  {count} {count === 1 ? "produkt" : "produkte"}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
