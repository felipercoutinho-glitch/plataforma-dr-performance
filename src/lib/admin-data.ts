import "server-only";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { demoAnnouncements, demoCourses, demoEvents } from "./demo-data";
import { getCurrentUser } from "./data";
import { isDemoMode } from "./supabase/config";
import { createClient } from "./supabase/server";
import type { Announcement, EventItem, Material } from "./types";

export async function requireAdmin() {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") notFound();
  return user;
}

export type AdminCourseRow = {
  id: string;
  slug: string;
  title: string;
  published: boolean;
  modules: number;
  lessons: number;
  /** Aulas já liberadas: publicadas e fora do "Em breve". */
  released: number;
};

export type AdminLesson = {
  id: string;
  title: string;
  description: string | null;
  bunnyVideoId: string | null;
  thumbnailUrl: string | null;
  comingSoon: boolean;
  durationMinutes: number | null;
  materials: Material[];
  published: boolean;
  position: number;
};

export type AdminModule = { id: string; title: string; position: number; lessons: AdminLesson[] };

export type AdminCourse = {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  description: string | null;
  coverUrl: string | null;
  featured: boolean;
  badge: string | null;
  published: boolean;
  modules: AdminModule[];
};

export type AdminLessonDetail = AdminLesson & { courseId: string; courseTitle: string; moduleTitle: string };

export type Mentee = {
  id: string;
  name: string;
  email: string | null;
  role: "mentee" | "admin";
  blocked: boolean;
  createdAt: string;
  courses: { courseId: string; title: string; status: string; expiresAt: string | null }[];
};

function demoAdminCourse(id: string): AdminCourse | null {
  const c = demoCourses.find((x) => x.id === id);
  if (!c) return null;
  return {
    id: c.id,
    slug: c.slug,
    title: c.title,
    subtitle: c.subtitle,
    description: c.description,
    coverUrl: c.coverUrl,
    featured: c.featured,
    badge: c.badge,
    published: true,
    modules: c.modules.map((m, i) => ({
      id: m.id,
      title: m.title,
      position: i,
      lessons: m.lessons.map((l, j) => ({
        id: l.id,
        title: l.title,
        description: l.description,
        bunnyVideoId: null,
        thumbnailUrl: l.thumbnailUrl,
        comingSoon: l.comingSoon,
        durationMinutes: l.durationMinutes,
        materials: [],
        published: true,
        position: j,
      })),
    })),
  };
}

type LessonRow = {
  id: string;
  title: string;
  description: string | null;
  bunny_video_id: string | null;
  thumbnail_url: string | null;
  coming_soon: boolean;
  duration_minutes: number | null;
  materials: Material[] | null;
  published: boolean;
  position: number;
};

function mapLesson(l: LessonRow): AdminLesson {
  return {
    id: l.id,
    title: l.title,
    description: l.description,
    bunnyVideoId: l.bunny_video_id,
    thumbnailUrl: l.thumbnail_url,
    comingSoon: l.coming_soon,
    durationMinutes: l.duration_minutes,
    materials: l.materials ?? [],
    published: l.published,
    position: l.position,
  };
}

export async function listAdminCourses(): Promise<AdminCourseRow[]> {
  await requireAdmin();
  if (isDemoMode) {
    return demoCourses.map((c) => ({
      id: c.id,
      slug: c.slug,
      title: c.title,
      published: true,
      modules: c.modules.length,
      lessons: c.modules.reduce((n, m) => n + m.lessons.length, 0),
      released: c.modules.reduce((n, m) => n + m.lessons.filter((l) => !l.comingSoon).length, 0),
    }));
  }
  const supabase = await createClient();
  const { data } = await supabase
    .from("courses")
    .select("id, slug, title, published, modules(id, lessons(id, published, coming_soon))")
    .order("position")
    .returns<{ id: string; slug: string; title: string; published: boolean; modules: { id: string; lessons: { id: string; published: boolean; coming_soon: boolean }[] }[] }[]>();
  return (data ?? []).map((c) => ({
    id: c.id,
    slug: c.slug,
    title: c.title,
    published: c.published,
    modules: c.modules.length,
    lessons: c.modules.reduce((n, m) => n + m.lessons.length, 0),
    released: c.modules.reduce((n, m) => n + m.lessons.filter((l) => l.published && !l.coming_soon).length, 0),
  }));
}

export async function getAdminCourse(id: string): Promise<AdminCourse | null> {
  await requireAdmin();
  if (isDemoMode) return demoAdminCourse(id);
  const supabase = await createClient();
  const { data: c } = await supabase
    .from("courses")
    .select("id, slug, title, subtitle, description, cover_url, featured, badge, published, modules(id, title, position, lessons(id, title, description, bunny_video_id, thumbnail_url, coming_soon, duration_minutes, materials, published, position))")
    .eq("id", id)
    .maybeSingle<{
      id: string;
      slug: string;
      title: string;
      subtitle: string | null;
      description: string | null;
      cover_url: string | null;
      featured: boolean;
      badge: string | null;
      published: boolean;
      modules: { id: string; title: string; position: number; lessons: LessonRow[] }[];
    }>();
  if (!c) return null;
  return {
    id: c.id,
    slug: c.slug,
    title: c.title,
    subtitle: c.subtitle,
    description: c.description,
    coverUrl: c.cover_url,
    featured: c.featured,
    badge: c.badge,
    published: c.published,
    modules: [...c.modules]
      .sort((a, b) => a.position - b.position)
      .map((m) => ({
        id: m.id,
        title: m.title,
        position: m.position,
        lessons: [...m.lessons].sort((a, b) => a.position - b.position).map(mapLesson),
      })),
  };
}

