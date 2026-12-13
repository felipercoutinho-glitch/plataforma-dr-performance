import { getEvent } from "@/lib/data";

const stamp = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
const esc = (s: string) => s.replace(/[\;,]/g, (c) => `\\${c}`).replace(/\n/g, "\\n");

// Arquivo de convite (.ics) para adicionar o encontro ao calendário do celular ou do computador.
export async function GET(_: Request, ctx: RouteContext<"/app/agenda/[id]/convite.ics">) {
  const { id } = await ctx.params;
  const e = await getEvent(id);
  if (!e) return new Response("Encontro não encontrado", { status: 404 });
  const start = new Date(e.startsAt);
  const end = new Date(start.getTime() + e.durationMinutes * 60_000);
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Doutor Performance Mentoring//PT-BR",
    "BEGIN:VEVENT",
    `UID:${e.id}@drperformance`,
    `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(start)}`,
    `DTEND:${stamp(end)}`,
    `SUMMARY:${esc(e.title)}`,
    e.description ? `DESCRIPTION:${esc(e.description + (e.meetingUrl ? `\n${e.meetingUrl}` : ""))}` : e.meetingUrl ? `DESCRIPTION:${esc(e.meetingUrl)}` : "",
    e.meetingUrl ? `URL:${e.meetingUrl}` : "",
    "BEGIN:VALARM",
    "TRIGGER:-PT30M",
    "ACTION:DISPLAY",
    "DESCRIPTION:Encontro em 30 minutos",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ]
    .filter(Boolean)
    .join("\r\n");
  return new Response(ics, {
    headers: { "Content-Type": "text/calendar; charset=utf-8", "Content-Disposition": `attachment; filename="encontro.ics"` },
  });
}
