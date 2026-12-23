import Link from "next/link";
import { Suspense } from "react";
import { HeaderIcons } from "@/components/shell/header-icons";
import { Wordmark } from "@/components/wordmark";

/**
 * Topo fixo do celular. O espaço superior (--safe-top) deixa a hora, o sinal e a
 * bateria do aparelho livres, para que o logo, o sino e a conta fiquem tocáveis.
 */
export function MobileHeader() {
  return (
    <header className="glass sticky top-0 z-30 border-b border-white/8 pt-(--safe-top) md:hidden">
      <div className="flex h-16 items-center justify-between gap-3 px-4">
        <Link href="/app" aria-label="Voltar ao início" className="flex h-12 min-w-0 items-center transition active:opacity-70">
          <Wordmark size="sm" />
        </Link>
        <Suspense fallback={<div className="h-11 w-24" />}>
          <HeaderIcons />
        </Suspense>
      </div>
    </header>
  );
}
