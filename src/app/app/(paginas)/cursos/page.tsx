import type { Metadata } from "next";
import { CourseCard } from "@/components/course-card";
import { PageHeading } from "@/components/page-heading";
import { listCourses } from "@/lib/data";

export const metadata: Metadata = { title: "Cursos" };

export default async function CoursesPage() {
  const courses = await listCourses();
  return (
    <div>
      <PageHeading title="Cursos" subtitle="Todos os cursos e módulos da mentoria." />
      <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-5">
        {courses.map((c) => (
          <div key={c.id} className="space-y-2">
            <CourseCard course={c} />
            <p className="text-sm text-foreground/85">{c.title}{c.subtitle ? ` ${c.subtitle}` : ""}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
