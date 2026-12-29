"use client";

import { Minus, Plus } from "lucide-react";

type QuantityStepperProps = {
  label: string;
  value: number;
  max: number;
  onChange: (value: number) => void;
};

const buttonStyle =
  "flex size-11 items-center justify-center rounded-full hover:bg-mist disabled:pointer-events-none disabled:text-muted/50";

export function QuantityStepper({ label, value, max, onChange }: QuantityStepperProps) {
  return (
    <div
      role="group"
      aria-label={label}
      className="inline-flex items-center rounded-full border border-line"
    >
      <button
        type="button"
        aria-label="Zvogëlo sasinë"
        disabled={value <= 1}
        // Above the limit, one click goes straight to what is still possible.
        onClick={() => onChange(Math.min(value - 1, max))}
        className={buttonStyle}
      >
        <Minus aria-hidden className="size-4" />
      </button>
      <span aria-live="polite" className="min-w-7 text-center text-sm font-medium tabular-nums">
        {value}
      </span>
      <button
        type="button"
        aria-label="Rrit sasinë"
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
        className={buttonStyle}
      >
        <Plus aria-hidden className="size-4" />
      </button>
    </div>
  );
}
