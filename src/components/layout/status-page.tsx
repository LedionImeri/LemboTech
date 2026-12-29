import type { ReactNode } from "react";
import { Container } from "@/components/ui/container";
import { Wordmark } from "./wordmark";

type StatusPageProps = {
  title: string;
  description: string;
  children: ReactNode;
};

/** Full-page message for a missing page or an unexpected error. */
export function StatusPage({ title, description, children }: StatusPageProps) {
  return (
    <Container className="flex min-h-dvh flex-col">
      <div className="flex h-16 items-center">
        <Wordmark />
      </div>
      <main className="flex flex-1 flex-col items-start justify-center pb-24">
        <h1 className="max-w-2xl text-title font-semibold">{title}</h1>
        <p className="mt-4 max-w-md text-muted">{description}</p>
        <div className="mt-8 flex flex-wrap gap-3">{children}</div>
      </main>
    </Container>
  );
}
