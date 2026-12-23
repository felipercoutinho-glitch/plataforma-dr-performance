import type { Metadata } from "next";
import { ComingSoonCard, LessonTile } from "@/components/lesson-tile";
import { PageHeading } from "@/components/page-heading";
import { listMyLessons } from "@/lib/data";
import { LessonFilter } from "./lesson-filter";

export const metadata: Metadata = { title: "Minhas Aulas" };

const filters = [
  { value: "todas", label: "Todas as aulas" },
  { value: "andamento", label: "Em andamento" },
  { value: "concluidas", label: "Concluídas" },
  { value: "nao-iniciadas", label: "Não iniciadas" },
  { value: "em-breve", label: "Em breve" },
];

export default async function LessonsPage({ searchParams }: PageProps<"/app/aulas">) {
  const [{ filtro }, all] = await Promise.all([searchParams, listMyLessons()]);
  const value = typeof filtro === "string" && filters.some((f) => f.value === filtro) ? filtro : "todas";
  const lessons = all.filter((l) => {
    if (value === "andamento") return !l.comingSoon && l.progressPct > 0 && l.progressPct < 100;
    if (value === "concluidas") return !l.comingSoon && l.progressPct >= 100;
    if (value === "nao-iniciadas") return !l.comingSoon && l.progressPct === 0;
    if (value === "em-breve") return l.comingSoon;
    return true;
  });
  // Agrupa por curso, mantendo a ordem (o curso principal primeiro).
  const groups: { slug: string; title: string; lessons: typeof lessons }[] = [];
  for (const l of lessons) {
    const g = groups.find((x) => x.slug === l.courseSlug);
    if (g) g.lessons.push(l);
    else groups.push({ slug: l.courseSlug, title: l.courseTitle, lessons: [l] });
  }

  return (
    <div>
      <PageHeading title="Minhas Aulas" subtitle="Acesse, assista e evolua com a nossa metodologia.">
        <LessonFilter value={value} options={filters} />
      </PageHeading>
      {lessons.length === 0 ? (
        <p className="text-muted">Nenhuma aula nesta lista.</p>
      ) : (
        <div className="space-y-8">
          {groups.map((g) => (
            <section key={g.slug}>
              {groups.length > 1 && <h2 className="mb-3 font-display text-lg font-medium text-gold-light">{g.title}</h2>}
              <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4 xl:grid-cols-7">
                {g.lessons.map((l) => (
                  <LessonTile key={l.id} lesson={l} />
                ))}
                {g.lessons.some((l) => l.comingSoon) && <ComingSoonCard />}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
