"use client";

import { unstable_rethrow } from "next/navigation";
import { useState, useTransition } from "react";
import type { ActionResult } from "@/lib/validation/text";

/** Runs a server action from a button and keeps what it answered. */
export function useAction() {
  const [result, setResult] = useState<ActionResult | null>(null);
  const [isPending, startTransition] = useTransition();

  function run(action: () => Promise<ActionResult>) {
    if (isPending) return;
    startTransition(async () => {
      try {
        setResult(await action());
      } catch (error) {
        // A redirect also arrives as an error, and belongs to Next.js.
        unstable_rethrow(error);
        setResult({ ok: false, message: "Diçka shkoi keq. Provo përsëri." });
      }
    });
  }
  return { run, isPending, result: isPending ? null : result };
}
