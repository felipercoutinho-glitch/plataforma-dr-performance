import "server-only";
import { cache } from "react";
import { demoAnnouncements, demoCourses, demoEvents, demoFolders, demoUser } from "./demo-data";
import { isDemoMode } from "./supabase/config";
import { createClient } from "./supabase/server";
import type {
  Announcement,
  CourseDetail,
  CourseSummary,
  CurrentUser,
  EventItem,
  LessonCard,
  LessonDetail,
  Material,
  MaterialFile,
  MaterialFolder,
  ModuleWithLessons,
} from "./types";

export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  if (isDemoMode) return demoUser;
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims?.sub) return null;
  const { data: profile } = await supabase.from("profiles").select("full_name, role").eq("id", claims.sub).maybeSingle();
  return {
    id: claims.sub,
    email: (claims.email as string | undefined) ?? null,
    name: profile?.full_name ?? (claims.email as string | undefined) ?? "Mentorado",
    role: profile?.role === "admin" ? "admin" : "mentee",
  };
});

type CourseBase = Omit<CourseSummary, "totalLessons" | "completedLessons" | "nextLessonId">;

function summarize(base: CourseBase, modules: ModuleWithLessons[]): CourseDetail {
  // Numera as aulas em sequência dentro do curso.
  let n = 0;
  const numbered = modules.map((m) => ({ ...m, lessons: m.lessons.map((l) => ({ ...l, number: ++n })) }));
  const lessons = numbered.flatMap((m) => m.lessons).filter((l) => !l.comingSoon);
  const next = lessons.find((l) => !l.completed && l.progressPct > 0) ?? lessons.find((l) => !l.completed) ?? lessons[0];
  return {
    ...base,
    modules: numbered,
    totalLessons: lessons.length,
    completedLessons: lessons.filter((l) => l.completed).length,
    nextLessonId: next?.id ?? null,
  };
}

type LessonRow = {
  id: string;
  title: string;
  duration_minutes: number | null;
  thumbnail_url: string | null;
  coming_soon: boolean;
  position: number;
};

type CourseRow = {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  description: string | null;
  cover_url: string | null;
  featured: boolean;
  badge: string | null;
  modules: { id: string; title: string; position: number; lessons: LessonRow[] }[];
};

const loadCourses = cache(async (): Promise<CourseDetail[]> => {
  if (isDemoMode) {
    return demoCourses.map((c) =>
      summarize(
        { id: c.id, slug: c.slug, title: c.title, subtitle: c.subtitle, description: c.description, coverUrl: c.coverUrl, featured: c.featured, badge: c.badge, hasAccess: c.hasAccess },
        c.modules.map((m) => ({
          id: m.id,
          title: m.title,
          lessons: m.lessons.map((l) => ({
            id: l.id,
            number: 0,
            title: l.title,
            durationMinutes: l.durationMinutes,
            thumbnailUrl: l.thumbnailUrl,
            comingSoon: l.comingSoon,
            completed: l.progressPct >= 100,
            progressPct: l.progressPct,
          })),
        })),
      ),
    );
  }

  const user = await getCurrentUser();
  if (!user) return [];
  const supabase = await createClient();
  const { data: courses } = await supabase
    .from("courses")
    .select("id, slug, title, subtitle, description, cover_url, featured, badge, modules(id, title, position, lessons(id, title, duration_minutes, thumbnail_url, coming_soon, position))")
    .order("position")
    .returns<CourseRow[]>();
  if (!courses?.length) return [];

  const [{ data: enrollments }, { data: progress }] = await Promise.all([
    supabase.from("enrollments").select("course_id, status, expires_at").eq("user_id", user.id),
    supabase.from("lesson_progress").select("lesson_id, completed_at, last_position_seconds").eq("user_id", user.id),
  ]);
  const now = Date.now();
  const access = new Set(
    (enrollments ?? [])
      .filter((e) => e.status === "active" && (!e.expires_at || Date.parse(e.expires_at) > now))
      .map((e) => e.course_id as string),
  );
  const prog = new Map((progress ?? []).map((p) => [p.lesson_id as string, p]));

  return courses.map((c) => {
    const modules = [...c.modules]
      .sort((a, b) => a.position - b.position)
      .map((m) => ({
        id: m.id,
        title: m.title,
        lessons: [...m.lessons]
          .sort((a, b) => a.position - b.position)
          .map((l) => {
            const p = prog.get(l.id);
            const completed = Boolean(p?.completed_at);
            const watched = l.duration_minutes && p ? Math.min(99, Math.round((p.last_position_seconds / (l.duration_minutes * 60)) * 100)) : 0;
            return {
              id: l.id,
              number: 0,
              title: l.title,
              durationMinutes: l.duration_minutes,
              thumbnailUrl: l.thumbnail_url,
              comingSoon: l.coming_soon,
              completed,
              progressPct: completed ? 100 : watched,
            };
          }),
      }));
    return summarize(
      {
        id: c.id,
        slug: c.slug,
        title: c.title,
        subtitle: c.subtitle,
        description: c.description,
        coverUrl: c.cover_url,
        featured: c.featured,
        badge: c.badge,
        hasAccess: user.role === "admin" || access.has(c.id),
      },
      modules,
    );
  });
});

