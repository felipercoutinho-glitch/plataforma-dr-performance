import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex-1 flex flex-col items-center justify-center gap-4 px-6 py-24 text-center">
      <h1 className="text-2xl font-semibold">Página não encontrada</h1>
      <p className="text-muted">O conteúdo pode ter mudado de lugar ou ainda não estar liberado para você.</p>
      <Link href="/app" className="rounded-lg bg-brand text-white px-4 py-2 font-semibold">Voltar ao início</Link>
    </main>
  );
}
