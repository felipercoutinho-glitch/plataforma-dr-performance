import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 px-6 py-24 text-center">
      <h1 className="font-display text-3xl font-semibold">Página não encontrada</h1>
      <p className="text-muted">O conteúdo pode ter mudado de lugar ou ainda não estar liberado para você.</p>
      <Link href="/app" className="btn-gold px-5 py-2.5">Voltar ao início</Link>
    </main>
  );
}
