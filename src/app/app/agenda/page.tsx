import type { Metadata } from "next";
import Link from "next/link";
import { listUpcomingEvents } from "@/lib/data";
import { formatDateTime, formatMinutes } from "@/lib/format";

export const metadata: Metadata = { title: "Agenda" };

export default async function AgendaPage() {
  const events = await listUpcomingEvents();
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Agenda de encontros</h1>
      {events.length === 0 && <p className="text-muted">Nenhum encontro marcado por enquanto.</p>}
      <ul className="space-y-4">
        {events.map((e) => (
          <li key={e.id} className="rounded-xl bg-surface border border-border p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-accent uppercase tracking-wide">{formatDateTime(e.startsAt)} · {formatMinutes(e.durationMinutes)}</p>
              <p className="font-semibold mt-1">{e.title}</p>
              {e.description && <p className="text-sm text-muted mt-1">{e.description}</p>}
            </div>
            <div className="flex gap-2">
              {e.recordingLessonId && (
                <Link href={`/app/aulas/${e.recordingLessonId}`} className="rounded-lg border border-border px-4 py-2 text-sm font-medium hover:border-brand/40">Ver gravação</Link>
              )}
              {e.meetingUrl && (
                <a href={e.meetingUrl} target="_blank" rel="noreferrer" className="rounded-lg bg-brand text-white px-4 py-2 text-sm font-semibold hover:bg-brand-strong">Entrar no encontro</a>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
