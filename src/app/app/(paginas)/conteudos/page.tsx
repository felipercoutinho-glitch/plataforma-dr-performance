import type { Metadata } from "next";
import { CourseCard } from "@/components/course-card";
import { PageHeading } from "@/components/page-heading";
import { listCourses } from "@/lib/data";

export const metadata: Metadata = { title: "Conteúdos" };

export default async function ContentsPage() {
  const courses = (await listCourses()).filter((c) => !c.featured);
  return (
    <div>
      <PageHeading title="Aulas de Conhecimento" subtitle="Trilhas por tema para aplicar na sua clínica." />
      <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-5">
        {courses.map((c) => (
          <CourseCard key={c.id} course={c} />
        ))}
      </div>
    </div>
  );
}
