"use server";

import { redirect } from "next/navigation";
import { isDemoMode } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export type LoginState = { error?: string; sent?: boolean };

function safeNext(value: FormDataEntryValue | null) {
  const next = String(value ?? "/app");
  return next.startsWith("/") && !next.startsWith("//") ? next : "/app";
}

export async function signInWithPassword(_: LoginState, formData: FormData): Promise<LoginState> {
  const next = safeNext(formData.get("next"));
  if (isDemoMode) redirect(next);
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: String(formData.get("email") ?? "").trim(),
    password: String(formData.get("password") ?? ""),
  });
  if (error) return { error: "E-mail ou senha incorretos." };
  redirect(next);
}

export async function sendMagicLink(_: LoginState, formData: FormData): Promise<LoginState> {
  const next = safeNext(formData.get("next"));
  if (isDemoMode) redirect(next);
  const email = String(formData.get("email") ?? "").trim();
  if (!email) return { error: "Informe seu e-mail." };
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: { emailRedirectTo: `${site}/auth/callback?next=${encodeURIComponent(next)}`, shouldCreateUser: false },
  });
  if (error) return { error: "Não foi possível enviar o link. Confira o e-mail cadastrado na compra." };
  return { sent: true };
}
