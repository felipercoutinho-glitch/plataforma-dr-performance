import Link from "next/link";
import { notFound } from "next/navigation";
import { btnDanger, btnPrimary, Card, Field, fileCls, inputCls, Notice } from "@/components/admin-ui";
import { getAdminLesson } from "@/lib/admin-data";
import { deleteLesson, updateLesson } from "../../actions";

export default async function AdminLessonPage({ params, searchParams }: PageProps<"/admin/aulas/[id]">) {
  const { id } = await params;
  const lesson = await getAdminLesson(id);
  if (!lesson) notFound();
  const materials = lesson.materials.map((m) => `${m.name} | ${m.url}`).join("\n");

  return (
    <div className="space-y-6">
      <div>
        <Link href={`/admin/cursos/${lesson.courseId}`} className="inline-flex min-h-11 items-center text-[15px] text-gold-light hover:text-gold">← {lesson.courseTitle}</Link>
        <p className="text-sm text-muted mt-2">{lesson.moduleTitle}</p>
        <h1 className="font-display text-[26px] font-semibold leading-tight sm:text-[32px]">{lesson.title}</h1>
      </div>
      <Notice searchParams={searchParams} />

      <Card>
        <form action={updateLesson.bind(null, lesson.id)} className="space-y-4">
          <Field label="Nome da aula">
            <input name="title" required defaultValue={lesson.title} className={inputCls} />
          </Field>
          <Field label="Descrição">
            <textarea name="description" rows={4} defaultValue={lesson.description ?? ""} className={inputCls} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-[1fr_160px]">
            <Field label="ID do vídeo no Bunny Stream" hint="Envie o MP4 (por exemplo, a gravação do Teams) para o Bunny Stream e cole aqui o Video ID.">
              <input name="bunny_video_id" defaultValue={lesson.bunnyVideoId ?? ""} placeholder="ex.: 3f8a1c2e-..." className={inputCls} />
            </Field>
            <Field label="Duração (min)">
              <input name="duration_minutes" type="number" min={0} defaultValue={lesson.durationMinutes ?? ""} className={inputCls} />
            </Field>
          </div>
          <Field label="Imagem da aula" hint="Aparece na grade Minhas Aulas. Até 4 MB.">
            <div className="flex items-center gap-4">
              {lesson.thumbnailUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={lesson.thumbnailUrl} alt="" className="h-16 w-20 rounded-lg object-cover border border-border" />
              )}
              <input name="thumb_file" type="file" accept="image/*" className={fileCls} />
            </div>
          </Field>
          <Field label="Materiais de apoio" hint='Um por linha, no formato "Nome | link". Ex.: Apostila do módulo 1 | https://...'>
            <textarea name="materials" rows={3} defaultValue={materials} className={inputCls} />
          </Field>
          <label className="flex min-h-11 items-center gap-3 text-[15px]">
            <input type="checkbox" name="published" defaultChecked={lesson.published} className="h-5 w-5 shrink-0 accent-[#d9a74a]" />
            Publicada (visível para os mentorandos)
          </label>
          <label className="flex min-h-11 items-center gap-3 text-[15px]">
            <input type="checkbox" name="coming_soon" defaultChecked={lesson.comingSoon} className="h-5 w-5 shrink-0 accent-[#d9a74a]" />
            Em breve (aparece com cadeado, ainda sem vídeo liberado)
          </label>
          <button className={btnPrimary}>Salvar aula</button>
        </form>
      </Card>

      <details className="text-sm">
        <summary className="flex min-h-11 cursor-pointer items-center text-muted hover:text-foreground">Excluir esta aula</summary>
        <form action={deleteLesson.bind(null, lesson.courseId, lesson.id)} className="mt-3">
          <button className={btnDanger}>Excluir aula</button>
        </form>
      </details>
    </div>
  );
}
