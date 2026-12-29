import type { Metadata } from "next";
import { AuthPanel } from "@/components/auth/auth-panel";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = { title: "Hyr" };

export default function LoginPage({ searchParams }: PageProps<"/hyr">) {
  return (
    <AuthPanel
      title="Hyr në llogari"
      aside="Porositë, adresat dhe të dhënat e tua në një vend."
      searchParams={searchParams}
      alternative={{
        question: "Nuk ke llogari?",
        label: "Regjistrohu",
        href: "/regjistrohu",
      }}
    >
      {(returnTo) => <LoginForm returnTo={returnTo} />}
    </AuthPanel>
  );
}
