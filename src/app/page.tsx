import Link from "next/link";
import { DemoBanner } from "@/components/demo-banner";

const features = [
  { title: "Aulas em vídeo", text: "Cursos organizados em módulos, com player protegido e materiais de apoio." },
  { title: "Seu progresso", text: "Veja o que já concluiu e continue exatamente de onde parou." },
  { title: "Encontros ao vivo", text: "Agenda dos encontros com link direto e as gravações logo depois." },
  { title: "Comunidade", text: "Avisos da mentoria e comentários em cada aula." },
];

export default function Home() {
  return (
    <>
      <DemoBanner />
      <header className="bg-brand text-white">
        <div className="mx-auto max-w-5xl px-6 py-5 flex items-center justify-between">
          <span className="font-semibold tracking-tight">Dr. Performance <span className="text-accent">Mentoring</span></span>
          <Link href="/entrar" className="rounded-lg bg-white/10 hover:bg-white/20 px-4 py-2 text-sm font-medium">
            Entrar
          </Link>
        </div>
        <div className="mx-auto max-w-5xl px-6 pt-10 pb-20">
          <h1 className="text-4xl sm:text-5xl font-semibold leading-tight max-w-2xl">
            Sua mentoria de alta performance, em um só lugar.
          </h1>
          <p className="mt-5 text-lg text-white/80 max-w-xl">
            Aulas, gravações dos encontros, agenda e comunidade. No computador ou no celular.
          </p>
          <div className="mt-8 flex gap-3">
            <Link href="/app" className="rounded-lg bg-accent text-brand-strong px-5 py-3 font-semibold hover:brightness-105">
              Acessar a área do mentorando
            </Link>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-6 py-16 grid gap-6 sm:grid-cols-2">
        {features.map((f) => (
          <div key={f.title} className="rounded-xl bg-surface border border-border p-6">
            <h2 className="font-semibold text-lg">{f.title}</h2>
            <p className="mt-2 text-muted">{f.text}</p>
          </div>
        ))}
      </main>
      <footer className="mt-auto border-t border-border py-6 text-center text-sm text-muted">
        © Dr. Performance Mentoring
      </footer>
    </>
  );
}
