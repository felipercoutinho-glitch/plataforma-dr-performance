import { AlertTriangle, ArrowUpRight, CalendarDays, CheckCircle2, Clock3, Gauge, PlayCircle, Users, type LucideIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { AdminTitle, btnPrimary, btnSecondary, Card, tone } from "@/components/admin-ui";
import { ProgressRing } from "@/components/progress-ring";
import { currentTime, listAdminCourses, listAdminEvents, listMentees } from "@/lib/admin-data";
import { contractStatus } from "@/lib/contract";
import { formatDateTime, formatWeekdayHour } from "@/lib/format";

export const metadata: Metadata = { title: "Painel" };

function Kpi({ href, icon: Icon, value, label, note, i }: { href: string; icon: LucideIcon; value: string | number; label: string; note: string; i: number }) {
  return (
    <Link href={href} className="card-dark lift rise group flex flex-col p-4 sm:p-5" style={{ "--i": i } as React.CSSProperties}>
      <span className="flex items-center justify-between">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold/12 text-gold-light">
          <Icon className="h-5 w-5" strokeWidth={1.6} />
        </span>
        <ArrowUpRight className="h-[18px] w-[18px] text-foreground/35 transition group-hover:text-gold-light" />
      </span>
      <span className="mt-5 font-display text-[38px] font-light leading-none tabular-nums text-gold-light sm:text-[44px]">{value}</span>
      <span className="mt-2.5 text-[14px] font-medium leading-snug sm:text-[15px]">{label}</span>
      <span className="mt-1 text-[13px] leading-snug text-muted">{note}</span>
    </Link>
  );
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export default async function AdminOverview() {
  const [mentees, courses, events, now] = await Promise.all([listMentees(), listAdminCourses(), listAdminEvents(), currentTime()]);
  const people = mentees.filter((m) => m.role === "mentee").map((m) => ({ ...m, contract: contractStatus(m, now) }));
  const active = people.filter((m) => m.contract.kind === "active" || m.contract.kind === "expiring");
  const expiring = people.filter((m) => m.contract.kind === "expiring");
  const attention = people.filter((m) => m.contract.kind !== "active");
  const lessons = courses.reduce((n, c) => n + c.lessons, 0);
  const released = courses.reduce((n, c) => n + c.released, 0);
  const pct = lessons ? Math.round((released / lessons) * 100) : 0;
  const upcoming = events.filter((e) => Date.parse(e.startsAt) >= now).sort((a, b) => a.startsAt.localeCompare(b.startsAt));

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <AdminTitle title="Visão geral" subtitle="Mentorandos, contratos, aulas e encontros da mentoria." />
        <Link href="/admin/mentorandos" className={btnPrimary}>Cadastrar mentorando</Link>
      </div>

      <Link href="/admin/gestao/painel" className="card-gold lift rise group flex items-center gap-4 p-5">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gold/15 text-gold-light">
          <Gauge className="h-6 w-6" strokeWidth={1.6} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-display text-[18px] font-medium">Painel da mentoria</span>
          <span className="mt-0.5 block text-[14px] leading-snug text-foreground/70">Funil, agenda, financeiro, contratos e metas.</span>
        </span>
        <ArrowUpRight className="h-5 w-5 shrink-0 text-foreground/40 transition group-hover:text-gold-light" />
      </Link>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <Kpi i={0} href="/admin/mentorandos" icon={Users} value={active.length} label="Mentorandos ativos" note={plural(people.length, "cadastrado", "cadastrados")} />
        <Kpi i={1} href="/admin/mentorandos" icon={Clock3} value={expiring.length} label="Contratos a vencer" note="Nos próximos 30 dias" />
        <Kpi i={2} href="/admin/cursos" icon={PlayCircle} value={released} label="Aulas liberadas" note={`De ${plural(lessons, "aula", "aulas")} no total`} />
        <Kpi i={3} href="/admin/agenda" icon={CalendarDays} value={upcoming.length} label="Encontros marcados" note={upcoming[0] ? formatWeekdayHour(upcoming[0].startsAt) : "Nenhum na agenda"} />
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-[1.25fr_1fr]">
        <Card title="Aulas liberadas por curso">
          {courses.length === 0 ? (
            <div className="space-y-4">
              <p className="text-[15px] text-muted">Nenhum curso ainda.</p>
              <Link href="/admin/cursos" className={btnSecondary}>Ir para cursos e aulas</Link>
            </div>
          ) : (
            <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
              <div className="flex justify-center"><ProgressRing value={pct} label="liberadas" size={132} /></div>
              <ul className="min-w-0 flex-1 space-y-1">
                {courses.map((c) => (
                  <li key={c.id}>
                    <Link href={`/admin/cursos/${c.id}`} className="block rounded-xl px-2 py-2 transition hover:bg-white/5">
                      <span className="flex justify-between gap-3 text-[14px]">
                        <span className="truncate">{c.title}</span>
                        <span className="shrink-0 tabular-nums text-muted">{c.released} de {c.lessons}</span>
                      </span>
                      <span className="mt-2 block h-1.5 overflow-hidden rounded-full bg-white/10">
                        <span className="bar-grow bg-gold-gradient block h-full rounded-full" style={{ width: `${c.lessons ? (c.released / c.lessons) * 100 : 0}%` }} />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </Card>

        <div className="space-y-4">
          <Card title="Precisa de atenção">
            {attention.length === 0 ? (
              <p className="flex items-center gap-3 text-[15px] text-foreground/75"><CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-300" strokeWidth={1.7} /> Todos os contratos estão em dia.</p>
            ) : (
              <ul className="-my-2 divide-y divide-white/8">
                {attention.slice(0, 6).map((m) => (
                  <li key={m.id}>
                    <Link href="/admin/mentorandos" className="flex flex-wrap items-center justify-between gap-2 py-3 hover:text-gold-light">
                      <span className="flex min-w-0 items-center gap-2.5 text-[15px]"><AlertTriangle className="h-4 w-4 shrink-0 text-amber-200" strokeWidth={1.8} /> <span className="truncate">{m.name}</span></span>
                      <span className={m.contract.kind === "expiring" ? tone.warn : m.contract.kind === "none" ? tone.idle : tone.bad}>{m.contract.label}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Card>
          <Card title="Próximos encontros">
            {upcoming.length === 0 ? (
              <div className="space-y-4">
                <p className="text-[15px] text-muted">Nenhum encontro marcado.</p>
                <Link href="/admin/agenda" className={btnSecondary}>Marcar encontro</Link>
              </div>
            ) : (
              <ul className="-my-2 divide-y divide-white/8">
                {upcoming.slice(0, 4).map((e) => (
                  <li key={e.id} className="py-3">
                    <p className="text-[13px] font-medium text-gold-light">{formatDateTime(e.startsAt)}</p>
                    <p className="mt-0.5 text-[15px]">{e.title}</p>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
