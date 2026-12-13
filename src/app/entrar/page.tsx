import { Users } from "lucide-react";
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
      empresariais que <strong className="font-semibold text-gold-light">escala resultados.</strong>
    </p>
  );
}

function FormHeader() {
  return (
    <div className="text-center">
      <h1 className="font-display text-3xl sm:text-[40px] font-semibold">Acesse sua conta</h1>
      <p className="mt-4 whitespace-nowrap text-[11px] tracking-[0.22em] text-foreground/85 sm:text-base sm:tracking-[0.28em]">ÁREA EXCLUSIVA DO MENTORADO</p>
      <div className="mx-auto mt-6 h-[3px] w-24 rounded bg-gold" />
    </div>
  );
}

export default function LoginPage({ searchParams }: PageProps<"/entrar">) {
  return (
    <>
      <DemoBanner />
      <main className="relative flex-1 overflow-hidden bg-waves">
        <GoldWaves />
        <div className="relative mx-auto flex min-h-[calc(100svh-0px)] max-w-6xl flex-col items-center justify-center px-6 py-12 md:grid md:grid-cols-2 md:gap-0 md:py-0">
          {/* Lado da marca */}
          <div className="flex flex-col items-center gap-8 md:pr-12">
            <Wordmark layout="stack" size="lg" />
            <Tagline />
          </div>

          {/* Formulário: card no celular, coluna com divisória no computador */}
          <div className="relative mt-10 w-full max-w-lg md:mt-0 md:max-w-none md:pl-12">
            <div className="absolute left-0 top-[-10%] hidden h-[120%] w-px bg-gradient-to-b from-transparent via-gold/70 to-transparent md:block" aria-hidden />
            <div className="rounded-[22px] border border-gold/60 bg-black/55 p-6 shadow-[0_-6px_30px_rgba(217,167,74,0.18)] backdrop-blur-sm sm:p-8 md:rounded-none md:border-0 md:bg-transparent md:p-0 md:shadow-none md:backdrop-blur-none">
              <FormHeader />
              <div className="mt-8">
                <Suspense fallback={<div className="h-64" />}>
                  <LoginFormWithNext searchParams={searchParams} />
                </Suspense>
              </div>
              <div className="mt-8 flex items-center justify-center gap-4 md:hidden">
                <Users className="h-9 w-9 text-gold" strokeWidth={1.5} />
                <span className="h-10 w-px bg-gold/70" />
                <span className="text-sm leading-tight text-foreground/90">Parte da<br />Comunidade<br />Dr. Performance Mentoring</span>
              </div>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
