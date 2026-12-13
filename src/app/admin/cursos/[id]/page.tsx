import Link from "next/link";
import { notFound } from "next/navigation";
import { btnDanger, btnPrimary, btnSecondary, Card, Field, inputCls, Notice } from "@/components/admin-ui";
import { getAdminCourse } from "@/lib/admin-data";
import { formatMinutes } from "@/lib/format";
import { createLesson, createModule, deleteCourse, deleteModule, move, renameModule, updateCourse } from "../../actions";

export default async function AdminCoursePage({ params, searchParams }: PageProps<"/admin/cursos/[id]">) {
  const { id } = await params;
  const course = await getAdminCourse(id);
  if (!course) notFound();

  return (
    <div className="space-y-6">
      <div>
        <Link href="/admin" className="text-sm text-brand hover:underline">← Cursos</Link>
        <h1 className="text-2xl font-semibold mt-2">{course.title}</h1>
      </div>
      <Notice searchParams={searchParams} />

      <Card title="Dados do curso">
        <form action={updateCourse.bind(null, course.id)} className="space-y-4">
          <Field label="Nome">
            <input name="title" required defaultValue={course.title} className={inputCls} />
          </Field>
          <Field label="Complemento do nome" hint='Aparece abaixo do nome no card. Ex.: "da Clínica"'>
            <input name="subtitle" defaultValue={course.subtitle ?? ""} className={inputCls} />
          </Field>
          <Field label="Descrição">
            <textarea name="description" rows={3} defaultValue={course.description ?? ""} className={inputCls} />
          </Field>
          <Field label="Imagem do card (capa)" hint="Formato deitado (16:10), até 4 MB.">
            <div className="flex items-center gap-4">
              {course.coverUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={course.coverUrl} alt="" className="h-16 w-26 rounded-lg object-cover border border-border" />
              )}
              <input name="cover_file" type="file" accept="image/*" className="text-sm" />
            </div>
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="featured" defaultChecked={course.featured} className="h-4 w-4" />
              Mostrar em &quot;Cursos e Módulos em Destaque&quot;
            </label>
            <Field label="Selo do destaque" hint='Ex.: "NOVO CURSO"'>
              <input name="badge" defaultValue={course.badge ?? ""} className={inputCls} />
            </Field>
          </div>
          <Field label="Endereço do curso" hint={`Aparece no link: /app/cursos/${course.slug}`}>
            <input name="slug" defaultValue={course.slug} className={inputCls} />
          </Field>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="published" defaultChecked={course.published} className="h-4 w-4" />
            Publicado (visível para os mentorandos com acesso)
          </label>
          <div className="flex justify-between gap-3">
            <button className={btnPrimary}>Salvar curso</button>
          </div>
        </form>
      </Card>

      {course.modules.map((m, mi) => (
        <Card
          key={m.id}
          title={m.title}
          actions={
            <div className="flex gap-1">
              <form action={move.bind(null, "modules", m.id, "up", course.id)}>
                <button disabled={mi === 0} className={btnSecondary} aria-label="Subir módulo">↑</button>
              </form>
              <form action={move.bind(null, "modules", m.id, "down", course.id)}>
                <button disabled={mi === course.modules.length - 1} className={btnSecondary} aria-label="Descer módulo">↓</button>
              </form>
            </div>
          }
        >
          {m.lessons.length > 0 && (
            <ol className="divide-y divide-border border border-border rounded-lg mb-4">
              {m.lessons.map((l, li) => (
                <li key={l.id} className="flex items-center gap-3 px-3 py-2.5">
                  <Link href={`/admin/aulas/${l.id}`} className="flex-1 hover:text-brand">
                    {l.title}
                    {!l.published && <span className="ml-2 rounded-full bg-border px-2 py-0.5 text-xs text-muted">Rascunho</span>}
                    {!l.bunnyVideoId && <span className="ml-2 rounded-full bg-accent/15 px-2 py-0.5 text-xs">Sem vídeo</span>}
                  </Link>
                  <span className="text-sm text-muted">{formatMinutes(l.durationMinutes)}</span>
                  <form action={move.bind(null, "lessons", l.id, "up", course.id)}>
                    <button disabled={li === 0} className={btnSecondary} aria-label="Subir aula">↑</button>
                  </form>
                  <form action={move.bind(null, "lessons", l.id, "down", course.id)}>
                    <button disabled={li === m.lessons.length - 1} className={btnSecondary} aria-label="Descer aula">↓</button>
                  </form>
                </li>
              ))}
            </ol>
          )}
          <form action={createLesson.bind(null, course.id, m.id)} className="flex flex-col sm:flex-row gap-3">
            <input name="title" required placeholder="Nome da nova aula" className={inputCls} />
            <button className={btnPrimary}>Adicionar aula</button>
          </form>
          <details className="mt-4 text-sm">
            <summary className="cursor-pointer text-muted">Renomear ou excluir módulo</summary>
            <div className="mt-3 flex flex-col sm:flex-row gap-3">
              <form action={renameModule.bind(null, course.id, m.id)} className="flex flex-1 gap-3">
                <input name="title" required defaultValue={m.title} className={inputCls} />
                <button className={btnSecondary}>Renomear</button>
              </form>
              <form action={deleteModule.bind(null, course.id, m.id)}>
                <button className={btnDanger}>Excluir módulo e aulas</button>
              </form>
            </div>
          </details>
        </Card>
      ))}

      <Card title="Novo módulo">
        <form action={createModule.bind(null, course.id)} className="flex flex-col sm:flex-row gap-3">
          <input name="title" required placeholder="Ex.: Módulo 1 · Diagnóstico" className={inputCls} />
          <button className={btnPrimary}>Criar módulo</button>
        </form>
      </Card>

      <details className="text-sm">
        <summary className="cursor-pointer text-muted">Excluir este curso</summary>
        <form action={deleteCourse.bind(null, course.id)} className="mt-3">
          <button className={btnDanger}>Excluir curso, módulos e aulas</button>
        </form>
      </details>
    </div>
  );
}
