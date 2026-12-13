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
