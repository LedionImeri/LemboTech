"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import type { ActionResult } from "@/lib/validation/text";
import { useAction } from "./use-action";

type ActionButtonProps = {
  label: string;
  action: () => Promise<ActionResult>;
  /** Asked before the action runs. */
  question?: string;
  confirmLabel?: string;
  variant?: "primary" | "secondary";
  className?: string;
};

export function ActionButton({
  label,
  action,
  question,
  confirmLabel = "Po",
  variant = "secondary",
  className,
}: ActionButtonProps) {
  const { run, isPending, result } = useAction();
  const [isAsking, setIsAsking] = useState(false);

  return (
    <div className={className}>
      {isAsking ? (
        <div role="group" aria-label={question} className="flex flex-wrap items-center gap-2">
          <p className="mr-1 text-sm">{question}</p>
          <Button
            autoFocus
            onClick={() => {
              setIsAsking(false);
              run(action);
            }}
          >
            {confirmLabel}
          </Button>
          <Button variant="secondary" onClick={() => setIsAsking(false)}>
            Jo
          </Button>
        </div>
      ) : (
        <Button
          variant={variant}
          aria-disabled={isPending}
          onClick={() => (question ? setIsAsking(true) : run(action))}
        >
          {isPending ? "Duke ruajtur…" : label}
        </Button>
      )}
      <p role="status" className={cn("text-sm", result?.ok ? "text-success" : "text-danger")}>
        {result && <span className="mt-2 block">{result.message}</span>}
      </p>
    </div>
  );
}
