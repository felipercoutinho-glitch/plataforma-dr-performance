import type { Metadata } from "next";
import { AdminTitle, btnDanger, btnPrimary, btnSecondary, Card, Field, inputCls, Notice, tone } from "@/components/admin-ui";
import { currentTime, listAdminCourses, listMentees } from "@/lib/admin-data";
import { contractStatus } from "@/lib/contract";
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

const statusTone = { active: tone.ok, expiring: tone.warn, expired: tone.bad, blocked: tone.bad, none: tone.idle };

export default async function MenteesPage({ searchParams }: PageProps<"/admin/mentorandos">) {
  const [mentees, courses, now] = await Promise.all([listMentees(), listAdminCourses(), currentTime()]);
  const list = mentees.filter((m) => m.role === "mentee");
  // Vindo da ficha do painel de gestão, o cadastro já chega preenchido.
  const q = await searchParams;
  const inicial = (k: string) => (typeof q[k] === "string" ? q[k] : undefined);

  return (
    <div className="space-y-6">
      <AdminTitle title="Logins e acessos" subtitle="Cadastre o login, libere os cursos e controle a data de fim do contrato." />
      <Notice searchParams={searchParams} />

      <Card title="Cadastrar mentorando">
        <form action={addMentee} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Nome completo">
              <input name="name" required defaultValue={inicial("nome")} className={inputCls} />
            </Field>
            <Field label="E-mail (será o login)">
              <input name="email" type="email" required defaultValue={inicial("email")} className={inputCls} />
            </Field>
            <Field label="Senha inicial" hint="Mínimo de 8 caracteres. Envie ao mentorando junto com o e-mail.">
              <input name="password" type="text" required minLength={8} autoComplete="off" className={inputCls} />
            </Field>
            <Field label="Fim do contrato" hint="O acesso se encerra sozinho nesta data. Deixe vazio para sem vencimento.">
              <input name="access_until" type="date" defaultValue={inicial("fim")} className={inputCls} />
            </Field>
          </div>
          <fieldset>
            <legend className="text-sm font-medium">Cursos liberados</legend>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {courses.map((c) => (
                <label key={c.id} className="flex min-h-11 items-center gap-3 text-[15px]">
                  <input type="checkbox" name="course_id" value={c.id} className="h-5 w-5 shrink-0 accent-[#d9a74a]" />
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
            const status = contractStatus(m, now);
            const active = m.courses.filter((c) => c.status === "active");
            const available = courses.filter((c) => !active.some((a) => a.courseId === c.id));
            return (
              <li key={m.id} className="rounded-2xl border border-white/9 bg-white/[0.025] p-4 sm:p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold">{m.name}</p>
                    <p className="text-sm text-muted">{m.email}</p>
                  </div>
                  <span className={statusTone[status.kind]}>{status.label}</span>
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  {active.map((c) => (
                    <form key={c.courseId} action={revokeAccess.bind(null, m.id, c.courseId)} className="flex items-center gap-1 rounded-full border border-gold/25 bg-gold/8 pl-3.5 pr-1 text-[14px]">
                      {c.title}
                      <button className="flex h-9 w-9 items-center justify-center rounded-full text-lg text-muted hover:text-red-300" aria-label={`Tirar acesso a ${c.title}`}>×</button>
                    </form>
                  ))}
                </div>

                <details className="mt-3 text-sm">
                  <summary className="flex min-h-11 cursor-pointer items-center text-gold-light">Contrato, cursos e senha</summary>
                  <div className="mt-3 grid grid-cols-[minmax(0,1fr)] gap-5 sm:grid-cols-2">
                    <form action={renewContract.bind(null, m.id)} className="space-y-2">
                      <span className="font-medium block">Renovar contrato</span>
                      <div className="flex min-w-0 flex-wrap gap-2 [&>:first-child]:w-0 [&>:first-child]:min-w-[150px] [&>:first-child]:flex-1">
                        <input name="access_until" type="date" required className={inputCls} />
                        <button className={btnSecondary}>Renovar</button>
                      </div>
                    </form>
                    {available.length > 0 && (
                      <form action={grantAccess.bind(null, m.id)} className="space-y-2">
                        <span className="font-medium block">Liberar outro curso</span>
                        <div className="flex min-w-0 flex-wrap gap-2 [&>:first-child]:w-0 [&>:first-child]:min-w-[150px] [&>:first-child]:flex-1">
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
                      <div className="flex min-w-0 flex-wrap gap-2 [&>:first-child]:w-0 [&>:first-child]:min-w-[150px] [&>:first-child]:flex-1">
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
