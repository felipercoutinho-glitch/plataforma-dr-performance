import { Bell, CalendarDays, PlayCircle, Video } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { PageHeading } from "@/components/page-heading";
import { listUpcomingEvents } from "@/lib/data";
import { formatDateTime, formatMinutes } from "@/lib/format";

export const metadata: Metadata = { title: "Agenda" };

export default async function AgendaPage() {
  const events = await listUpcomingEvents();
  return (
    <div>
      <PageHeading title="Agenda" subtitle="Encontros ao vivo, hot seats e sessões da mentoria." />
      {events.length === 0 && <p className="text-muted">Nenhum encontro marcado por enquanto.</p>}
      <ul className="space-y-3">
        {events.map((e) => (
          <li key={e.id} className="card-dark flex flex-col gap-4 p-5 md:flex-row md:items-center">
            <CalendarDays className="hidden h-10 w-10 shrink-0 text-gold md:block" strokeWidth={1.3} />
            <div className="flex-1">
              <p className="text-[14px] font-medium text-gold-light">{formatDateTime(e.startsAt)} · {formatMinutes(e.durationMinutes)}</p>
              <p className="mt-1 font-display text-xl font-semibold">{e.title}</p>
              {e.description && <p className="mt-1 text-foreground/65">{e.description}</p>}
            </div>
            <div className="flex flex-wrap gap-2">
              <a href={`/app/agenda/${e.id}/convite.ics`} className="flex items-center gap-2 h-11 rounded-xl border border-gold/40 px-4 text-[14px] font-medium text-gold-light transition hover:bg-gold/10"><Bell className="h-4 w-4" /> Adicionar à agenda</a>
              {e.recordingLessonId && <Link href={`/app/aulas/${e.recordingLessonId}`} className="flex items-center gap-2 h-11 rounded-xl border border-white/15 px-4 text-[14px]"><PlayCircle className="h-4 w-4" /> Gravação</Link>}
              {e.meetingUrl && <a href={e.meetingUrl} target="_blank" rel="noreferrer" className="btn-gold flex h-11 items-center gap-2 px-4 text-[14px]"><Video className="h-4 w-4" /> Entrar no Teams</a>}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
