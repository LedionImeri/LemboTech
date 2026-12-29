"use client";

import { useEffect } from "react";
import { StatusPage } from "@/components/layout/status-page";
import { Button } from "@/components/ui/button";
import { site } from "@/config/site";
import "./globals.css";

type GlobalErrorProps = { error: unknown; retry: () => void };

/** Replaces the root layout when the layout itself fails. */
export default function GlobalError({ error, retry }: GlobalErrorProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang={site.language}>
      <body className="font-sans antialiased">
        <title>{`Gabim | ${site.name}`}</title>
        <StatusPage
          title="Diçka shkoi keq."
          description="Dyqani nuk u ngarkua. Provo përsëri pas pak."
        >
          <Button onClick={() => retry()}>Provo përsëri</Button>
        </StatusPage>
      </body>
    </html>
  );
}
