"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { isDemoMode } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export async function setLessonCompleted(lessonId: string, completed: boolean) {
  if (isDemoMode) return;
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) redirect("/entrar");
  await supabase.from("lesson_progress").upsert({
    user_id: userId,
    lesson_id: lessonId,
    completed_at: completed ? new Date().toISOString() : null,
    updated_at: new Date().toISOString(),
  });
  revalidatePath("/app", "layout");
}

export async function saveLessonPosition(lessonId: string, seconds: number, completed: boolean) {
  if (isDemoMode) return;
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) return;
  const row: Record<string, unknown> = {
    user_id: userId,
    lesson_id: lessonId,
    last_position_seconds: Math.max(0, Math.floor(seconds)),
    updated_at: new Date().toISOString(),
  };
  if (completed) row.completed_at = new Date().toISOString();
  await supabase.from("lesson_progress").upsert(row);
  if (completed) revalidatePath("/app", "layout");
}

export type PasswordState = { ok?: boolean; error?: string };

export async function changePassword(_: PasswordState, formData: FormData): Promise<PasswordState> {
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");
  if (password.length < 8) return { error: "A senha precisa ter pelo menos 8 caracteres." };
  if (password !== confirm) return { error: "As senhas não conferem." };
  if (isDemoMode) return { error: "Modo demonstração: a senha não foi alterada." };
  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { error: "Não foi possível trocar a senha. Tente de novo." };
  return { ok: true };
}

export async function addComment(lessonId: string, formData: FormData) {
  const body = String(formData.get("body") ?? "").trim();
  if (!body || isDemoMode) return;
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) redirect("/entrar");
  await supabase.from("comments").insert({ lesson_id: lessonId, author_id: userId, body: body.slice(0, 4000) });
  revalidatePath(`/app/aulas/${lessonId}`);
}

export async function signOut() {
  if (!isDemoMode) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }
  redirect("/entrar");
}
