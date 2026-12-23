"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin-data";
import { createAdminClient } from "@/lib/supabase/admin";
import { isDemoMode } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import type { Material } from "@/lib/types";

const text = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const optional = (f: FormData, k: string) => text(f, k) || null;
const intOrNull = (f: FormData, k: string) => {
  const n = parseInt(text(f, k), 10);
  return Number.isFinite(n) ? n : null;
};

/** "2027-06-30" -> fim do dia no horário de Brasília. Vazio = sem vencimento. */
function endOfDay(date: string) {
  return date ? new Date(`${date}T23:59:59-03:00`).toISOString() : null;
}

function slugify(s: string) {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

/** Volta para a página com uma mensagem (aviso=demo|ok|erro). */
function back(path: string, aviso: "demo" | "ok" | "erro", detalhe?: string): never {
  const q = new URLSearchParams({ aviso });
  if (detalhe) q.set("detalhe", detalhe);
  redirect(`${path}?${q}`);
}

async function db(path: string) {
  await requireAdmin();
  if (isDemoMode) back(path, "demo");
  return createClient();
}

function done(path: string): never {
  revalidatePath("/admin", "layout");
  revalidatePath("/app", "layout");
  back(path, "ok");
}

/** Envia uma imagem para o armazenamento público e devolve o endereço. */
async function uploadImage(file: FormDataEntryValue | null, folder: string): Promise<string | null> {
  if (!(file instanceof File) || file.size === 0) return null;
  if (!file.type.startsWith("image/")) return null;
  const supabase = await createClient();
  const ext = file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
  const path = `${folder}/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from("imagens").upload(path, file, { contentType: file.type });
  if (error) return null;
  return supabase.storage.from("imagens").getPublicUrl(path).data.publicUrl;
}

async function nextPosition(table: "courses" | "modules" | "lessons", column?: string, value?: string) {
  const supabase = await createClient();
  let q = supabase.from(table).select("position").order("position", { ascending: false }).limit(1);
  if (column && value) q = q.eq(column, value);
  const { data } = await q;
  return (data?.[0]?.position ?? -1) + 1;
}

// ---------- Cursos ----------

export async function createCourse(formData: FormData) {
  const supabase = await db("/admin/cursos");
  const title = text(formData, "title");
  if (!title) back("/admin/cursos", "erro", "Informe o nome do curso.");
  const { data, error } = await supabase
    .from("courses")
    .insert({ title, slug: slugify(title), position: await nextPosition("courses") })
    .select("id")
    .single();
  if (error || !data) back("/admin/cursos", "erro", "Já existe um curso com esse nome.");
  revalidatePath("/admin", "layout");
  redirect(`/admin/cursos/${data.id}?aviso=ok`);
}

export async function updateCourse(courseId: string, formData: FormData) {
  const path = `/admin/cursos/${courseId}`;
  const supabase = await db(path);
  const title = text(formData, "title");
  const cover = await uploadImage(formData.get("cover_file"), "capas");
  const { error } = await supabase
    .from("courses")
    .update({
      title,
      slug: slugify(text(formData, "slug") || title),
      subtitle: optional(formData, "subtitle"),
      description: optional(formData, "description"),
      badge: optional(formData, "badge"),
      featured: formData.get("featured") === "on",
      published: formData.get("published") === "on",
      ...(cover ? { cover_url: cover } : {}),
      ...(formData.get("remove_cover") === "on" ? { cover_url: null } : {}),
    })
    .eq("id", courseId);
  if (error) back(path, "erro", "Não foi possível salvar. O endereço (slug) pode já estar em uso.");
  done(path);
}

export async function deleteCourse(courseId: string) {
  const supabase = await db(`/admin/cursos/${courseId}`);
  await supabase.from("courses").delete().eq("id", courseId);
  done("/admin/cursos");
}

// ---------- Módulos ----------

export async function createModule(courseId: string, formData: FormData) {
  const path = `/admin/cursos/${courseId}`;
  const supabase = await db(path);
  const title = text(formData, "title");
  if (!title) back(path, "erro", "Informe o nome do módulo.");
  await supabase.from("modules").insert({ course_id: courseId, title, position: await nextPosition("modules", "course_id", courseId) });
  done(path);
}

export async function renameModule(courseId: string, moduleId: string, formData: FormData) {
  const path = `/admin/cursos/${courseId}`;
  const supabase = await db(path);
  await supabase.from("modules").update({ title: text(formData, "title") }).eq("id", moduleId);
  done(path);
}

export async function deleteModule(courseId: string, moduleId: string) {
  const path = `/admin/cursos/${courseId}`;
  const supabase = await db(path);
  await supabase.from("modules").delete().eq("id", moduleId);
  done(path);
}

// ---------- Aulas ----------

export async function createLesson(courseId: string, moduleId: string, formData: FormData) {
  const path = `/admin/cursos/${courseId}`;
  const supabase = await db(path);
  const title = text(formData, "title");
  if (!title) back(path, "erro", "Informe o nome da aula.");
  const { data } = await supabase
    .from("lessons")
    .insert({ module_id: moduleId, title, position: await nextPosition("lessons", "module_id", moduleId) })
    .select("id")
    .single();
  revalidatePath("/admin", "layout");
  redirect(data ? `/admin/aulas/${data.id}` : path);
}

function parseMaterials(raw: string): Material[] {
  // Uma linha por material: "Nome | https://link"
  return raw
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [name, url] = line.includes("|") ? line.split("|").map((s) => s.trim()) : [line, line];
      return { name: name || url, url };
    })
    .filter((m) => /^https?:\/\//.test(m.url));
}

export async function updateLesson(lessonId: string, formData: FormData) {
  const path = `/admin/aulas/${lessonId}`;
  const supabase = await db(path);
  const thumb = await uploadImage(formData.get("thumb_file"), "aulas");
  const { error } = await supabase
    .from("lessons")
    .update({
      title: text(formData, "title"),
      description: optional(formData, "description"),
      bunny_video_id: optional(formData, "bunny_video_id"),
      coming_soon: formData.get("coming_soon") === "on",
      ...(thumb ? { thumbnail_url: thumb } : {}),
      duration_minutes: intOrNull(formData, "duration_minutes"),
      materials: parseMaterials(text(formData, "materials")),
      published: formData.get("published") === "on",
    })
    .eq("id", lessonId);
  if (error) back(path, "erro", "Não foi possível salvar a aula.");
  done(path);
}

export async function deleteLesson(courseId: string, lessonId: string) {
  const supabase = await db(`/admin/aulas/${lessonId}`);
  await supabase.from("lessons").delete().eq("id", lessonId);
  done(`/admin/cursos/${courseId}`);
}

/** Sobe ou desce um módulo/aula na ordem, trocando de posição com o vizinho. */
export async function move(table: "modules" | "lessons", id: string, direction: "up" | "down", courseId: string) {
  const path = `/admin/cursos/${courseId}`;
  const supabase = await db(path);
  const parentCol = table === "modules" ? "course_id" : "module_id";
  const { data: item } = await supabase.from(table).select(`id, position, ${parentCol}`).eq("id", id).single<Record<string, string | number>>();
  if (!item) back(path, "erro");
  const { data: siblings } = await supabase
    .from(table)
    .select("id, position")
    .eq(parentCol, item[parentCol] as string)
    .order("position");
  const list = siblings ?? [];
  const i = list.findIndex((s) => s.id === id);
  const j = direction === "up" ? i - 1 : i + 1;
  if (i === -1 || j < 0 || j >= list.length) back(path, "ok");
  // Renumera a lista inteira para evitar posições repetidas.
  const order = list.map((s) => s.id);
  [order[i], order[j]] = [order[j], order[i]];
  await Promise.all(order.map((sid, pos) => supabase.from(table).update({ position: pos }).eq("id", sid)));
  done(path);
}

// ---------- Agenda ----------

export async function createEvent(formData: FormData) {
  const supabase = await db("/admin/agenda");
  const date = text(formData, "date");
  const time = text(formData, "time");
  const title = text(formData, "title");
  if (!title || !date || !time) back("/admin/agenda", "erro", "Preencha nome, data e horário.");
  // Horário informado no fuso de Brasília.
  const startsAt = new Date(`${date}T${time}:00-03:00`).toISOString();
  await supabase.from("events").insert({
    title,
    description: optional(formData, "description"),
    starts_at: startsAt,
    duration_minutes: intOrNull(formData, "duration_minutes") ?? 60,
    meeting_url: optional(formData, "meeting_url"),
    course_id: optional(formData, "course_id"),
  });
  done("/admin/agenda");
}

export async function setEventRecording(eventId: string, formData: FormData) {
  const supabase = await db("/admin/agenda");
  await supabase.from("events").update({ recording_lesson_id: optional(formData, "recording_lesson_id") }).eq("id", eventId);
  done("/admin/agenda");
}

export async function deleteEvent(eventId: string) {
  const supabase = await db("/admin/agenda");
  await supabase.from("events").delete().eq("id", eventId);
  done("/admin/agenda");
}

// ---------- Avisos ----------

export async function createAnnouncement(formData: FormData) {
  const supabase = await db("/admin/avisos");
  const user = await requireAdmin();
  const title = text(formData, "title");
  const body = text(formData, "body");
  if (!title || !body) back("/admin/avisos", "erro", "Preencha título e texto.");
  await supabase.from("announcements").insert({ title, body, author_id: user.id });
  done("/admin/avisos");
}

export async function deleteAnnouncement(id: string) {
  const supabase = await db("/admin/avisos");
  await supabase.from("announcements").delete().eq("id", id);
  done("/admin/avisos");
}

// ---------- Mentorandos ----------

export async function addMentee(formData: FormData) {
  const path = "/admin/mentorandos";
  await db(path);
  const email = text(formData, "email").toLowerCase();
  const name = text(formData, "name");
  const password = text(formData, "password");
  const courseIds = formData.getAll("course_id").map(String).filter(Boolean);
  const expiresAt = endOfDay(text(formData, "access_until"));
  if (!email || !name) back(path, "erro", "Informe nome e e-mail.");
  if (password.length < 8) back(path, "erro", "A senha precisa ter pelo menos 8 caracteres.");

  const admin = createAdminClient();
  if (!admin) back(path, "erro", "Falta configurar a chave secreta do Supabase (SUPABASE_SECRET_KEY).");
  const { data, error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name: name },
  });
  if (error || !data.user) back(path, "erro", "Não foi possível cadastrar. Esse e-mail pode já estar cadastrado.");
  if (courseIds.length) {
    await admin.from("enrollments").upsert(
      courseIds.map((course_id) => ({ user_id: data.user.id, course_id, status: "active", source: "manual", expires_at: expiresAt })),
    );
  }
  done(path);
}

export async function setMenteePassword(userId: string, formData: FormData) {
  const path = "/admin/mentorandos";
  await db(path);
  const password = text(formData, "password");
  if (password.length < 8) back(path, "erro", "A senha precisa ter pelo menos 8 caracteres.");
  const admin = createAdminClient();
  if (!admin) back(path, "erro", "Falta configurar a chave secreta do Supabase (SUPABASE_SECRET_KEY).");
  const { error } = await admin.auth.admin.updateUserById(userId, { password });
  if (error) back(path, "erro", "Não foi possível trocar a senha.");
  done(path);
}

/** Bloqueia ou desbloqueia o login do mentorando (sem apagar o histórico). */
export async function setMenteeBlocked(userId: string, blocked: boolean) {
  const path = "/admin/mentorandos";
  await db(path);
  const admin = createAdminClient();
  if (!admin) back(path, "erro", "Falta configurar a chave secreta do Supabase (SUPABASE_SECRET_KEY).");
  await admin.auth.admin.updateUserById(userId, { ban_duration: blocked ? "876000h" : "none" });
  await admin.from("profiles").update({ blocked }).eq("id", userId);
  done(path);
}

export async function grantAccess(userId: string, formData: FormData) {
  const supabase = await db("/admin/mentorandos");
  const courseId = text(formData, "course_id");
  if (courseId) {
    // O novo curso acompanha o vencimento do contrato atual do mentorando.
    const { data: current } = await supabase
      .from("enrollments")
      .select("expires_at")
      .eq("user_id", userId)
      .eq("status", "active")
      .order("expires_at", { ascending: false, nullsFirst: true })
      .limit(1);
    await supabase.from("enrollments").upsert({
      user_id: userId,
      course_id: courseId,
      status: "active",
      source: "manual",
      expires_at: current?.[0]?.expires_at ?? null,
    });
  }
  done("/admin/mentorandos");
}

export async function revokeAccess(userId: string, courseId: string) {
  const supabase = await db("/admin/mentorandos");
  await supabase.from("enrollments").update({ status: "canceled" }).eq("user_id", userId).eq("course_id", courseId);
  done("/admin/mentorandos");
}

/** Renovação de contrato: nova data de vencimento para todos os cursos do mentorando (e reativa os vencidos). */
export async function renewContract(userId: string, formData: FormData) {
  const path = "/admin/mentorandos";
  const supabase = await db(path);
  const date = text(formData, "access_until");
  if (!date) back(path, "erro", "Escolha a nova data de vencimento.");
  await supabase
    .from("enrollments")
    .update({ expires_at: endOfDay(date), status: "active" })
    .eq("user_id", userId)
    .in("status", ["active", "expired"]);
  done(path);
}

/** Encerramento de contrato: tira o acesso a todos os cursos agora. */
export async function endContract(userId: string) {
  const path = "/admin/mentorandos";
  const supabase = await db(path);
  await supabase.from("enrollments").update({ status: "expired", expires_at: new Date().toISOString() }).eq("user_id", userId).eq("status", "active");
  done(path);
}

// ---------- Materiais ----------

export async function createFolder(formData: FormData) {
  const path = "/admin/materiais";
  const supabase = await db(path);
  const title = text(formData, "title");
  if (!title) back(path, "erro", "Informe o nome da pasta.");
  const { data } = await supabase.from("material_folders").select("position").order("position", { ascending: false }).limit(1);
  await supabase.from("material_folders").insert({
    title,
    description: optional(formData, "description"),
    icon: text(formData, "icon") || "file",
    position: (data?.[0]?.position ?? -1) + 1,
  });
  done(path);
}

export async function updateFolder(folderId: string, formData: FormData) {
  const path = "/admin/materiais";
  const supabase = await db(path);
  await supabase
    .from("material_folders")
    .update({ title: text(formData, "title"), description: optional(formData, "description"), icon: text(formData, "icon") || "file" })
    .eq("id", folderId);
  done(path);
}

export async function deleteFolder(folderId: string) {
  const path = "/admin/materiais";
  const supabase = await db(path);
  const { data: files } = await supabase.from("material_files").select("storage_path").eq("folder_id", folderId);
  const paths = (files ?? []).map((f) => f.storage_path).filter(Boolean) as string[];
  if (paths.length) await supabase.storage.from("materiais").remove(paths);
  await supabase.from("material_folders").delete().eq("id", folderId);
  done(path);
}

export async function addMaterialFile(folderId: string, formData: FormData) {
  const path = "/admin/materiais";
  const supabase = await db(path);
  const file = formData.get("file");
  const link = optional(formData, "external_url");
  let name = text(formData, "name");
  let storagePath: string | null = null;
  let size: number | null = null;
  if (file instanceof File && file.size > 0) {
    const safe = file.name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zA-Z0-9._-]+/g, "-");
    storagePath = `${folderId}/${crypto.randomUUID()}-${safe}`;
    const { error } = await supabase.storage.from("materiais").upload(storagePath, file, { contentType: file.type || undefined });
    if (error) back(path, "erro", "Não foi possível enviar o arquivo. Arquivos grandes: use um link do Google Drive.");
    size = file.size;
    name = name || file.name;
  } else if (link && /^https?:\/\//.test(link)) {
    name = name || link;
  } else {
    back(path, "erro", "Escolha um arquivo ou cole um link.");
  }
  const { data } = await supabase.from("material_files").select("position").eq("folder_id", folderId).order("position", { ascending: false }).limit(1);
  await supabase.from("material_files").insert({
    folder_id: folderId,
    name,
    storage_path: storagePath,
    external_url: storagePath ? null : link,
    size_bytes: size,
    position: (data?.[0]?.position ?? -1) + 1,
  });
  done(path);
}

export async function deleteMaterialFile(fileId: string) {
  const path = "/admin/materiais";
  const supabase = await db(path);
  const { data } = await supabase.from("material_files").select("storage_path").eq("id", fileId).maybeSingle();
  if (data?.storage_path) await supabase.storage.from("materiais").remove([data.storage_path]);
  await supabase.from("material_files").delete().eq("id", fileId);
  done(path);
}

/** Monta cursos, aulas "em breve" e pastas de materiais conforme as telas aprovadas. */
export async function seedLayoutAction() {
  await requireAdmin();
  if (isDemoMode) back("/admin/cursos", "demo");
  const { seedLayout } = await import("@/lib/setup/seed");
  try {
    await seedLayout();
  } catch (e) {
    back("/admin/cursos", "erro", e instanceof Error ? e.message : String(e));
  }
  done("/admin/cursos");
}
