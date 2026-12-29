import { User } from "lucide-react";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/button";
import { getCurrentUser } from "@/server/auth/session";

const linkStyle = "flex h-11 items-center gap-2 text-sm font-medium hover:text-muted";

export async function AccountMenu() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <nav aria-label="Llogaria" className="flex items-center gap-4 sm:gap-6">
        <Link href="/hyr" className={linkStyle}>
          Hyr
        </Link>
        <ButtonLink href="/regjistrohu" className="hidden h-10 sm:inline-flex">
          Krijo llogari
        </ButtonLink>
      </nav>
    );
  }

  return (
    <nav aria-label="Llogaria" className="flex items-center gap-4 sm:gap-6">
      {user.role === "ADMIN" && (
        <Link href="/admin" className={linkStyle}>
          Administrimi
        </Link>
      )}
      <Link href="/llogaria" className={linkStyle}>
        <User aria-hidden className="size-5 shrink-0" strokeWidth={1.75} />
        <span className="max-w-48 truncate max-sm:sr-only">{user.firstName}</span>
      </Link>
    </nav>
  );
}
