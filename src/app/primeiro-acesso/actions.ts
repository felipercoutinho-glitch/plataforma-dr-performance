"use server";

import { redirect } from "next/navigation";
import { MIGRATION_0001 } from "@/lib/setup/migration-sql";
import { setupStatus, withDb } from "@/lib/setup/db";
import { createAdminClient } from "@/lib/supabase/admin";
import { isDemoMode } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export type SetupState = { error?: string };

/** Prepara o banco e cria o primeiro administrador. Só funciona enquanto não existe nenhum administrador. */
export async function firstSetup(_: SetupState, formData: FormData): Promise<SetupState> {
  if (isDemoMode) redirect("/app");
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  if (!name || !email) return { error: "Preencha nome e e-mail." };
  if (password.length < 8) return { error: "A senha precisa ter pelo menos 8 caracteres." };

  const status = await setupStatus();
  if (status.hasAdmin) return { error: "O primeiro acesso já foi feito. Entre pela página de login." };
  if (!status.hasDb) return { error: "O endereço do banco de dados não está configurado na Vercel." };
  const admin = createAdminClient();
  if (!admin) return { error: "A chave secreta do Supabase não está configurada na Vercel." };

  try {
    if (!status.tables) await withDb((db) => db.query(MIGRATION_0001));
  } catch (e) {
    return { error: `Não foi possível preparar o banco: ${e instanceof Error ? e.message : e}` };
  }

  const { data, error } = await admin.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { full_name: name } });
  if (error || !data.user) return { error: `Não foi possível criar o login: ${error?.message ?? "erro desconhecido"}` };

  await withDb((db) =>
    db.query(
      "insert into public.profiles (id, full_name, email, role) values ($1, $2, $3, 'admin') on conflict (id) do update set role = 'admin', full_name = excluded.full_name",
      [data.user.id, name, email],
    ),
  );

  const supabase = await createClient();
  await supabase.auth.signInWithPassword({ email, password });
  redirect("/admin");
}
