import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { site } from "@/config/site";
import { catalogHref } from "@/lib/catalog";

export function Hero() {
  return (
    <Container className="pt-4 sm:pt-6">
      <section className="flex min-h-[30rem] flex-col justify-between gap-16 rounded-panel bg-ink p-6 text-paper sm:p-10 lg:min-h-[34rem] lg:p-14">
        <h1 className="max-w-4xl text-display font-semibold">{site.slogan}</h1>
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <p className="max-w-md text-lg text-pretty text-paper/75">
            Laptopë, telefona, kufje dhe pajisje për shtëpinë, me çmime në euro
            dhe dërgesë në gjithë Kosovën.
          </p>
          <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
            <ButtonLink href={catalogHref({})} variant="inverse" size="lg">
              Shiko produktet
            </ButtonLink>
            <a href="#si-funksionon" className="py-2 font-medium underline-offset-4 hover:underline">
              Si funksionon
            </a>
          </div>
        </div>
      </section>
    </Container>
  );
}
