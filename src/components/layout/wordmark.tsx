import Link from "next/link";
import { site } from "@/config/site";
import { cn } from "@/lib/cn";

export function Wordmark({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      aria-label={`${site.name}, faqja kryesore`}
      className={cn(
        "text-xl font-semibold tracking-[-0.04em] whitespace-nowrap",
        className,
      )}
    >
      {site.name}
    </Link>
  );
}
