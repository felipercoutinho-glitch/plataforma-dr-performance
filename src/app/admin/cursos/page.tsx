import type { Metadata } from "next";
import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { AdminTitle, btnPrimary, Card, inputCls, Notice, tone } from "@/components/admin-ui";
import { listAdminCourses } from "@/lib/admin-data";
import { createCourse, seedLayoutAction } from "../actions";

export const metadata: Metadata = { title: "Cursos e aulas" };

export default async function AdminCourses({ searchParams }: PageProps<"/admin/cursos">) {
  const courses = await listAdminCourses();
  return (
    <div className="space-y-6">
      <AdminTitle title="Cursos e aulas" subtitle="Toque em um curso para editar as informações, liberar aulas e trocar imagens." />
      <Notice searchParams={searchParams} />
      {courses.length === 0 && (
        <Card title="Montar a plataforma conforme o layout">
          <p className="mb-3 text-sm text-muted">Cria o Método Doutor Performance com as 13 aulas (todas em preto e branco, “Em breve”), as 5 trilhas da página inicial e as 8 pastas de materiais. Depois é só ir liberando cada aula.</p>
          <form action={seedLayoutAction}>
            <button className={btnPrimary}>Montar estrutura do layout</button>
          </form>
        </Card>
      )}
      <Card title="Novo curso">
        <form action={createCourse} className="flex flex-col sm:flex-row gap-3">
          <input name="title" required placeholder="Nome do curso" className={inputCls} />
          <button className={btnPrimary}>Criar curso</button>
        </form>
      </Card>
      <Card title={`Cursos (${courses.length})`}>
        {courses.length === 0 ? (
          <p className="text-muted text-sm">Nenhum curso ainda. Crie o primeiro acima.</p>
        ) : (
          <ul className="-mx-2 -my-2 space-y-1">
            {courses.map((c) => (
              <li key={c.id}>
                <Link href={`/admin/cursos/${c.id}`} className="group flex items-center gap-4 rounded-xl px-3 py-3.5 transition hover:bg-white/5">
                  <div className="min-w-0 flex-1">
                    <p className="font-medium">{c.title}</p>
                    <p className="mt-0.5 text-[13px] text-muted">{c.released} de {c.lessons} aulas liberadas</p>
                  </div>
                  <span className={c.published ? tone.ok : tone.idle}>{c.published ? "Publicado" : "Rascunho"}</span>
                  <ChevronRight className="h-5 w-5 shrink-0 text-foreground/40 transition group-hover:translate-x-0.5 group-hover:text-gold-light" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
