import type { Metadata } from "next";
import Link from "next/link";
import { btnPrimary, Card, inputCls, Notice } from "@/components/admin-ui";
import { listAdminCourses } from "@/lib/admin-data";
import { createCourse, seedLayoutAction } from "./actions";

export const metadata: Metadata = { title: "Painel" };

export default async function AdminCourses({ searchParams }: PageProps<"/admin">) {
  const courses = await listAdminCourses();
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Cursos e aulas</h1>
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
          <ul className="divide-y divide-border -my-2">
            {courses.map((c) => (
              <li key={c.id}>
                <Link href={`/admin/cursos/${c.id}`} className="flex items-center justify-between gap-4 py-3 hover:text-brand">
                  <span className="font-medium">{c.title}</span>
                  <span className="flex items-center gap-3 text-sm text-muted">
                    {c.modules} módulos · {c.lessons} aulas
                    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${c.published ? "bg-green-50 text-green-800" : "bg-border text-muted"}`}>
                      {c.published ? "Publicado" : "Rascunho"}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
