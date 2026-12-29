import Link from "next/link";
import { Container } from "@/components/ui/container";
import { catalogHref } from "@/lib/catalog";
import { getCategories } from "@/server/catalog/queries";

/** One scrollable row on every screen size, so categories never hide in a menu. */
export async function CategoryStrip() {
  const categories = await getCategories();
  const links = [
    { name: "Të gjitha", href: catalogHref({}) },
    ...categories.map(({ name, slug }) => ({
      name,
      href: catalogHref({ category: slug }),
    })),
  ];

  return (
    <nav aria-label="Kategoritë" className="border-b border-line">
      <Container className="px-0 sm:px-0 lg:px-0">
        <ul className="flex [scrollbar-width:none] gap-6 overflow-x-auto px-4 sm:px-6 lg:justify-between lg:px-8">
          {links.map(({ name, href }) => (
            <li key={href}>
              <Link
                href={href}
                className="flex h-11 items-center text-sm whitespace-nowrap text-muted transition-colors hover:text-ink"
              >
                {name}
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </nav>
  );
}
