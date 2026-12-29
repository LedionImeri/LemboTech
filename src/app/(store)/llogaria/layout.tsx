import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { NavTabs } from "@/components/layout/nav-tabs";
import { Container } from "@/components/ui/container";

export const metadata: Metadata = { robots: { index: false } };

const sections = [
  { name: "Përmbledhje", href: "/llogaria" },
  { name: "Porositë e mia", href: "/llogaria/porosite" },
  { name: "Të dhënat personale", href: "/llogaria/te-dhenat" },
  { name: "Adresat e mia", href: "/llogaria/adresat" },
  { name: "Fjalëkalimi", href: "/llogaria/fjalekalimi" },
];

/** The tabs only. Each page checks the session itself. */
export default function AccountLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <div className="border-b border-line">
        <Container>
          <Suspense fallback={<div className="h-12" />}>
            <NavTabs label="Llogaria ime" items={sections} />
          </Suspense>
        </Container>
      </div>
      {children}
    </>
  );
}
