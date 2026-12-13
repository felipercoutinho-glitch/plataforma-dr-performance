import { CalendarDays, Lock } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { LessonCard } from "@/lib/types";

export function LessonTile({ lesson }: { lesson: LessonCard }) {
  const locked = lesson.comingSoon;
  const label = `AULA ${String(lesson.number).padStart(2, "0")}`;
  const body = (
    <>
      <div className="relative aspect-[5/4] overflow-hidden">
        {lesson.thumbnailUrl ? (
          <Image src={lesson.thumbnailUrl} alt="" fill sizes="(max-width: 768px) 25vw, 14vw" className={`object-cover ${locked ? "grayscale brightness-75" : ""}`} />
        ) : (
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_30%,rgba(217,167,74,0.3),transparent_65%)]" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0b0a08] via-[#0b0a08]/30 to-transparent" />
        {locked && <Lock className="absolute left-1/2 top-[58%] h-6 w-6 -translate-x-1/2 text-foreground/90 sm:h-7 sm:w-7" strokeWidth={1.8} fill="rgba(255,255,255,0.15)" />}
      </div>
      <div className="relative -mt-4 flex flex-1 flex-col items-center px-2 pb-3 text-center">
        <span className={`whitespace-nowrap rounded-full border px-2 py-0.5 text-[10px] font-semibold tracking-wide sm:px-2.5 sm:text-sm ${locked ? "border-white/40 bg-black/80 text-foreground/90" : "border-gold bg-black/85 text-foreground"}`}>
          {label}
        </span>
        <p className={`mt-1.5 line-clamp-5 text-[11.5px] leading-tight sm:text-[14px] ${locked ? "text-foreground/85" : "font-medium text-foreground"}`}>{lesson.title}</p>
        <div className="mt-auto w-full pt-2.5">
          {locked ? (
            <span className="mx-auto flex w-fit items-center gap-1.5 rounded-full border border-gold/80 px-3 py-1 text-[12px] font-semibold text-gold-light sm:text-sm">
              <Lock className="hidden h-3.5 w-3.5 sm:block" /> Em breve
            </span>
          ) : (
            <>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/15">
                <div className="h-full rounded-full bg-gold-gradient" style={{ width: `${lesson.progressPct}%` }} />
              </div>
              <p className="mt-1.5 text-left text-[11px] text-foreground/85 sm:text-center sm:text-sm">{lesson.progressPct}% assistido</p>
            </>
          )}
        </div>
      </div>
    </>
  );
  const cls = `flex flex-col overflow-hidden rounded-xl border bg-[#0d0c0a] ${locked ? "border-white/25" : "border-gold/70 hover:shadow-[0_0_20px_rgba(217,167,74,0.3)]"}`;
  return locked ? <div className={cls}>{body}</div> : <Link href={`/app/aulas/${lesson.id}`} className={cls}>{body}</Link>;
}

export function ComingSoonCard() {
  return (
    <div className="relative col-span-3 flex flex-col justify-center overflow-hidden rounded-xl border border-gold/40 bg-[radial-gradient(ellipse_at_80%_80%,rgba(217,167,74,0.35),transparent_60%),#0d0c0a] p-5 sm:col-span-2">
      <div className="relative z-10 max-w-[60%] sm:max-w-none">
        <p className="flex items-start gap-3 font-display text-base font-semibold sm:text-xl">
          <CalendarDays className="h-6 w-6 shrink-0 text-gold" strokeWidth={1.5} /> Próximas aulas serão liberadas em breve.
        </p>
        <p className="mt-3 text-sm text-foreground/85 sm:max-w-[55%] sm:text-[15px]">Fique atento à agenda de conteúdos e aos comunicados na Comunidade.</p>
      </div>
      <div className="absolute bottom-3 right-3 w-[38%] max-w-[180px] rounded-lg border border-white/15 bg-black/80 p-3 shadow-2xl">
        <Image src="/img/logo-dp.png" alt="" width={90} height={39} className="mx-auto" />
        <p className="mt-1 text-center font-display text-[7px] tracking-[0.15em] text-foreground/80">DOUTOR PERFORMANCE</p>
        <p className="text-center font-display text-[6px] tracking-[0.3em] text-gold">MENTORING</p>
      </div>
    </div>
  );
}
