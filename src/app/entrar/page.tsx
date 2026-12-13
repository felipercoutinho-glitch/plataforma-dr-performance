import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { DemoBanner } from "@/components/demo-banner";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Entrar" };

async function LoginFormWithNext({ searchParams }: { searchParams: PageProps<"/entrar">["searchParams"] }) {
  const { next } = await searchParams;
  const target = typeof next === "string" && next.startsWith("/") && !next.startsWith("//") ? next : "/app";
  return <LoginForm next={target} />;
}

export default function LoginPage({ searchParams }: PageProps<"/entrar">) {
  return (
    <>
      <DemoBanner />
      <main className="flex-1 flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-sm">
          <Link href="/" className="block text-center font-semibold text-brand mb-8">
            Dr. Performance <span className="text-accent">Mentoring</span>
          </Link>
          <div className="rounded-2xl bg-surface border border-border p-7 shadow-sm">
            <h1 className="text-xl font-semibold">Entrar na área do mentorando</h1>
            <p className="text-sm text-muted mt-1 mb-6">Use o e-mail cadastrado na sua inscrição.</p>
            <Suspense fallback={<div className="h-40" />}>
              <LoginFormWithNext searchParams={searchParams} />
            </Suspense>
          </div>
        </div>
      </main>
    </>
  );
}