function toSummary(c: CourseDetail): CourseSummary {
  const { modules, ...rest } = c;
  void modules;
  return rest;
}

export async function listCourses(): Promise<CourseSummary[]> {
  return (await loadCourses()).map(toSummary);
}

export async function getCourse(slug: string): Promise<CourseDetail | null> {
  return (await loadCourses()).find((c) => c.slug === slug) ?? null;
}

/** Todas as aulas dos cursos liberados (e as "em breve" de todos), na ordem, para a tela "Minhas Aulas". */
export async function listMyLessons(): Promise<LessonCard[]> {
  // Cursos sem acesso ainda mostram as aulas "em breve", para a grade ficar completa.
  const courses = await loadCourses();
  return courses.flatMap((c) =>
    c.modules.flatMap((m) =>
      m.lessons.filter((l) => c.hasAccess || l.comingSoon).map((l) => ({ ...l, courseSlug: c.slug, courseTitle: c.title })),
    ),
  );
}

export async function getLesson(lessonId: string): Promise<LessonDetail | null> {
  const user = await getCurrentUser();
  const courses = await loadCourses();
  const course = courses.find((c) => c.modules.some((m) => m.lessons.some((l) => l.id === lessonId)));
  if (!course || !course.hasAccess) return null;
  const flat = course.modules.flatMap((m) => m.lessons.map((l) => ({ ...l, moduleTitle: m.title })));
  const playable = flat.filter((l) => !l.comingSoon);
  const i = playable.findIndex((l) => l.id === lessonId);
  const summary = flat.find((l) => l.id === lessonId)!;
  if (summary.comingSoon) return null;

  const base = {
    id: summary.id,
    number: summary.number,
    title: summary.title,
    durationMinutes: summary.durationMinutes,
    completed: summary.completed,
    course: { slug: course.slug, title: course.title },
    moduleTitle: summary.moduleTitle,
    prevLessonId: playable[i - 1]?.id ?? null,
    nextLessonId: playable[i + 1]?.id ?? null,
  };

  if (isDemoMode) {
    const demo = demoCourses.flatMap((c) => c.modules.flatMap((m) => m.lessons)).find((l) => l.id === lessonId);
    return {
      ...base,
      description: demo?.description || null,
      bunnyVideoId: null,
      materials: [{ name: "Material de apoio da aula (exemplo).pdf", url: "#" }],
      lastPositionSeconds: 0,
      comments: [
        { id: "k1", authorName: "Ana", body: "Excelente aula! Já apliquei com a minha equipe.", createdAt: "2026-12-12T15:00:00.000Z", isMine: false },
      ],
    };
  }

  if (!user) return null;
  const supabase = await createClient();
  const [{ data: lesson }, { data: progress }, { data: comments }] = await Promise.all([
    supabase.from("lessons").select("description, bunny_video_id, materials").eq("id", lessonId).maybeSingle<{ description: string | null; bunny_video_id: string | null; materials: Material[] | null }>(),
    supabase.from("lesson_progress").select("last_position_seconds").eq("user_id", user.id).eq("lesson_id", lessonId).maybeSingle(),
    supabase
      .from("comments")
      .select("id, body, created_at, author_id, profiles(full_name)")
      .eq("lesson_id", lessonId)
      .order("created_at")
      .returns<{ id: string; body: string; created_at: string; author_id: string; profiles: { full_name: string | null } | null }[]>(),
  ]);
  if (!lesson) return null;
  return {
    ...base,
    description: lesson.description,
    bunnyVideoId: lesson.bunny_video_id,
    materials: lesson.materials ?? [],
    lastPositionSeconds: progress?.last_position_seconds ?? 0,
    comments: (comments ?? []).map((c) => ({
      id: c.id,
      body: c.body,
      createdAt: c.created_at,
      authorName: c.profiles?.full_name ?? "Mentorado",
      isMine: c.author_id === user.id,
    })),
  };
}

