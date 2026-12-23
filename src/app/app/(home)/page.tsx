import { Bell, CalendarDays, Download, Layers, Play, PlayCircle, Users, type LucideIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { CourseCard } from "@/components/course-card";
import { ProgressRing } from "@/components/progress-ring";
import { SectionTitle } from "@/components/section-title";
import { Wordmark } from "@/components/wordmark";
import { listCourses, listMyLessons, listUpcomingEvents } from "@/lib/data";
import { formatWeekdayHour } from "@/lib/format";

function Tile({ href, icon: Icon, short, line1, line2, className = "" }: { href: string; icon: LucideIcon; short: string; line1: string; line2: string; className?: string }) {
  return (
    <Link href={href} className={`card-dark lift flex min-w-0 flex-col items-center justify-center gap-2 px-1 py-3.5 text-center sm:gap-2.5 sm:py-5 xl:flex-row xl:justify-start xl:gap-3 xl:px-4 xl:py-4 xl:text-left ${className}`}>
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gold/12 text-gold-light sm:h-12 sm:w-12">
        <Icon className="h-5 w-5 sm:h-6 sm:w-6" strokeWidth={1.6} />
      </span>
      <span className="text-[11px] font-medium leading-tight tracking-tight sm:hidden">{short}</span>
      <span className="hidden text-[14px] font-medium leading-snug sm:block xl:text-[15px]">
        {line1}
        <br />
        <span className="font-normal text-foreground/65">{line2}</span>
      </span>
    </Link>
  );
}

export default async function Home() {
  const [courses, events, lessons] = await Promise.all([listCourses(), listUpcomingEvents(1), listMyLessons()]);
  const featured = courses.find((c) => c.featured && c.hasAccess) ?? courses.find((c) => c.featured);
  const trilhas = courses.filter((c) => !c.featured);
  const resume = featured?.nextLessonId ? featured : courses.find((c) => c.hasAccess && c.nextLessonId);
  const nextEvent = events[0];
  const mine = courses.filter((c) => c.hasAccess);
  const total = mine.reduce((n, c) => n + c.totalLessons, 0);
  const done = mine.reduce((n, c) => n + c.completedLessons, 0);
  const pct = total ? Math.round((done / total) * 100) : 0;
  const upcoming = lessons.filter((l) => l.comingSoon).length;
  const current = resume?.nextLessonId ? lessons.find((l) => l.id === resume.nextLessonId) : undefined;
  const resumeHref = current ? `/app/aulas/${current.id}` : "/app/aulas";

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Destaque principal */}
      <section className="relative overflow-hidden">
        {/* Foto dos mentores, inteira e com os nomes visíveis */}
        <div className="relative aspect-[810/568] w-full sm:absolute sm:right-0 sm:top-0 sm:w-[57%] xl:w-[52%]">
          <Image src="/img/hero-mentores.jpg" alt="Dr. Felipe Coutinho e Dr. Moisés Rodrigues" fill priority sizes="60vw" className="object-cover" />
          <div className="absolute inset-y-0 left-0 hidden w-1/5 bg-gradient-to-r from-background to-transparent sm:block" />
          <div className="absolute inset-x-0 bottom-0 h-1/5 bg-gradient-to-t from-background to-transparent" />
        </div>
        <div className="relative px-5 pb-6 pt-0 sm:px-8 sm:pt-6 md:pt-[calc(24px+var(--safe-top))] lg:px-12 lg:pt-14">
          <div className="hidden pr-24 md:block lg:hidden">
            <Wordmark size="sm" />
          </div>
          <h1 className="rise -mt-3 max-w-[18ch] font-display text-[27px] font-semibold leading-[1.12] text-foreground/90 drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)] sm:mt-9 sm:max-w-[15ch] sm:text-[32px] lg:mt-6 lg:max-w-[15ch] lg:text-[44px]">
            A comunidade de fisioterapeutas empresários que <em className="text-gold-gradient font-bold">escala resultados.</em>
          </h1>
          <div className="mt-5 h-[3px] w-14 rounded bg-gold" />
          <p className="mt-4 text-[11.5px] leading-7 tracking-[0.22em] text-foreground/85 sm:text-sm">
            ESTRATÉGIA • GESTÃO
            <br />
            PROCESSOS • CRESCIMENTO
          </p>
          <div className="rise mt-7 grid grid-cols-4 gap-2 sm:mt-10 sm:grid-cols-5 sm:gap-3 lg:mt-16 xl:mt-24 xl:gap-4" style={{ "--i": 1 } as React.CSSProperties}>
            <Tile href={resumeHref} icon={PlayCircle} short="Continuar" line1="Continuar" line2="assistindo" className="hidden sm:flex" />
            <Tile href="/app/aulas" icon={Layers} short="Aulas" line1="Minhas" line2="aulas" />
            <Tile href="/app/agenda" icon={CalendarDays} short="Agenda" line1="Agenda" line2="de encontros" />
            <Tile href="/app/comunidade" icon={Users} short="Comunidade" line1="Comunidade" line2="Premium" />
            <Tile href="/app/materiais" icon={Download} short="Materiais" line1="Materiais" line2="e ferramentas" />
          </div>
        </div>
      </section>

      <div className="space-y-9 px-5 sm:space-y-11 sm:px-8 lg:px-12">
        {/* Evolução, próxima aula e próximo encontro */}
        <section className="rise grid gap-3 sm:gap-4 md:grid-cols-2 xl:grid-cols-[1.05fr_1.3fr_1.1fr]" style={{ "--i": 2 } as React.CSSProperties}>
          <div className="card-gold flex items-center gap-5 p-5 md:max-xl:col-span-2">
            <ProgressRing value={pct} />
            <div className="min-w-0">
              <h2 className="text-[13px] font-medium text-gold-light">Sua evolução</h2>
              <p className="mt-1 font-display text-xl font-medium leading-snug">
                {total ? `${done} de ${total} ${total === 1 ? "aula concluída" : "aulas concluídas"}` : "Sua jornada começa em breve"}
              </p>
              <p className="mt-1.5 text-[14px] text-foreground/65">
                {upcoming > 0 ? `${upcoming} ${upcoming === 1 ? "aula nova" : "aulas novas"} em breve` : total ? "Continue no seu ritmo" : "Avisaremos quando as aulas abrirem"}
              </p>
            </div>
          </div>

          <Link href={resumeHref} className="card-dark lift group flex items-center gap-4 p-4">
            <span className="relative h-[92px] w-[112px] shrink-0 overflow-hidden rounded-xl bg-surface-2">
              {current?.thumbnailUrl && <Image src={current.thumbnailUrl} alt="" fill sizes="112px" className="object-cover" />}
              <span className="absolute inset-0 flex items-center justify-center bg-black/35">
                <span className="bg-gold-gradient flex h-10 w-10 items-center justify-center rounded-full text-black shadow-[0_0_22px_rgba(223,174,88,0.55)] transition group-hover:scale-110">
                  <Play className="ml-0.5 h-[18px] w-[18px]" fill="currentColor" />
                </span>
              </span>
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[13px] font-medium text-gold-light">{current ? "Continuar assistindo" : "Minhas aulas"}</span>
              <span className="mt-1 line-clamp-2 block text-[15px] font-medium leading-snug">{current ? current.title : "Conheça as aulas da mentoria"}</span>
              {current && (
                <span className="mt-3 flex items-center gap-2.5 text-[12px] tabular-nums text-foreground/65">
                  <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/12">
                    <span className="bar-grow bg-gold-gradient block h-full rounded-full" style={{ width: `${current.progressPct}%` }} />
                  </span>
                  {current.progressPct}%
                </span>
              )}
            </span>
          </Link>

          <div className="card-dark flex flex-col justify-between gap-4 p-5">
            <div>
              <h2 className="flex items-center gap-2 text-[13px] font-medium text-gold-light">
                <CalendarDays className="h-4 w-4" strokeWidth={1.7} /> Próximo encontro ao vivo
              </h2>
              <p className="mt-1.5 font-display text-xl font-medium">{nextEvent ? formatWeekdayHour(nextEvent.startsAt) : "Nenhum encontro marcado"}</p>
              {nextEvent && <p className="mt-0.5 line-clamp-1 text-[14px] text-foreground/65">{nextEvent.title}</p>}
            </div>
            {nextEvent ? (
              <a href={`/app/agenda/${nextEvent.id}/convite.ics`} className="flex h-11 items-center justify-center gap-2 rounded-xl border border-gold/40 text-[14px] font-medium text-gold-light transition hover:bg-gold/12">
                <Bell className="h-4 w-4" strokeWidth={1.7} /> Adicionar à agenda
              </a>
            ) : (
              <Link href="/app/agenda" className="flex h-11 items-center justify-center rounded-xl border border-white/12 text-[14px] font-medium transition hover:bg-white/5">Ver agenda</Link>
            )}
          </div>
        </section>

        {trilhas.length > 0 && (
          <section>
            <SectionTitle title="Aulas de Conhecimento" href="/app/conteudos" linkLabel="Ver todas as aulas" />
            <div className="scrollbar-none -mx-5 flex snap-x scroll-px-5 gap-3 overflow-x-auto px-5 sm:mx-0 sm:grid sm:grid-cols-5 sm:gap-4 sm:overflow-visible sm:px-0">
              {trilhas.slice(0, 5).map((c) => (
                <CourseCard key={c.id} course={c} className="w-[62vw] max-w-[260px] shrink-0 snap-start sm:w-auto sm:max-w-none" />
              ))}
            </div>
          </section>
        )}

        {featured && (
          <section>
            <SectionTitle title="Cursos e Módulos em Destaque" href="/app/cursos" linkLabel="Ver todos os cursos" />
            <div className="card-gold overflow-hidden">
              <div className="grid items-center sm:grid-cols-[minmax(0,34%)_1fr]">
                <div className="relative h-44 sm:h-full sm:min-h-[150px]">
                  <Image src={featured.coverUrl ?? "/img/destaque-mentores.jpg"} alt={featured.title} fill sizes="35vw" className="object-cover object-top" />
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent to-[#0f0e0e] max-sm:bg-gradient-to-b" />
                </div>
                <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:gap-6 sm:p-6">
                  <div className="flex-1">
                    {featured.badge && <span className="bg-gold-gradient rounded px-2.5 py-1 text-xs font-bold text-black">{featured.badge}</span>}
                    <h3 className="mt-2 font-display text-2xl font-semibold sm:text-[28px]">{featured.title}</h3>
                    {featured.description && <p className="mt-1 text-foreground/75 sm:text-[17px]">{featured.description}</p>}
                    <Link href={featured.nextLessonId ? `/app/aulas/${featured.nextLessonId}` : `/app/cursos/${featured.slug}`} className="btn-gold mt-5 inline-flex h-12 items-center gap-2 px-6 text-base">
                      <PlayCircle className="h-5 w-5" strokeWidth={1.9} /> {featured.totalLessons ? "Assistir agora" : "Conhecer o curso"}
                    </Link>
                  </div>
                  <div className="hidden border-l border-gold/40 pl-6 xl:block">
                    <Wordmark layout="stack" size="sm" />
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