export async function getAdminLesson(id: string): Promise<AdminLessonDetail | null> {
  await requireAdmin();
  if (isDemoMode) {
    for (const c of demoCourses) {
      const course = demoAdminCourse(c.id)!;
      for (const m of course.modules) {
        const l = m.lessons.find((x) => x.id === id);
        if (l) return { ...l, courseId: c.id, courseTitle: c.title, moduleTitle: m.title };
      }
    }
    return null;
  }
  const supabase = await createClient();
  const { data } = await supabase
    .from("lessons")
    .select("id, title, description, bunny_video_id, thumbnail_url, coming_soon, duration_minutes, materials, published, position, modules(title, courses(id, title))")
    .eq("id", id)
    .maybeSingle<LessonRow & { modules: { title: string; courses: { id: string; title: string } } }>();
  if (!data) return null;
  return { ...mapLesson(data), courseId: data.modules.courses.id, courseTitle: data.modules.courses.title, moduleTitle: data.modules.title };
}

export async function listAdminEvents(): Promise<(EventItem & { courseId: string | null })[]> {
  await requireAdmin();
  if (isDemoMode) return demoEvents.map((e) => ({ ...e, courseId: null }));
  const supabase = await createClient();
  const { data } = await supabase
    .from("events")
    .select("id, title, description, starts_at, duration_minutes, meeting_url, recording_lesson_id, course_id")
    .order("starts_at", { ascending: false })
    .limit(100);
  return (data ?? []).map((e) => ({
    id: e.id,
    title: e.title,
    description: e.description,
    startsAt: e.starts_at,
    durationMinutes: e.duration_minutes,
    meetingUrl: e.meeting_url,
    recordingLessonId: e.recording_lesson_id,
    courseId: e.course_id,
  }));
}

export async function listAdminAnnouncements(): Promise<Announcement[]> {
  await requireAdmin();
  if (isDemoMode) return demoAnnouncements;
  const supabase = await createClient();
  const { data } = await supabase.from("announcements").select("id, title, body, created_at").order("created_at", { ascending: false }).limit(100);
  return (data ?? []).map((a) => ({ id: a.id, title: a.title, body: a.body, createdAt: a.created_at, authorName: null }));
}

/** Hora atual para cálculos de vencimento (marca a página como dinâmica). */
export async function currentTime() {
  await connection();
  return Date.now();
}

export async function listMentees(): Promise<Mentee[]> {
  await requireAdmin();
  await connection();
  if (isDemoMode) {
    return [
      { id: "u1", name: "Ana Souza", email: "ana@exemplo.com", role: "mentee", blocked: false, createdAt: new Date().toISOString(), courses: [{ courseId: "c1", title: demoCourses[0].title, status: "active", expiresAt: null }, { courseId: "c2", title: demoCourses[1].title, status: "active", expiresAt: null }] },
      { id: "u2", name: "Bruno Lima", email: "bruno@exemplo.com", role: "mentee", blocked: false, createdAt: new Date().toISOString(), courses: [{ courseId: "c1", title: demoCourses[0].title, status: "active", expiresAt: null }] },
    ];
  }
  const supabase = await createClient();
  const { data } = await supabase
    .from("profiles")
    .select("id, full_name, email, role, blocked, created_at, enrollments(course_id, status, expires_at, courses(title))")
    .order("created_at", { ascending: false })
    .returns<{
      id: string;
      full_name: string | null;
      email: string | null;
      role: "mentee" | "admin";
      blocked: boolean;
      created_at: string;
      enrollments: { course_id: string; status: string; expires_at: string | null; courses: { title: string } | null }[];
    }[]>();
  return (data ?? []).map((p) => ({
    id: p.id,
    name: p.full_name ?? p.email ?? "Sem nome",
    email: p.email,
    role: p.role,
    blocked: p.blocked,
    createdAt: p.created_at,
    courses: p.enrollments.map((e) => ({ courseId: e.course_id, title: e.courses?.title ?? "", status: e.status, expiresAt: e.expires_at })),
  }));
}

export type AdminFolder = {
  id: string;
  title: string;
  description: string | null;
  icon: string;
  files: { id: string; name: string; sizeBytes: number | null; isLink: boolean }[];
};

export async function listAdminFolders(): Promise<AdminFolder[]> {
  await requireAdmin();
  if (isDemoMode) {
    const { demoFolders } = await import("./demo-data");
    return demoFolders.map((f) => ({
      id: f.id,
      title: f.title,
      description: f.description,
      icon: f.icon,
      files: f.files.map((name, i) => ({ id: `${f.id}-${i}`, name, sizeBytes: null, isLink: false })),
    }));
  }
  const supabase = await createClient();
  const { data } = await supabase
    .from("material_folders")
    .select("id, title, description, icon, position, material_files(id, name, size_bytes, external_url, position)")
    .order("position")
    .returns<{ id: string; title: string; description: string | null; icon: string; material_files: { id: string; name: string; size_bytes: number | null; external_url: string | null; position: number }[] }[]>();
  return (data ?? []).map((f) => ({
    id: f.id,
    title: f.title,
    description: f.description,
    icon: f.icon,
    files: [...f.material_files].sort((a, b) => a.position - b.position).map((x) => ({ id: x.id, name: x.name, sizeBytes: x.size_bytes, isLink: Boolean(x.external_url) })),
  }));
}
