import Link from "next/link";
import { ProgressBar } from "@/components/progress-bar";
import { getCurrentUser, listAnnouncements, listCourses, listUpcomingEvents } from "@/lib/data";
import { formatDateTime } from "@/lib/format";

export default async function Dashboard() {
  const [user, courses, events, announcements] = await Promise.all([
    getCurrentUser(),
    listCourses(),
    listUpcomingEvents(3),
    listAnnouncements(1),
  ]);
  const mine = courses.filter((c) => c.hasAccess);
  const others = courses.filter((c) => !c.hasAccess);
  const resume = mine.find((c) => c.completedLessons > 0 && c.completedLessons < c.totalLessons) ?? mine[0];
  const firstName = user?.name.split(" ")[0] ?? "";

  return (
    <div className="space-y-10">
      <section>
        <h1 className="text-2xl font-semibold">Olá, {firstName}!</h1>
        {resume?.nextLessonId && (
          <Link href={`/app/aulas/${resume.nextLessonId}`} className="mt-4 flex items-center justify-between gap-4 rounded-xl bg-brand text-white p-5 hover:bg-brand-strong">
            <div>
              <p className="text-sm text-white/70">Continuar de onde parou</p>
              <p className="font-semibold mt-1">{resume.title}</p>
            </div>
            <span className="rounded-lg bg-accent text-brand-strong px-4 py-2 text-sm font-semibold whitespace-nowrap">Assistir</span>
          </Link>
        )}
      </section>

      <div className="grid gap-10 lg:grid-cols-3">
        <section className="lg:col-span-2 space-y-4">
          <h2 className="text-lg font-semibold">Meus cursos</h2>
          {mine.length === 0 && <p className="text-muted">Você ainda não tem cursos liberados.</p>}
          {mine.map((c) => (
            <Link key={c.id} href={`/app/cursos/${c.slug}`} className="block rounded-xl bg-surface border border-border p-5 hover:border-brand/40">
              <h3 className="font-semibold">{c.title}</h3>
              {c.description && <p className="text-sm text-muted mt-1">{c.description}</p>}
              <div className="mt-4">
                <ProgressBar value={c.completedLessons} total={c.totalLessons} />
                <p className="text-xs text-muted mt-1">
                  {c.completedLessons} de {c.totalLessons} aulas concluídas
                </p>
              </div>
            </Link>
          ))}
          {others.length > 0 && (
            <>
              <h2 className="text-lg font-semibold pt-4">Outros cursos</h2>
              {others.map((c) => (
                <div key={c.id} className="rounded-xl border border-dashed border-border p-5">
                  <h3 className="font-semibold">{c.title}</h3>
                  {c.description && <p className="text-sm text-muted mt-1">{c.description}</p>}
                  <p className="text-xs text-muted mt-3">Fale com a equipe para liberar este curso.</p>
                </div>
              ))}
            </>
          )}
        </section>

        <aside className="space-y-8">
          <section>
            <div className="flex items-baseline justify-between">
              <h2 className="text-lg font-semibold">Próximos encontros</h2>
              <Link href="/app/agenda" className="text-sm text-brand hover:underline">Ver agenda</Link>
            </div>
            <ul className="mt-3 space-y-3">
              {events.length === 0 && <li className="text-sm text-muted">Nenhum encontro marcado.</li>}
              {events.map((e) => (
                <li key={e.id} className="rounded-xl bg-surface border border-border p-4">
                  <p className="text-xs font-medium text-accent uppercase tracking-wide">{formatDateTime(e.startsAt)}</p>
                  <p className="font-medium mt-1">{e.title}</p>
                </li>
              ))}
            </ul>
          </section>
          {announcements[0] && (
            <section>
              <h2 className="text-lg font-semibold">Último aviso</h2>
              <div className="mt-3 rounded-xl bg-surface border border-border p-4">
                <p className="font-medium">{announcements[0].title}</p>
                <p className="text-sm text-muted mt-1 line-clamp-3">{announcements[0].body}</p>
                <Link href="/app/comunidade" className="text-sm text-brand hover:underline mt-2 inline-block">Ver todos</Link>
              </div>
            </section>
          )}
        </aside>
      </div>
    </div>
  );
}
