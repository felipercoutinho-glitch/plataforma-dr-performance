import Link from "next/link";
import { notFound } from "next/navigation";
import { bunnyEmbedUrl } from "@/lib/bunny";
import { getLesson } from "@/lib/data";
import { formatDateTime, formatMinutes } from "@/lib/format";
import { addComment } from "../../actions";
import { CompleteButton } from "./complete-button";

export default async function LessonPage({ params }: PageProps<"/app/aulas/[id]">) {
  const { id } = await params;
  const lesson = await getLesson(id);
  if (!lesson) notFound();
  const embed = lesson.bunnyVideoId ? bunnyEmbedUrl(lesson.bunnyVideoId) : null;
  const commentAction = addComment.bind(null, lesson.id);

  return (
    <div className="space-y-6">
      <Link href={`/app/cursos/${lesson.course.slug}`} className="text-sm text-brand hover:underline">
        ← {lesson.course.title}
      </Link>

      <div className="aspect-video w-full overflow-hidden rounded-xl bg-brand-strong">
        {embed ? (
          <iframe
            src={embed}
            title={lesson.title}
            loading="lazy"
            className="h-full w-full border-0"
            allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <div className="h-full w-full flex items-center justify-center text-white/70 text-sm px-6 text-center">
            O vídeo desta aula aparece aqui assim que for enviado.
          </div>
        )}
      </div>

      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div>
          <p className="text-sm text-muted">{lesson.moduleTitle}{lesson.durationMinutes ? ` · ${formatMinutes(lesson.durationMinutes)}` : ""}</p>
          <h1 className="text-2xl font-semibold mt-1">{lesson.title}</h1>
        </div>
        <CompleteButton lessonId={lesson.id} completed={lesson.completed} />
      </div>

      {lesson.description && <p className="text-foreground/90 max-w-3xl whitespace-pre-line">{lesson.description}</p>}

      {lesson.materials.length > 0 && (
        <section>
          <h2 className="font-semibold">Materiais</h2>
          <ul className="mt-2 space-y-2">
            {lesson.materials.map((m) => (
              <li key={m.url + m.name}>
                <a href={m.url} target="_blank" rel="noreferrer" className="text-brand hover:underline">{m.name}</a>
              </li>
            ))}
          </ul>
        </section>
      )}

      <nav className="flex justify-between gap-4 border-t border-border pt-6">
        {lesson.prevLessonId ? <Link href={`/app/aulas/${lesson.prevLessonId}`} className="text-brand hover:underline">← Aula anterior</Link> : <span />}
        {lesson.nextLessonId && <Link href={`/app/aulas/${lesson.nextLessonId}`} className="text-brand hover:underline">Próxima aula →</Link>}
      </nav>

      <section className="border-t border-border pt-6">
        <h2 className="font-semibold">Comentários e dúvidas</h2>
        <ul className="mt-4 space-y-4">
          {lesson.comments.length === 0 && <li className="text-sm text-muted">Seja o primeiro a comentar.</li>}
          {lesson.comments.map((c) => (
            <li key={c.id} className="rounded-xl bg-surface border border-border p-4">
              <p className="text-sm"><span className="font-medium">{c.authorName}</span> <span className="text-muted">· {formatDateTime(c.createdAt)}</span></p>
              <p className="mt-1 whitespace-pre-line">{c.body}</p>
            </li>
          ))}
        </ul>
        <form action={commentAction} className="mt-4 space-y-3">
          <textarea name="body" required maxLength={4000} rows={3} placeholder="Escreva um comentário ou dúvida" className="w-full rounded-lg border border-border bg-white px-3 py-2.5 outline-none focus:border-brand focus:ring-2 focus:ring-brand/20" />
          <button className="rounded-lg bg-brand text-white px-4 py-2 text-sm font-semibold hover:bg-brand-strong">Publicar</button>
        </form>
      </section>
    </div>
  );
}
