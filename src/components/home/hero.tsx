import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { site } from "@/config/site";

export function Hero() {
  return (
    <Container className="pt-4 sm:pt-6">
      <section className="flex min-h-[34rem] flex-col justify-between gap-16 rounded-panel bg-ink p-6 text-paper sm:p-10 lg:min-h-[40rem] lg:p-14">
        <h1 className="max-w-4xl text-display font-semibold">{site.slogan}</h1>
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <p className="max-w-md text-lg text-pretty text-paper/75">
            Laptopë, telefona, kufje dhe pajisje për shtëpinë, me çmime në euro
            dhe dërgesë në gjithë Kosovën.
          </p>
          <ButtonLink href="#si-funksionon" variant="inverse" size="lg">
            Si funksionon
          </ButtonLink>
        </div>
      </section>
    </Container>
  );
}
