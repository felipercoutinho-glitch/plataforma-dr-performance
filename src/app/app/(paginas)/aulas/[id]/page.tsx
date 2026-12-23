import { ChevronLeft, ChevronRight, FileText } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { bunnyEmbedUrl } from "@/lib/bunny";
import { getLesson } from "@/lib/data";
import { formatDateTime, formatMinutes } from "@/lib/format";
import { addComment } from "../../../actions";
import { CompleteButton } from "./complete-button";
import { VideoPlayer } from "./video-player";

export default async function LessonPage({ params }: PageProps<"/app/aulas/[id]">) {
  const { id } = await params;
  const lesson = await getLesson(id);
  if (!lesson) notFound();
  const embed = lesson.bunnyVideoId ? bunnyEmbedUrl(lesson.bunnyVideoId, lesson.lastPositionSeconds) : null;

  return (
    <div className="grid gap-6 lg:gap-8 lg:grid-cols-[1fr_340px]">
      <div className="space-y-6">
        <Link href={`/app/cursos/${lesson.course.slug}`} className="inline-flex items-center gap-1 text-gold"><ChevronLeft className="h-5 w-5" /> {lesson.course.title}</Link>
        <div className="aspect-video w-full overflow-hidden rounded-[20px] border border-white/12 bg-black shadow-[0_30px_80px_-30px_rgba(217,167,74,0.35)]">
          {embed ? (
            <VideoPlayer src={embed} title={lesson.title} lessonId={lesson.id} />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-4 px-6 text-center text-foreground/70">
              <Image src="/img/logo-dp.png" alt="" width={120} height={52} className="opacity-80" />
              O vídeo desta aula aparece aqui assim que for enviado.
            </div>
          )}
        </div>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <span className="chip bg-gold/14 text-gold-light">AULA {String(lesson.number).padStart(2, "0")}</span>
            <h1 className="mt-3 font-display text-2xl font-semibold leading-snug sm:text-3xl">{lesson.title}</h1>
            {lesson.durationMinutes ? <p className="mt-1 text-muted">{formatMinutes(lesson.durationMinutes)}</p> : null}
          </div>
          <CompleteButton lessonId={lesson.id} completed={lesson.completed} />
        </div>
        {lesson.description && <p className="max-w-3xl whitespace-pre-line text-[17px] leading-relaxed text-foreground/75">{lesson.description}</p>}
        <nav className="flex justify-between gap-4 border-t border-white/10 pt-5">
          {lesson.prevLessonId ? <Link href={`/app/aulas/${lesson.prevLessonId}`} className="flex min-h-11 items-center gap-1 text-gold-light"><ChevronLeft className="h-5 w-5" /> Aula anterior</Link> : <span />}
          {lesson.nextLessonId && <Link href={`/app/aulas/${lesson.nextLessonId}`} className="flex min-h-11 items-center gap-1 text-gold-light">Próxima aula <ChevronRight className="h-5 w-5" /></Link>}
        </nav>
        <section className="border-t border-white/10 pt-6">
          <h2 className="font-display text-xl font-semibold">Comentários e dúvidas</h2>
          <ul className="mt-4 space-y-3">
            {lesson.comments.length === 0 && <li className="text-sm text-muted">Seja o primeiro a comentar.</li>}
            {lesson.comments.map((c) => (
              <li key={c.id} className="card-dark p-4">
                <p className="text-sm"><span className="font-semibold text-gold-light">{c.authorName}</span> <span className="text-muted">· {formatDateTime(c.createdAt)}</span></p>
                <p className="mt-1 whitespace-pre-line">{c.body}</p>
              </li>
            ))}
          </ul>
          <form action={addComment.bind(null, lesson.id)} className="mt-4 space-y-3">
            <textarea name="body" required maxLength={4000} rows={3} placeholder="Escreva um comentário ou dúvida" className="input-dark w-full px-4 py-3 text-[16px] outline-none placeholder:text-foreground/45" />
            <button className="btn-gold h-12 px-6">Publicar</button>
          </form>
        </section>
      </div>
      <aside className="space-y-4">
        <div className="card-gold p-5 lg:sticky lg:top-[calc(100px+var(--safe-top))]">
          <h2 className="font-display text-lg font-semibold">Materiais da aula</h2>
          <ul className="mt-3 space-y-2">
            {lesson.materials.length === 0 && <li className="text-sm text-muted">Sem materiais nesta aula.</li>}
            {lesson.materials.map((m) => (
              <li key={m.url + m.name}>
                <a href={m.url} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-foreground/90 hover:text-gold-light">
                  <FileText className="h-5 w-5 shrink-0 text-gold" strokeWidth={1.5} /> {m.name}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  );
}
