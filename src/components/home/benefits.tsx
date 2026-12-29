import { Banknote, MapPin, PackageCheck, Truck } from "lucide-react";
import { Container } from "@/components/ui/container";

const benefits = [
  {
    icon: Banknote,
    title: "Paguaj kur e pranon",
    text: "Nuk kërkohet kartë bankare. Pagesa simulohet në momentin e dorëzimit.",
  },
  {
    icon: PackageCheck,
    title: "Stok demonstrues",
    text: "Sasitë janë të simuluara dhe kontrollohen para se të konfirmohet çdo porosi.",
  },
  {
    icon: MapPin,
    title: "Ndiq porosinë",
    text: "Çdo ndryshim i statusit shfaqet në llogarinë tënde.",
  },
  {
    icon: Truck,
    title: "Dërgesë në Kosovë",
    text: "Zgjidh qytetin dhe adresën kur ta përfundosh porosinë.",
  },
];

export function Benefits() {
  return (
    <section id="si-funksionon" aria-labelledby="benefits-title">
      <Container className="py-20 lg:py-28">
        <h2 id="benefits-title" className="max-w-xl text-title font-semibold">
          Blerje e thjeshtë, nga zgjedhja te dera.
        </h2>
        <ul className="mt-12 grid gap-px overflow-hidden rounded-card border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          {benefits.map(({ icon: Icon, title, text }) => (
            <li key={title} className="bg-paper p-6 lg:p-8">
              <Icon aria-hidden className="size-6" strokeWidth={1.5} />
              <h3 className="mt-8 font-semibold">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{text}</p>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