export async function listUpcomingEvents(limit = 20): Promise<EventItem[]> {
  if (isDemoMode) return demoEvents.slice(0, limit);
  const supabase = await createClient();
  const since = new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString();
  const { data } = await supabase
    .from("events")
    .select("id, title, description, starts_at, duration_minutes, meeting_url, recording_lesson_id")
    .gte("starts_at", since)
    .order("starts_at")
    .limit(limit);
  return (data ?? []).map((e) => ({
    id: e.id,
    title: e.title,
    description: e.description,
    startsAt: e.starts_at,
    durationMinutes: e.duration_minutes,
    meetingUrl: e.meeting_url,
    recordingLessonId: e.recording_lesson_id,
  }));
}

export async function getEvent(id: string): Promise<EventItem | null> {
  if (isDemoMode) return demoEvents.find((e) => e.id === id) ?? null;
  const supabase = await createClient();
  const { data: e } = await supabase
    .from("events")
    .select("id, title, description, starts_at, duration_minutes, meeting_url, recording_lesson_id")
    .eq("id", id)
    .maybeSingle();
  if (!e) return null;
  return { id: e.id, title: e.title, description: e.description, startsAt: e.starts_at, durationMinutes: e.duration_minutes, meetingUrl: e.meeting_url, recordingLessonId: e.recording_lesson_id };
}

export async function listAnnouncements(limit = 20): Promise<Announcement[]> {
  if (isDemoMode) return demoAnnouncements.slice(0, limit);
  const supabase = await createClient();
  const { data } = await supabase
    .from("announcements")
    .select("id, title, body, created_at, profiles(full_name)")
    .order("created_at", { ascending: false })
    .limit(limit)
    .returns<{ id: string; title: string; body: string; created_at: string; profiles: { full_name: string | null } | null }[]>();
  return (data ?? []).map((a) => ({ id: a.id, title: a.title, body: a.body, createdAt: a.created_at, authorName: a.profiles?.full_name ?? null }));
}

export async function listMaterialFolders(): Promise<MaterialFolder[]> {
  if (isDemoMode) return demoFolders.map(({ files, ...f }) => ({ ...f, fileCount: files.length }));
  const supabase = await createClient();
  const { data } = await supabase
    .from("material_folders")
    .select("id, title, description, icon, material_files(count)")
    .order("position")
    .returns<{ id: string; title: string; description: string | null; icon: string; material_files: { count: number }[] }[]>();
  return (data ?? []).map((f) => ({ id: f.id, title: f.title, description: f.description, icon: f.icon, fileCount: f.material_files[0]?.count ?? 0 }));
}

export async function getMaterialFolder(id: string): Promise<(MaterialFolder & { files: MaterialFile[] }) | null> {
  if (isDemoMode) {
    const f = demoFolders.find((x) => x.id === id);
    if (!f) return null;
    return { ...f, fileCount: f.files.length, files: f.files.map((name, i) => ({ id: `${f.id}-${i}`, name, sizeBytes: 48_000 + i * 12_000, href: null })) };
  }
  const supabase = await createClient();
  const { data: f } = await supabase
    .from("material_folders")
    .select("id, title, description, icon, material_files(id, name, storage_path, external_url, size_bytes, position)")
    .eq("id", id)
    .maybeSingle<{
      id: string;
      title: string;
      description: string | null;
      icon: string;
      material_files: { id: string; name: string; storage_path: string | null; external_url: string | null; size_bytes: number | null; position: number }[];
    }>();
  if (!f) return null;
  const files = [...f.material_files].sort((a, b) => a.position - b.position);
  const paths = files.map((x) => x.storage_path).filter((p): p is string => Boolean(p));
  const signed = new Map<string, string>();
  if (paths.length) {
    // Links temporários (1 hora) para baixar do armazenamento privado.
    const { data } = await supabase.storage.from("materiais").createSignedUrls(paths, 3600, { download: true });
    data?.forEach((s) => s.path && s.signedUrl && signed.set(s.path, s.signedUrl));
  }
  return {
    id: f.id,
    title: f.title,
    description: f.description,
    icon: f.icon,
    fileCount: files.length,
    files: files.map((x) => ({
      id: x.id,
      name: x.name,
      sizeBytes: x.size_bytes,
      href: x.storage_path ? signed.get(x.storage_path) ?? null : x.external_url,
    })),
  };
}
