import type { Metadata } from "next";
import { connection } from "next/server";
import { AdminTitle, btnDanger, btnPrimary, btnSecondary, Card, Field, inputCls, Notice, tone } from "@/components/admin-ui";
import { PasswordInput } from "@/components/password-input";
import { lojaDaPagina } from "@/lib/gestao";
import { criarAdministrador, removerAdministrador, trocarSenhaAdministrador } from "./actions";

export const metadata: Metadata = { title: "Administradores" };

export default async function EquipePage({ searchParams }: PageProps<"/admin/equipe">) {
  await connection();
  const { usuario, loja } = await lojaDaPagina();
  const { dono, socios } = await loja.equipe();
  const responsavel = dono === usuario.id;

  return (
    <div className="space-y-6">
      <AdminTitle title="Administradores" subtitle="Quem entra aqui vê e edita tudo: financeiro, mentorandos, contratos, agenda e aulas. Cada gravação fica com o nome de quem salvou." />
      <Notice searchParams={searchParams} />

      <Card title={`Com acesso (${socios.length})`}>
        <ul className="-my-3 divide-y divide-white/8">
          {socios.map((s) => (
            <li key={s.id} className="py-4">
              <div className="flex flex-wrap items-center gap-3">
                <span className="flex h-10 min-w-10 items-center justify-center rounded-full border border-gold/35 bg-gold/12 px-2 text-[14px] font-semibold text-gold-light">{s.sigla}</span>
                <span className="min-w-0 flex-1 text-[16px] font-medium">{s.nome}</span>
                <span className={s.id === dono ? tone.ok : tone.idle}>{s.id === dono ? "Responsável" : "Sócio"}</span>
              </div>
              {responsavel && s.id !== dono && (
                <details className="mt-2 text-sm">
                  <summary className="flex min-h-11 cursor-pointer items-center text-gold-light">Senha e acesso</summary>
                  <form action={trocarSenhaAdministrador.bind(null, s.id)} className="mt-2 max-w-md space-y-3">
                    <Field label="Nova senha" hint="Mínimo de 8 caracteres.">
                      <PasswordInput name="password" required minLength={8} autoComplete="new-password" className={inputCls} />
                    </Field>
                    <button className={btnSecondary}>Trocar a senha</button>
                  </form>
                  <form action={removerAdministrador.bind(null, s.id)} className="mt-5">
                    <button className={btnDanger}>Remover o acesso de administrador</button>
                  </form>
                </details>
              )}
            </li>
          ))}
        </ul>
      </Card>

      {responsavel ? (
        <Card title="Dar acesso a um sócio">
          <form action={criarAdministrador} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Nome completo" hint="Aparece ao lado de tudo o que a pessoa salvar.">
                <input name="name" required placeholder="Dr. Moisés Rodrigues" className={inputCls} />
              </Field>
              <Field label="E-mail (será o login)">
                <input name="email" type="email" required autoComplete="off" className={inputCls} />
              </Field>
              <Field label="Senha inicial" hint="Mínimo de 8 caracteres. Envie junto com o e-mail.">
                <PasswordInput name="password" required minLength={8} autoComplete="new-password" className={inputCls} />
              </Field>
            </div>
            <button className={btnPrimary}>Dar acesso</button>
          </form>
        </Card>
      ) : (
        <p className="text-[15px] text-muted">Para incluir ou remover um administrador, fale com o responsável pelo painel.</p>
      )}
    </div>
  );
}
