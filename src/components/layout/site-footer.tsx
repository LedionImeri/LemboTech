import Link from "next/link";
import { Container } from "@/components/ui/container";
import { site } from "@/config/site";
import { catalogHref } from "@/lib/catalog";
import { getCategories } from "@/server/catalog/queries";
import { Wordmark } from "./wordmark";

type FooterColumnProps = { title: string; links: { name: string; href: string }[] };

function FooterColumn({ title, links }: FooterColumnProps) {
  return (
    <nav aria-label={title}>
      <h2 className="text-sm font-semibold">{title}</h2>
      <ul className="mt-3 text-sm text-muted">
        {links.map(({ name, href }) => (
          <li key={href}>
            <Link href={href} className="inline-block py-1.5 transition-colors hover:text-ink">
              {name}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export async function SiteFooter() {
  const categories = await getCategories();

  return (
    <footer className="border-t border-line">
      <Container className="py-14">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr]">
          <div>
            <Wordmark />
            <p className="mt-2 text-sm text-muted">{site.slogan}</p>
          </div>
          {categories.length > 0 && (
            <FooterColumn
              title="Kategoritë"
              links={categories.map(({ name, slug }) => ({
                name,
                href: catalogHref({ category: slug }),
              }))}
            />
          )}
          <FooterColumn
            title="Dyqani"
            links={[
              { name: "Të gjitha produktet", href: catalogHref({}) },
              { name: "Të rejat", href: catalogHref({ sort: "te-rejat" }) },
              { name: "Ofertat", href: catalogHref({ onSale: true }) },
              { name: "Si funksionon", href: "/#si-funksionon" },
              { name: "Burimet e fotove", href: "/burimet-e-fotove" },
            ]}
          />
          <FooterColumn
            title="Llogaria"
            links={[
              { name: "Hyr", href: "/hyr" },
              { name: "Krijo llogari", href: "/regjistrohu" },
              { name: "Llogaria ime", href: "/llogaria" },
            ]}
          />
        </div>
        <p className="mt-12 max-w-2xl border-t border-line pt-6 text-xs leading-relaxed text-muted">
          {site.demoNotice} {site.name} nuk është partner zyrtar i markave të
          paraqitura.
        </p>
      </Container>
    </footer>
  );
}
