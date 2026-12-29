import type { Metadata } from "next";
import { Suspense } from "react";
import { ProfileForm } from "@/components/account/account-forms";
import { Container } from "@/components/ui/container";
import { Skeleton } from "@/components/ui/skeleton";
import { requireUser } from "@/server/auth/session";

export const metadata: Metadata = { title: "Të dhënat personale" };

export default function ProfilePage() {
  return (
    <Container className="max-w-xl py-10 lg:py-14">
      <h1 className="text-title font-semibold">Të dhënat personale</h1>
      <Suspense fallback={<Skeleton className="mt-8 h-80" />}>
        <Profile />
      </Suspense>
    </Container>
  );
}

async function Profile() {
  const { firstName, lastName, phone, email } = await requireUser("/llogaria/te-dhenat");
  return (
    <>
      <p className="mt-3 text-sm break-words text-muted">
        Email-i yt është {email}. Me të hyn në llogari dhe nuk mund të ndryshohet.
      </p>
      <ProfileForm defaults={{ firstName, lastName, phone: phone ?? "" }} />
    </>
  );
}
