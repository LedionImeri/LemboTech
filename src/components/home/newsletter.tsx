"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { TextField } from "@/components/ui/field";
import { emailSchema } from "@/lib/validation/auth";

/** Demo only: checks the address and says openly that nothing is stored or sent. */
export function Newsletter() {
  const [error, setError] = useState<string>();
  const [isDone, setIsDone] = useState(false);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = emailSchema.safeParse(new FormData(event.currentTarget).get("email"));
    setError(result.error?.issues[0]?.message);
    setIsDone(result.success);
  }

  return (
    <section aria-labelledby="newsletter-title" className="border-t border-line">
      <Container className="grid gap-8 py-16 md:grid-cols-2 md:items-center lg:py-20">
        <div>
          <h2 id="newsletter-title" className="text-title font-semibold">
            Lajme dhe oferta me email
          </h2>
          <p className="mt-3 max-w-md text-muted">
            Ky formular është demonstrim: adresa nuk ruhet dhe nuk dërgohet asnjë
            email.
          </p>
        </div>
        <div>
          <div role="status">
            {isDone && (
              <p className="rounded-card bg-mist px-6 py-5">
                Faleminderit! Në një dyqan të vërtetë, abonimi yt do të ishte kryer.
              </p>
            )}
          </div>
          {!isDone && (
            <form
              noValidate
              onSubmit={onSubmit}
              className="flex flex-col gap-3 sm:flex-row sm:items-start"
            >
              <TextField
                label="Email"
                name="email"
                type="email"
                autoComplete="email"
                error={error}
                className="flex-1"
              />
              <Button type="submit" className="h-12 sm:mt-7">
                Abonohu
              </Button>
            </form>
          )}
        </div>
      </Container>
    </section>
  );
}
