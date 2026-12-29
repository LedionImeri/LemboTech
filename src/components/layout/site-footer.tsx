import { Container } from "@/components/ui/container";
import { site } from "@/config/site";
import { Wordmark } from "./wordmark";

export function SiteFooter() {
  return (
    <footer className="border-t border-line">
      <Container className="grid gap-6 py-12 sm:grid-cols-2 sm:items-end">
        <div>
          <Wordmark />
          <p className="mt-2 text-sm text-muted">{site.slogan}</p>
        </div>
        <p className="max-w-md text-sm text-muted sm:justify-self-end sm:text-right">
          {site.demoNotice} {site.name} nuk është partner zyrtar i markave të
          paraqitura.
        </p>
      </Container>
    </footer>
  );
}
