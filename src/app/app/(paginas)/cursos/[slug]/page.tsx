import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LessonTile } from "@/components/lesson-tile";
import { getCourse } from "@/lib/data";

export default async function CoursePage({ params }: PageProps<"/app/cursos/[slug]">) {
  const { slug } = await params;
  const course = await getCourse(slug);
  if (!course) notFound();
  const pct = course.totalLessons ? Math.round((course.completedLessons / course.totalLessons) * 100) : 0;

  return (
    <div className="space-y-8">
      <div>
        <Link href="/app/cursos" className="inline-flex items-center gap-1 text-gold"><ChevronLeft className="h-5 w-5" /> Cursos</Link>
        <h1 className="mt-3 font-display text-3xl font-semibold leading-tight sm:text-[42px]">
          {course.title} {course.subtitle && <span className="text-gold-gradient">{course.subtitle}</span>}
        </h1>
        {course.description && <p className="mt-3 max-w-2xl text-[17px] leading-relaxed text-foreground/70">{course.description}</p>}
        {course.totalLessons === 0 ? (
          <p className="mt-5 max-w-xl rounded-xl border border-gold/40 bg-gold/10 p-3 text-sm">As aulas desta trilha serão liberadas em breve.</p>
        ) : course.hasAccess ? (
          <div className="mt-5 flex max-w-md items-center gap-3">
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/15"><div className="h-full rounded-full bg-gold-gradient" style={{ width: `${pct}%` }} /></div>
            <span className="text-sm text-foreground/85">{course.completedLessons} de {course.totalLessons} aulas</span>
          </div>
        ) : (
          <p className="mt-5 max-w-xl rounded-xl border border-gold/40 bg-gold/10 p-3 text-sm">Este curso ainda não está liberado para você. Fale com a equipe.</p>
        )}
      </div>
      {course.modules.map((m) => (
        <section key={m.id}>
          {course.modules.length > 1 && <h2 className="mb-3 font-display text-xl font-semibold">{m.title}</h2>}
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4 xl:grid-cols-7">
            {m.lessons.map((l) =>
              course.hasAccess ? (
                <LessonTile key={l.id} lesson={{ ...l, courseSlug: course.slug, courseTitle: course.title }} />
              ) : (
                <div key={l.id} className="opacity-50"><LessonTile lesson={{ ...l, comingSoon: true, courseSlug: course.slug, courseTitle: course.title }} /></div>
              ),
            )}
          </div>
        </section>
      ))}
    </div>
  );
}
