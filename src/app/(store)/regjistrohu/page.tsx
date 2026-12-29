import type { Metadata } from "next";
import { AuthPanel } from "@/components/auth/auth-panel";
import { RegisterForm } from "@/components/auth/register-form";

export const metadata: Metadata = { title: "Krijo llogari" };

export default function RegisterPage({ searchParams }: PageProps<"/regjistrohu">) {
  return (
    <AuthPanel
      title="Krijo llogari"
      aside="Regjistrohu një herë, porosit sa herë të duash."
      searchParams={searchParams}
      alternative={{ question: "Ke llogari?", label: "Hyr", href: "/hyr" }}
    >
      {(returnTo) => <RegisterForm returnTo={returnTo} />}
    </AuthPanel>
  );
}
