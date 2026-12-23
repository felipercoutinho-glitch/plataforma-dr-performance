import type { Metadata } from "next";
import { PageHeading } from "@/components/page-heading";
import { getCurrentUser } from "@/lib/data";
import { PasswordForm } from "./password-form";

export const metadata: Metadata = { title: "Minha conta" };

export default async function AccountPage() {
  const user = await getCurrentUser();
  return (
    <div className="max-w-xl">
      <PageHeading title="Minha conta" />
      <div className="card-gold space-y-1 p-5">
        <p className="truncate font-display text-xl font-semibold">{user?.name}</p>
        <p className="truncate text-foreground/65">{user?.email}</p>
      </div>
      <div className="card-dark mt-4 p-5">
        <h2 className="mb-3 font-display text-lg font-semibold">Trocar senha</h2>
        <PasswordForm />
      </div>
    </div>
  );
}
