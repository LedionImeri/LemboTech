import type { Metadata } from "next";
import { Suspense } from "react";
import { PasswordForm } from "@/components/account/account-forms";
import { Container } from "@/components/ui/container";
import { Skeleton } from "@/components/ui/skeleton";
import { requireUser } from "@/server/auth/session";

export const metadata: Metadata = { title: "Ndrysho fjalëkalimin" };

type PasswordPageProps = PageProps<"/llogaria/fjalekalimi">;

export default function PasswordPage({ searchParams }: PasswordPageProps) {
  return (
    <Container className="max-w-xl py-10 lg:py-14">
      <h1 className="text-title font-semibold">Ndrysho fjalëkalimin</h1>
      <Suspense fallback={<Skeleton className="mt-8 h-80" />}>
        <Password searchParams={searchParams} />
      </Suspense>
    </Container>
  );
}

async function Password({ searchParams }: Pick<PasswordPageProps, "searchParams">) {
  await requireUser("/llogaria/fjalekalimi");
  const isChanged = (await searchParams).ndryshuar === "1";
  return (
    <>
      {isChanged && (
        <p role="status" className="mt-6 text-sm text-success">
          Fjalëkalimi u ndryshua. Pajisjet e tjera u shkyçën.
        </p>
      )}
      <PasswordForm />
    </>
  );
}
