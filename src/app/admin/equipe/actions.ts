"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { lojaDaPagina } from "@/lib/gestao";
import { createAdminClient } from "@/lib/supabase/admin";
import { isDemoMode } from "@/lib/supabase/config";

const PAGINA = "/admin/equipe";

function voltar(aviso: "demo" | "ok" | "erro", detalhe?: string): never {
  const q = new URLSearchParams({ aviso });
  if (detalhe) q.set("detalhe", detalhe);
  redirect(`${PAGINA}?${q}`);
}

/** Só o responsável pelo painel cria ou muda acessos de administrador. */
async function responsavel() {
  const { usuario, loja } = await lojaDaPagina();
  const equipe = await loja.equipe();
  if (equipe.dono !== usuario.id) voltar("erro", "Somente o responsável pelo painel pode mudar os administradores.");
  if (isDemoMode) voltar("demo");
  const admin = createAdminClient();
  if (!admin) voltar("erro", "Falta configurar a chave secreta do Supabase (SUPABASE_SECRET_KEY).");
  return { admin, equipe, usuario };
}

export async function criarAdministrador(formData: FormData) {
  const { admin } = await responsavel();
  const nome = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const senha = String(formData.get("password") ?? "");
  if (!nome || !email) voltar("erro", "Informe nome e e-mail.");
  if (senha.length < 8) voltar("erro", "A senha precisa ter pelo menos 8 caracteres.");
  const { data, error } = await admin.auth.admin.createUser({ email, password: senha, email_confirm: true, user_metadata: { full_name: nome } });
  if (error || !data.user) voltar("erro", "Não foi possível cadastrar. Esse e-mail pode já estar em uso.");
  const { error: e2 } = await admin.from("profiles").upsert({ id: data.user.id, full_name: nome, email, role: "admin" });
  if (e2) {
    // Sem o papel de administrador o login não serve: desfaz para poder tentar de novo.
    await admin.auth.admin.deleteUser(data.user.id);
    voltar("erro", "Não foi possível dar o acesso de administrador. Tente de novo.");
  }
  revalidatePath(PAGINA);
  voltar("ok");
}

export async function trocarSenhaAdministrador(id: string, formData: FormData) {
  const { admin, equipe } = await responsavel();
  const senha = String(formData.get("password") ?? "");
  if (senha.length < 8) voltar("erro", "A senha precisa ter pelo menos 8 caracteres.");
  if (!equipe.socios.some((s) => s.id === id)) voltar("erro", "Administrador não encontrado.");
  const { error } = await admin.auth.admin.updateUserById(id, { password: senha });
  if (error) voltar("erro", "Não foi possível trocar a senha.");
  voltar("ok");
}

/** Tira o acesso de administrador e bloqueia o login. O histórico do que a pessoa salvou continua. */
export async function removerAdministrador(id: string) {
  const { admin, equipe, usuario } = await responsavel();
  if (id === usuario.id || !equipe.socios.some((s) => s.id === id)) voltar("erro", "Esse acesso não pode ser removido.");
  const { error } = await admin.from("profiles").update({ role: "mentee", blocked: true }).eq("id", id);
  if (error) voltar("erro", "Não foi possível remover o acesso.");
  await admin.auth.admin.updateUserById(id, { ban_duration: "876000h" });
  revalidatePath(PAGINA);
  voltar("ok");
}
