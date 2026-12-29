import type { Metadata } from "next";
import { StatusPage } from "@/components/layout/status-page";
import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = { title: "Faqja nuk u gjet" };

export default function NotFound() {
  return (
    <StatusPage
      title="Kjo faqe nuk u gjet."
      description="Adresa mund të jetë shkruar gabim ose faqja nuk ekziston më."
    >
      <ButtonLink href="/">Kthehu te faqja kryesore</ButtonLink>
    </StatusPage>
  );
}
