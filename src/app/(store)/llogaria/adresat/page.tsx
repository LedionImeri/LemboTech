import type { Metadata } from "next";
import { Suspense } from "react";
import { AddressForm, DeleteAddress } from "@/components/account/account-forms";
import { Container } from "@/components/ui/container";
import { Skeleton } from "@/components/ui/skeleton";
import { MAX_ADDRESSES } from "@/lib/validation/account";
import { getAddresses } from "@/server/account/addresses";
import { requireUser } from "@/server/auth/session";

export const metadata: Metadata = { title: "Adresat e mia" };

export default function AddressesPage() {
  return (
    <Container className="max-w-3xl py-10 lg:py-14">
      <h1 className="text-title font-semibold">Adresat e mia</h1>
      <p className="mt-3 text-sm text-muted">
        Ky është projekt demonstrues. Përdor të dhëna të trilluara, jo adresën tënde të vërtetë.
      </p>
      <Suspense fallback={<Skeleton className="mt-8 h-80" />}>
        <Addresses />
      </Suspense>
    </Container>
  );
}

async function Addresses() {
  const user = await requireUser("/llogaria/adresat");
  const addresses = await getAddresses(user.id);

  return (
    <>
      {addresses.length > 0 && (
        <ul className="mt-8 grid gap-4">
          {addresses.map(({ id, ...address }) => (
            <li key={id} className="rounded-card border border-line p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <address className="min-w-0 text-sm break-words not-italic">
                  <p className="font-medium">
                    {address.firstName} {address.lastName}
                    {address.isDefault && (
                      <span className="ml-3 rounded-full bg-mist px-3 py-1 text-xs font-normal">
                        Kryesore
                      </span>
                    )}
                  </p>
                  <p className="mt-2">{address.street}</p>
                  <p>{[address.postalCode, address.city].filter(Boolean).join(" ")}</p>
                  <p className="text-muted">{address.phone}</p>
                </address>
                <DeleteAddress id={id} />
              </div>
              <details className="mt-3 text-sm">
                <summary className="w-fit cursor-pointer text-muted hover:text-ink">Ndrysho</summary>
                <AddressForm
                  // The default can also change through another address.
                  key={String(address.isDefault)}
                  id={id}
                  defaults={address}
                />
              </details>
            </li>
          ))}
        </ul>
      )}
      {addresses.length < MAX_ADDRESSES ? (
        <section aria-labelledby="new-address" className="mt-10">
          <h2 id="new-address" className="text-lg font-semibold">
            Shto adresë
          </h2>
          <AddressForm
            defaults={{
              firstName: user.firstName,
              lastName: user.lastName,
              phone: user.phone ?? "",
              city: "",
              street: "",
              postalCode: "",
              isDefault: false,
            }}
          />
        </section>
      ) : (
        <p className="mt-10 text-sm text-muted">Ke arritur kufirin prej {MAX_ADDRESSES} adresash.</p>
      )}
    </>
  );
}
