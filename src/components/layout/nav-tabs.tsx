"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";

type NavTabsProps = { label: string; items: { name: string; href: string }[] };

/** Links to the sections of an area. The first one is the area's start page. */
export function NavTabs({ label, items }: NavTabsProps) {
  const pathname = usePathname();
  const isCurrent = (href: string) =>
    pathname === href || (href !== items[0].href && pathname.startsWith(`${href}/`));

  return (
    <nav aria-label={label} className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
      <ul className="flex gap-6 text-sm whitespace-nowrap">
        {items.map(({ name, href }) => (
          <li key={href}>
            <Link
              href={href}
              aria-current={isCurrent(href) ? "page" : undefined}
              className={cn(
                "flex h-12 items-center border-b-2 transition-colors",
                isCurrent(href)
                  ? "border-ink font-medium"
                  : "border-transparent text-muted hover:text-ink",
              )}
            >
              {name}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
