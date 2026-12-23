import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { GoldWaves } from "@/components/gold-waves";
import { Wordmark } from "@/components/wordmark";
import { setupStatus } from "@/lib/setup/db";
import { isDemoMode } from "@/lib/supabase/config";
import { SetupForm } from "./setup-form";

export const metadata: Metadata = { title: "Primeiro acesso" };

async function Content() {
  await connection();
  if (isDemoMode) {
    return <p className="text-center text-foreground/80">A plataforma está em modo demonstração. <Link className="text-gold underline" href="/app">Abrir a plataforma</Link></p>;
  }
  const s = await setupStatus();
  if (s.hasAdmin) {
    return <p className="text-center text-foreground/80">O primeiro acesso já foi feito. <Link className="text-gold underline" href="/entrar">Ir para o login</Link></p>;
  }
  return (
    <>
      <p className="mb-6 text-center text-sm text-foreground/80">Crie o login do administrador. Isso também prepara o banco de dados. Só pode ser feito uma vez.</p>
      {(!s.hasDb || !s.hasSecret) && (
        <p className="mb-4 rounded-lg border border-red-400/50 p-3 text-sm text-red-300">
          Configuração incompleta na Vercel: {!s.hasDb && "endereço do banco (POSTGRES_URL) "}{!s.hasSecret && "chave secreta (SUPABASE_SECRET_KEY)"}
        </p>
      )}
      {s.error && <p className="mb-4 rounded-lg border border-red-400/50 p-3 text-sm text-red-300">Erro ao acessar o banco: {s.error}</p>}
      <SetupForm />
    </>
  );
}

export default function FirstAccessPage() {
  return (
    <main className="relative flex-1 overflow-hidden bg-waves">
      <GoldWaves />
      <div className="relative mx-auto flex min-h-svh max-w-md flex-col items-center justify-center gap-8 px-5 pb-[calc(32px+var(--safe-bottom))] pt-[calc(32px+var(--safe-top))]">
        <Wordmark layout="stack" size="md" />
        <div className="card-gold w-full p-5 sm:p-8">
          <h1 className="mb-4 text-center font-display text-2xl font-semibold">Primeiro acesso</h1>
          <Suspense fallback={<div className="h-48" />}>
            <Content />
          </Suspense>
        </div>
      </div>
    </main>
  );
}
