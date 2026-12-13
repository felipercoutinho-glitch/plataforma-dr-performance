import { Bell, CalendarDays, Download, Layers, PlayCircle, Users, type LucideIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { CourseCard } from "@/components/course-card";
import { SectionTitle } from "@/components/section-title";
import { Wordmark } from "@/components/wordmark";
import { listCourses, listUpcomingEvents } from "@/lib/data";
import { formatWeekdayHour } from "@/lib/format";

function Tile({ href, icon: Icon, line1, line2 }: { href: string; icon: LucideIcon; line1: string; line2: string }) {
  return (
    <Link
      href={href}
      className="card-dark flex flex-col items-center justify-center gap-1.5 px-1 py-3 text-center text-[11px] leading-tight hover:border-gold/60 sm:gap-2 sm:px-2 sm:text-[15px] xl:flex-row xl:justify-start xl:gap-4 xl:px-5 xl:py-4 xl:text-left xl:text-base"
    >
      <Icon className="h-7 w-7 shrink-0 text-gold sm:h-8 sm:w-8 xl:h-9 xl:w-9" strokeWidth={1.4} />
      <span>
        {line1}
        <br />
        {line2}
      </span>
    </Link>
  );
}

export default async function Home() {
  const [courses, events] = await Promise.all([listCourses(), listUpcomingEvents(1)]);
  const featured = courses.find((c) => c.featured && c.hasAccess) ?? courses.find((c) => c.featured);
  const trilhas = courses.filter((c) => !c.featured);
  const resume = featured?.nextLessonId ? featured : courses.find((c) => c.hasAccess && c.nextLessonId);
  const nextEvent = events[0];

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Destaque principal */}
      <section className="relative overflow-hidden">
        <div className="px-5 pr-28 pt-5 sm:hidden">
          <Wordmark size="sm" />
        </div>
        {/* Foto dos mentores, inteira e com os nomes visíveis */}
        <div className="relative mt-3 aspect-[810/568] w-full sm:absolute sm:right-0 sm:top-0 sm:mt-0 sm:w-[62%] lg:w-[56%] xl:w-[52%]">
          <Image src="/img/hero-mentores.jpg" alt="Dr. Felipe Coutinho e Dr. Moisés Rodrigues" fill priority sizes="60vw" className="object-cover" />
          <div className="absolute inset-y-0 left-0 hidden w-1/5 bg-gradient-to-r from-background to-transparent sm:block" />
          <div className="absolute inset-x-0 bottom-0 h-1/5 bg-gradient-to-t from-background to-transparent" />
        </div>
        <div className="relative px-5 pb-6 pt-0 sm:px-8 sm:pt-6 lg:px-12 lg:pt-10">
          <div className="hidden pr-24 sm:block lg:hidden">
            <Wordmark size="sm" />
          </div>
          <h1 className="-mt-2 max-w-[18ch] font-display text-[26px] font-semibold leading-[1.12] text-foreground/90 drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)] sm:mt-8 sm:text-4xl lg:mt-6 lg:max-w-[15ch] lg:text-[44px]">
            A comunidade de fisioterapeutas empresários que <em className="text-gold-gradient font-bold">escala resultados.</em>
          </h1>
          <div className="mt-6 h-[3px] w-16 rounded bg-gold" />
          <p className="mt-5 text-[12px] leading-7 tracking-[0.22em] text-foreground/85 sm:text-sm">
            ESTRATÉGIA • GESTÃO
            <br />
            PROCESSOS • CRESCIMENTO
          </p>
          <div className="mt-8 grid grid-cols-5 gap-1.5 sm:mt-10 sm:gap-3 lg:mt-14 xl:mt-28 xl:gap-4">
            <Tile href={resume?.nextLessonId ? `/app/aulas/${resume.nextLessonId}` : "/app/aulas"} icon={PlayCircle} line1="Continuar" line2="assistindo" />
            <Tile href="/app/aulas" icon={Layers} line1="Minhas" line2="aulas" />
            <Tile href="/app/agenda" icon={CalendarDays} line1="Agenda" line2="de encontros" />
            <Tile href="/app/comunidade" icon={Users} line1="Comunidade" line2="Premium" />
            <Tile href="/app/materiais" icon={Download} line1="Materiais" line2="e ferramentas" />
          </div>
        </div>
      </section>

      <div className="space-y-6 px-4 sm:space-y-8 sm:px-8 lg:px-12">
        {trilhas.length > 0 && (
          <section>
            <SectionTitle title="Aulas de Conhecimento" href="/app/conteudos" linkLabel="Ver todas as aulas" />
            <div className="scrollbar-none -mx-4 flex snap-x gap-3 overflow-x-auto px-4 sm:mx-0 sm:grid sm:grid-cols-5 sm:gap-4 sm:overflow-visible sm:px-0">
              {trilhas.slice(0, 5).map((c) => (
                <CourseCard key={c.id} course={c} className="w-[46vw] shrink-0 snap-start sm:w-auto" />
              ))}
            </div>
          </section>
        )}

        {featured && (
          <section>
            <SectionTitle title="Cursos e Módulos em Destaque" href="/app/cursos" linkLabel="Ver todos os cursos" />
            <div className="card-gold relative overflow-hidden border-gold/80 bg-[linear-gradient(100deg,rgba(14,12,9,1)_30%,rgba(60,44,20,0.9)_100%)]">
              <div className="grid items-center sm:grid-cols-[minmax(0,34%)_1fr]">
                <div className="relative h-44 sm:h-full sm:min-h-[150px]">
                  <Image src={featured.coverUrl ?? "/img/destaque-mentores.jpg"} alt={featured.title} fill sizes="35vw" className="object-cover object-top" />
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent to-[#120f0a] max-sm:bg-gradient-to-t" />
                </div>
                <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:gap-6 sm:p-6">
                  <div className="flex-1">
                    {featured.badge && <span className="bg-gold-gradient rounded px-2.5 py-1 text-xs font-bold text-black">{featured.badge}</span>}
                    <h3 className="mt-2 font-display text-2xl font-semibold sm:text-[28px]">{featured.title}</h3>
                    {featured.description && <p className="mt-1 text-foreground/85 sm:text-lg">{featured.description}</p>}
                    <Link href={featured.nextLessonId ? `/app/aulas/${featured.nextLessonId}` : `/app/cursos/${featured.slug}`} className="btn-gold mt-4 inline-flex items-center gap-2 px-5 py-2.5 text-lg">
                      <PlayCircle className="h-6 w-6" strokeWidth={1.8} /> Assistir agora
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

        {nextEvent && (
          <section className="card-dark flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:gap-6">
            <div className="flex items-center gap-3 text-lg font-medium sm:text-xl">
              <CalendarDays className="h-7 w-7 text-gold" strokeWidth={1.5} />
              Próximo Encontro ao Vivo
            </div>
            <span className="hidden h-7 w-px bg-gold/60 sm:block" />
            <span className="text-lg text-gold sm:text-xl">{formatWeekdayHour(nextEvent.startsAt)}</span>
            <a href={`/app/agenda/${nextEvent.id}/convite.ics`} className="flex items-center justify-center gap-2 rounded-xl border border-gold/80 px-5 py-2 text-gold hover:bg-gold/10 sm:ml-auto">
              <Bell className="h-5 w-5" strokeWidth={1.5} /> Adicionar à agenda
            </a>
          </section>
        )}
      </div>
    </div>
  );
}
