import type { Metadata } from "next";
import { Suspense } from "react";
import { DemoBanner } from "@/components/demo-banner";
import { GoldWaves } from "@/components/gold-waves";
import { Wordmark } from "@/components/wordmark";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Entrar" };

async function LoginFormWithNext({ searchParams }: { searchParams: PageProps<"/entrar">["searchParams"] }) {
  const { next } = await searchParams;
  const target = typeof next === "string" && next.startsWith("/") && !next.startsWith("//") ? next : "/app";
  return <LoginForm next={target} />;
}

function Tagline() {
  return (
    <p className="text-center text-[17px] sm:text-[26px] leading-snug text-foreground">
      A comunidade de fisioterapeutas
      <br />
      empresários que <strong className="font-semibold text-gold-light">escala resultados.</strong>
    </p>
  );
}

function FormHeader() {
  return (
    <div className="text-center">
      <h1 className="font-display text-[28px] sm:text-[38px] font-semibold">Acesse sua conta</h1>
      <p className="mt-3 whitespace-nowrap text-[11px] tracking-[0.22em] text-foreground/85 sm:text-base sm:tracking-[0.28em]">ÁREA EXCLUSIVA DO MENTORADO</p>
      <div className="mx-auto mt-5 h-[3px] w-16 rounded bg-gold" />
    </div>
  );
}

export default function LoginPage({ searchParams }: PageProps<"/entrar">) {
  return (
    <>
      <DemoBanner />
      <main className="relative flex-1 overflow-hidden bg-waves">
        <GoldWaves />
        <div className="relative mx-auto flex min-h-svh max-w-6xl flex-col items-center justify-center px-6 pb-[calc(32px+var(--safe-bottom))] pt-[calc(32px+var(--safe-top))] lg:grid lg:grid-cols-2 lg:gap-0">
          {/* Lado da marca */}
          <div className="flex flex-col items-center gap-8 lg:pr-12">
            <div className="lg:hidden"><Wordmark layout="stack" size="side" /></div>
            <div className="hidden lg:block"><Wordmark layout="stack" size="lg" /></div>
            <div className="hidden lg:block"><Tagline /></div>
          </div>

          {/* Formulário: card no celular, coluna com divisória no computador */}
          <div className="relative mt-9 w-full max-w-md lg:mt-0 lg:max-w-none lg:pl-12">
            <div className="absolute left-0 top-[-10%] hidden h-[120%] w-px bg-gradient-to-b from-transparent via-gold/70 to-transparent lg:block" aria-hidden />
            <div className="rise">
              <FormHeader />
              <div className="mt-8">
                <Suspense fallback={<div className="h-64" />}>
                  <LoginFormWithNext searchParams={searchParams} />
                </Suspense>
              </div>
              <p className="mt-9 text-center text-[15px] leading-relaxed text-foreground/70 lg:hidden">
                A comunidade de fisioterapeutas
                <br />
                empresários que <strong className="font-semibold text-gold-light">escala resultados.</strong>
              </p>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
