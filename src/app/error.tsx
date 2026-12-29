"use client";

import { useEffect } from "react";
import { StatusPage } from "@/components/layout/status-page";
import { Button, ButtonLink } from "@/components/ui/button";

type ErrorPageProps = { error: unknown; retry: () => void };

export default function ErrorPage({ error, retry }: ErrorPageProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <StatusPage
      title="Diçka shkoi keq."
      description="Faqja nuk u ngarkua. Provo përsëri; nëse problemi vazhdon, kthehu pas pak."
    >
      <Button onClick={() => retry()}>Provo përsëri</Button>
      <ButtonLink href="/" variant="secondary">
        Faqja kryesore
      </ButtonLink>
    </StatusPage>
  );
}
