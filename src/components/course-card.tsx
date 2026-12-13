import Image from "next/image";
import Link from "next/link";
import type { CourseSummary } from "@/lib/types";

/** Card de trilha/curso (seção "Aulas de Conhecimento"). */
export function CourseCard({ course, className = "" }: { course: CourseSummary; className?: string }) {
  return (
    <Link
      href={`/app/cursos/${course.slug}`}
      className={`group relative block aspect-[16/10] overflow-hidden rounded-2xl border border-gold/70 bg-surface-2 shadow-[0_0_18px_rgba(217,167,74,0.12)] transition hover:shadow-[0_0_26px_rgba(217,167,74,0.35)] ${className}`}
    >
      {course.coverUrl ? (
        <Image src={course.coverUrl} alt={[course.title, course.subtitle].filter(Boolean).join(" ")} fill sizes="(max-width: 768px) 60vw, 20vw" className="object-cover transition duration-300 group-hover:scale-[1.03]" />
      ) : (
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_20%,rgba(217,167,74,0.35),transparent_60%)]" />
      )}
      {!course.coverUrl && (
        <div className="absolute inset-x-0 bottom-0 p-4">
          <p className="font-display text-base font-semibold uppercase leading-tight text-foreground">{course.title}</p>
          {course.subtitle && <p className="text-sm text-foreground/85">{course.subtitle}</p>}
        </div>
      )}
      {!course.hasAccess && <span className="absolute right-2 top-2 rounded-full bg-black/70 px-2 py-0.5 text-[11px] text-gold">Bloqueado</span>}
    </Link>
  );
}
