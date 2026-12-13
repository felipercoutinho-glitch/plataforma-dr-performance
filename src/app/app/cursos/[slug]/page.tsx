import Link from "next/link";
import { notFound } from "next/navigation";
import { ProgressBar } from "@/components/progress-bar";
import { getCourse } from "@/lib/data";
import { formatMinutes } from "@/lib/format";

export default async function CoursePage({ params }: PageProps<"/app/cursos/[slug]">) {
  const { slug } = await params;
  const course = await getCourse(slug);
  if (!course) notFound();

  return (
    <div className="space-y-8">
      <div>
        <Link href="/app" className="text-sm text-brand hover:underline">← Meus cursos</Link>
        <h1 className="text-2xl font-semibold mt-3">{course.title}</h1>
        {course.description && <p className="text-muted mt-2 max-w-2xl">{course.description}</p>}
        {course.hasAccess ? (
          <div className="mt-5 max-w-md">
            <ProgressBar value={course.completedLessons} total={course.totalLessons} />
          </div>
        ) : (
          <p className="mt-5 rounded-lg bg-accent/10 border border-accent/30 p-3 text-sm max-w-xl">
            Este curso ainda não está liberado para você. Fale com a equipe para ter acesso.
          </p>
        )}
      </div>

      {course.modules.map((m) => (
        <section key={m.id} className="rounded-xl bg-surface border border-border overflow-hidden">
          <h2 className="px-5 py-4 font-semibold border-b border-border bg-background/60">{m.title}</h2>
          <ol>
            {m.lessons.map((l) => {
              const row = (
                <>
                  <span className={`h-6 w-6 shrink-0 rounded-full border flex items-center justify-center text-xs ${l.completed ? "bg-accent border-accent text-brand-strong" : "border-border text-muted"}`} aria-label={l.completed ? "Concluída" : "Não concluída"}>
                    {l.completed ? "✓" : ""}
                  </span>
                  <span className="flex-1">{l.title}</span>
                  <span className="text-sm text-muted">{formatMinutes(l.durationMinutes)}</span>
                </>
              );
              return (
                <li key={l.id} className="border-b border-border last:border-0">
                  {course.hasAccess ? (
                    <Link href={`/app/aulas/${l.id}`} className="flex items-center gap-4 px-5 py-3.5 hover:bg-background">{row}</Link>
                  ) : (
                    <div className="flex items-center gap-4 px-5 py-3.5 opacity-60">{row}</div>
                  )}
                </li>
              );
            })}
          </ol>
        </section>
      ))}
    </div>
  );
}
