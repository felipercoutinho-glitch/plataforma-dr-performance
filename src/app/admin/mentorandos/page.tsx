import type { Metadata } from "next";
import { btnDanger, btnPrimary, btnSecondary, Card, Field, inputCls, Notice } from "@/components/admin-ui";
import { currentTime, listAdminCourses, listMentees, type Mentee } from "@/lib/admin-data";
import { formatDate } from "@/lib/format";
import {
  addMentee,
  endContract,
  grantAccess,
  renewContract,
  revokeAccess,
  setMenteeBlocked,
  setMenteePassword,
} from "../actions";

export const metadata: Metadata = { title: "Mentorandos" };

const DAY = 24 * 60 * 60 * 1000;

function contract(m: Mentee, now: number) {
  const active = m.courses.filter((c) => c.status === "active");
  if (m.blocked) return { label: "Login bloqueado", tone: "bg-red-50 text-red-800" };
  if (active.length === 0) {
    const last = m.courses.map((c) => c.expiresAt).filter(Boolean).sort().at(-1);
    return { label: last ? `Encerrado em ${formatDate(last)}` : "Sem cursos liberados", tone: "bg-border text-muted" };
  }
  if (active.some((c) => !c.expiresAt)) return { label: "Sem vencimento", tone: "bg-green-50 text-green-800" };
  const until = active.map((c) => c.expiresAt!).sort().at(-1)!;
  const t = Date.parse(until);
  if (t < now) return { label: `Vencido em ${formatDate(until)}`, tone: "bg-red-50 text-red-800" };
  if (t - now < 30 * DAY) return { label: `Vence em ${formatDate(until)}`, tone: "bg-accent/15 text-foreground" };
  return { label: `Ativo até ${formatDate(until)}`, tone: "bg-green-50 text-green-800" };
}

export default async function MenteesPage({ searchParams }: PageProps<"/admin/mentorandos">) {
  const [mentees, courses, now] = await Promise.all([listMentees(), listAdminCourses(), currentTime()]);
  const list = mentees.filter((m) => m.role === "mentee");

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Mentorandos</h1>
      <Notice searchParams={searchParams} />

      <Card title="Cadastrar mentorando">
        <form action={addMentee} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Nome completo">
              <input name="name" required className={inputCls} />
            </Field>
            <Field label="E-mail (será o login)">
              <input name="email" type="email" required className={inputCls} />
            </Field>
            <Field label="Senha inicial" hint="Mínimo de 8 caracteres. Envie ao mentorando junto com o e-mail.">
              <input name="password" type="text" required minLength={8} autoComplete="off" className={inputCls} />
            </Field>
            <Field label="Fim do contrato" hint="O acesso se encerra sozinho nesta data. Deixe vazio para sem vencimento.">
              <input name="access_until" type="date" className={inputCls} />
            </Field>
          </div>
          <fieldset>
            <legend className="text-sm font-medium">Cursos liberados</legend>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {courses.map((c) => (
                <label key={c.id} className="flex items-center gap-2 text-sm">
                  <input type="checkbox" name="course_id" value={c.id} className="h-4 w-4" />
                  {c.title}
                </label>
              ))}
            </div>
          </fieldset>
          <button className={btnPrimary}>Cadastrar</button>
        </form>
      </Card>

      <Card title={`Mentorandos (${list.length})`}>
        {list.length === 0 && <p className="text-sm text-muted">Nenhum mentorando cadastrado.</p>}
        <ul className="space-y-4">
          {list.map((m) => {
            const status = contract(m, now);
            const active = m.courses.filter((c) => c.status === "active");
            const available = courses.filter((c) => !active.some((a) => a.courseId === c.id));
            return (
              <li key={m.id} className="rounded-lg border border-border p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold">{m.name}</p>
                    <p className="text-sm text-muted">{m.email}</p>
                  </div>
                  <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${status.tone}`}>{status.label}</span>
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  {active.map((c) => (
                    <form key={c.courseId} action={revokeAccess.bind(null, m.id, c.courseId)} className="flex items-center gap-1 rounded-full bg-brand/5 border border-brand/15 pl-3 pr-1 py-0.5 text-sm">
                      {c.title}
                      <button className="rounded-full px-1.5 text-muted hover:text-red-700" aria-label={`Tirar acesso a ${c.title}`}>×</button>
                    </form>
                  ))}
                </div>

                <details className="mt-3 text-sm">
                  <summary className="cursor-pointer text-brand">Contrato, cursos e senha</summary>
                  <div className="mt-3 grid gap-4 sm:grid-cols-2">
                    <form action={renewContract.bind(null, m.id)} className="space-y-2">
                      <span className="font-medium block">Renovar contrato</span>
                      <div className="flex gap-2">
                        <input name="access_until" type="date" required className={inputCls} />
                        <button className={btnSecondary}>Renovar</button>
                      </div>
                    </form>
                    {available.length > 0 && (
                      <form action={grantAccess.bind(null, m.id)} className="space-y-2">
                        <span className="font-medium block">Liberar outro curso</span>
                        <div className="flex gap-2">
                          <select name="course_id" className={inputCls}>
                            {available.map((c) => (
                              <option key={c.id} value={c.id}>{c.title}</option>
                            ))}
                          </select>
                          <button className={btnSecondary}>Liberar</button>
                        </div>
                      </form>
                    )}
                    <form action={setMenteePassword.bind(null, m.id)} className="space-y-2">
                      <span className="font-medium block">Definir nova senha</span>
                      <div className="flex gap-2">
                        <input name="password" type="text" required minLength={8} autoComplete="off" className={inputCls} />
                        <button className={btnSecondary}>Salvar</button>
                      </div>
                    </form>
                    <div className="space-y-2">
                      <span className="font-medium block">Encerrar</span>
                      <div className="flex flex-wrap gap-2">
                        <form action={endContract.bind(null, m.id)}>
                          <button className={btnDanger}>Encerrar contrato agora</button>
                        </form>
                        <form action={setMenteeBlocked.bind(null, m.id, !m.blocked)}>
                          <button className={m.blocked ? btnSecondary : btnDanger}>{m.blocked ? "Desbloquear login" : "Bloquear login"}</button>
                        </form>
                      </div>
                    </div>
                  </div>
                </details>
              </li>
            );
          })}
        </ul>
      </Card>
    </div>
  );
}
