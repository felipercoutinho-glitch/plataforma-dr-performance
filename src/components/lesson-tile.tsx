import { CalendarDays, Lock } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { LessonCard } from "@/lib/types";

export function LessonTile({ lesson }: { lesson: LessonCard }) {
  const locked = lesson.comingSoon;
  const label = `AULA ${String(lesson.number).padStart(2, "0")}`;
  const body = (
    <>
      <div className="relative aspect-[4/3] overflow-hidden">
        {lesson.thumbnailUrl ? (
          <Image src={lesson.thumbnailUrl} alt="" fill sizes="(max-width: 768px) 50vw, 25vw" className={`object-cover ${locked ? "grayscale brightness-75" : ""}`} />
        ) : (
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_30%,rgba(217,167,74,0.3),transparent_65%)]" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0c0c0e] via-[#0c0c0e]/25 to-transparent" />
        {locked && <Lock className="absolute left-1/2 top-[58%] h-6 w-6 -translate-x-1/2 text-foreground/90 sm:h-7 sm:w-7" strokeWidth={1.8} fill="rgba(255,255,255,0.15)" />}
      </div>
      <div className="relative -mt-4 flex flex-1 flex-col items-center px-3 pb-4 text-center">
        <span className={`whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide sm:text-[12px] ${locked ? "border-white/20 bg-black/80 text-foreground/90" : "border-gold/60 bg-black/85 text-foreground"}`}>
          {label}
        </span>
        <p className={`mt-2.5 line-clamp-5 text-[14px] leading-snug ${locked ? "text-foreground/70" : "font-medium text-foreground"}`}>{lesson.title}</p>
        <div className="mt-auto w-full pt-3.5">
          {locked ? (
            <span className="mx-auto flex w-fit items-center gap-1.5 rounded-full bg-gold/12 px-3 py-1 text-[12px] font-medium text-gold-light">
              Em breve
            </span>
          ) : (
            <>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/15">
                <div className="bar-grow h-full rounded-full bg-gold-gradient" style={{ width: `${lesson.progressPct}%` }} />
              </div>
              <p className="mt-2 text-[12px] tabular-nums text-foreground/65">{lesson.progressPct}% assistido</p>
            </>
          )}
        </div>
      </div>
    </>
  );
  const cls = `flex flex-col overflow-hidden rounded-[18px] border bg-[#0c0c0e] ${locked ? "border-white/10" : "lift border-gold/30"}`;
  return locked ? <div className={cls}>{body}</div> : <Link href={`/app/aulas/${lesson.id}`} className={cls}>{body}</Link>;
}

export function ComingSoonCard() {
  return (
    <div className="card-gold col-span-2 flex flex-col justify-center gap-3 p-6">
      <CalendarDays className="h-7 w-7 text-gold-light" strokeWidth={1.5} />
      <p className="font-display text-lg font-medium leading-snug sm:text-xl">Próximas aulas serão liberadas em breve.</p>
      <p className="max-w-sm text-[14px] leading-relaxed text-foreground/65">Fique atento à agenda de conteúdos e aos comunicados na Comunidade.</p>
    </div>
  );
}
