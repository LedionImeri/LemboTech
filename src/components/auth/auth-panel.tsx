import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { Container } from "@/components/ui/container";
import { Skeleton } from "@/components/ui/skeleton";
import { safeReturnPath } from "@/lib/return-path";
import { getCurrentUser } from "@/server/auth/session";

type AuthPanelProps = {
  title: string;
  aside: string;
  searchParams: Promise<{ vazhdo?: string | string[] }>;
  /** The other page: login links to registration and the reverse. */
  alternative: { question: string; label: string; href: string };
  children: (returnTo: string) => ReactNode;
};

/** Shared frame of the login and registration pages. */
export function AuthPanel({ title, aside, ...content }: AuthPanelProps) {
  return (
    <Container className="grid gap-12 py-10 lg:grid-cols-2 lg:gap-16 lg:py-16">
      <div className="mx-auto w-full max-w-md lg:py-8">
        <h1 className="text-title font-semibold">{title}</h1>
        <Suspense fallback={<Skeleton className="mt-8 h-80" />}>
          <AuthContent {...content} />
        </Suspense>
      </div>
      <div className="hidden min-h-[36rem] items-end rounded-panel bg-ink p-12 text-paper lg:flex">
        <p className="max-w-sm text-title font-semibold text-balance">{aside}</p>
      </div>
    </Container>
  );
}

async function AuthContent({
  searchParams,
  alternative,
  children,
}: Omit<AuthPanelProps, "title" | "aside">) {
  const { vazhdo } = await searchParams;
  const returnTo = safeReturnPath(vazhdo);
  if (await getCurrentUser()) redirect(returnTo);

  const href = vazhdo
    ? `${alternative.href}?vazhdo=${encodeURIComponent(returnTo)}`
    : alternative.href;
  return (
    <>
      {children(returnTo)}
      <p className="mt-8 text-sm text-muted">
        {alternative.question}{" "}
        <Link href={href} className="font-medium text-ink underline underline-offset-4">
          {alternative.label}
        </Link>
      </p>
    </>
  );
}
