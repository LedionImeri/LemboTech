import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { pageWindow } from "@/lib/catalog";
import { cn } from "@/lib/cn";

const cell = "flex size-11 items-center justify-center rounded-full text-sm tabular-nums";

type PaginationProps = {
  label: string;
  href: (page: number) => string;
  page: number;
  pageCount: number;
};

export function Pagination({ label, href, page, pageCount }: PaginationProps) {
  if (pageCount === 1) return null;

  const step = (target: number, stepLabel: string, icon: ReactNode) =>
    target >= 1 && target <= pageCount ? (
      <Link href={href(target)} aria-label={stepLabel} className={cn(cell, "hover:bg-mist")}>
        {icon}
      </Link>
    ) : (
      <span aria-hidden className={cn(cell, "text-line")}>
        {icon}
      </span>
    );

  return (
    <nav aria-label={label} className="mt-16 flex items-center justify-center gap-0.5 sm:gap-1">
      {step(page - 1, "Faqja e mëparshme", <ChevronLeft aria-hidden className="size-5" />)}
      {pageWindow(page, pageCount).map((target, index) =>
        target === null ? (
          <span key={`gap-${index}`} aria-hidden className="w-5 text-center text-muted">
            …
          </span>
        ) : (
          <Link
            key={target}
            href={href(target)}
            aria-label={`Faqja ${target}`}
            aria-current={target === page ? "page" : undefined}
            className={cn(cell, target === page ? "bg-ink text-paper" : "hover:bg-mist")}
          >
            {target}
          </Link>
        ),
      )}
      {step(page + 1, "Faqja tjetër", <ChevronRight aria-hidden className="size-5" />)}
    </nav>
  );
}
