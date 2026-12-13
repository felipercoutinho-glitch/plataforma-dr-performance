import "server-only";
import { cache } from "react";
import { demoAnnouncements, demoCourses, demoEvents, demoUser } from "./demo-data";
import { isDemoMode } from "./supabase/config";
import { createClient } from "./supabase/server";
import type {
  Announcement,
  CourseDetail,
  CourseSummary,
  CurrentUser,
  EventItem,
  LessonDetail,
  Material,
  ModuleWithLessons,
} from "./types";

export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  if (isDemoMode) return demoUser;
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims?.sub) return null;
  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, role")
    .eq("id", claims.sub)
    .maybeSingle();
  return {
    id: claims.sub,
    email: (claims.email as string | undefined) ?? null,
    name: profile?.full_name ?? (claims.email as string | undefined) ?? "Mentorando",
    role: profile?.role === "admin" ? "admin" : "mentee",
  };
});

function summarize(
  base: { id: string; slug: string; title: string; description: string | null; hasAccess: boolean },
  modules: ModuleWithLessons[],
): CourseDetail {
  const lessons = modules.flatMap((m) => m.lessons);
  return {
    ...base,
    modules,
    totalLessons: lessons.length,
    completedLessons: lessons.filter((l) => l.completed).length,
    nextLessonId: (lessons.find((l) => !l.completed) ?? lessons[0])?.id ?? null,
  };
}

type CourseRow = {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  modules: {
    id: string;
    title: string;
    position: number;
    lessons: { id: string; title: string; duration_minutes: number | null; position: number }[];
  }[];
};

async function loadCourses(slug?: string): Promise<CourseDetail[]> {
  if (isDemoMode) {
    return demoCourses
      .filter((c) => !slug || c.slug === slug)
      .map((c) =>
        summarize(
          c,
          c.modules.map((m) => ({
            id: m.id,
            title: m.title,
            lessons: m.lessons.map((l) => ({
              id: l.id,
              title: l.title,
              durationMinutes: l.durationMinutes,
              completed: c.hasAccess && l.completed,
            })),
          })),
        ),
      );
  }

  const supabase = await createClient();
  const user = await getCurrentUser();
  if (!user) return [];

  let query = supabase
    .from("courses")
    .select("id, slug, title, description, modules(id, title, position, lessons(id, title, duration_minutes, position))")
    .order("position");
  if (slug) query = query.eq("slug", slug);
  const { data: courses } = await query.returns<CourseRow[]>();
  if (!courses?.length) return [];

  const [{ data: enrollments }, { data: progress }] = await Promise.all([
    supabase.from("enrollments").select("course_id, status, expires_at").eq("user_id", user.id),
    supabase.from("lesson_progress").select("lesson_id").eq("user_id", user.id).not("completed_at", "is", null),
  ]);
  const now = Date.now();
  const access = new Set(
    (enrollments ?? [])
      .filter((e) => e.status === "active" && (!e.expires_at || Date.parse(e.expires_at) > now))
      .map((e) => e.course_id as string),
  );
  const done = new Set((progress ?? []).map((p) => p.lesson_id as string));

  return courses.map((c) => {
    const hasAccess = user.role === "admin" || access.has(c.id);
    const modules = [...c.modules]
      .sort((a, b) => a.position - b.position)
      .map((m) => ({
        id: m.id,
        title: m.title,
        lessons: [...m.lessons]
          .sort((a, b) => a.position - b.position)
          .map((l) => ({ id: l.id, title: l.title, durationMinutes: l.duration_minutes, completed: done.has(l.id) })),
      }));
    return summarize({ id: c.id, slug: c.slug, title: c.title, description: c.description, hasAccess }, modules);
  });
}

export async function listCourses(): Promise<CourseSummary[]> {
  const courses = await loadCourses();
  return courses.map((c) => ({
    id: c.id,
    slug: c.slug,
    title: c.title,
    description: c.description,
    hasAccess: c.hasAccess,
    totalLessons: c.totalLessons,
    completedLessons: c.completedLessons,
    nextLessonId: c.nextLessonId,
  }));
}

export async function getCourse(slug: string): Promise<CourseDetail | null> {
  const [course] = await loadCourses(slug);
  return course ?? null;
}

export async function getLesson(lessonId: string): Promise<LessonDetail | null> {
  const user = await getCurrentUser();

  if (isDemoMode) {
    for (const c of demoCourses) {
      const flat = c.modules.flatMap((m) => m.lessons.map((l) => ({ ...l, moduleTitle: m.title })));
      const i = flat.findIndex((l) => l.id === lessonId);
      if (i === -1) continue;
      if (!c.hasAccess) return null;
      const l = flat[i];
      return {
        id: l.id,
        title: l.title,
        description: l.description,
        bunnyVideoId: null,
        durationMinutes: l.durationMinutes,
        materials: [{ name: "Material de apoio (exemplo).pdf", url: "#" }],
        completed: l.completed,
        course: { slug: c.slug, title: c.title },
        moduleTitle: l.moduleTitle,
        prevLessonId: flat[i - 1]?.id ?? null,
        nextLessonId: flat[i + 1]?.id ?? null,
        comments: [
          { id: "k1", authorName: "Ana", body: "Excelente aula! A parte das metas trimestrais me ajudou muito.", createdAt: new Date().toISOString(), isMine: false },
        ],
      };
    }
    return null;
  }

  if (!user) return null;
  const supabase = await createClient();
  // A política de segurança (RLS) só devolve a aula se o aluno tiver acesso ao curso.
  const { data: lesson } = await supabase
    .from("lessons")
    .select("id, title, description, bunny_video_id, duration_minutes, materials, module_id, modules(title, courses(slug))")
    .eq("id", lessonId)
    .maybeSingle<{
      id: string;
      title: string;
      description: string | null;
      bunny_video_id: string | null;
      duration_minutes: number | null;
      materials: Material[] | null;
      modules: { title: string; courses: { slug: string } };
    }>();
  if (!lesson) return null;

  const course = await getCourse(lesson.modules.courses.slug);
  if (!course) return null;
  const flat = course.modules.flatMap((m) => m.lessons);
  const i = flat.findIndex((l) => l.id === lesson.id);

  const { data: comments } = await supabase
    .from("comments")
    .select("id, body, created_at, author_id, profiles(full_name)")
    .eq("lesson_id", lesson.id)
    .order("created_at")
    .returns<{ id: string; body: string; created_at: string; author_id: string; profiles: { full_name: string | null } | null }[]>();

  return {
    id: lesson.id,
    title: lesson.title,
    description: lesson.description,
    bunnyVideoId: lesson.bunny_video_id,
    durationMinutes: lesson.duration_minutes,
    materials: lesson.materials ?? [],
    completed: flat[i]?.completed ?? false,
    course: { slug: course.slug, title: course.title },
    moduleTitle: lesson.modules.title,
    prevLessonId: flat[i - 1]?.id ?? null,
    nextLessonId: flat[i + 1]?.id ?? null,
    comments: (comments ?? []).map((c) => ({
      id: c.id,
      body: c.body,
      createdAt: c.created_at,
      authorName: c.profiles?.full_name ?? "Mentorando",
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

export async function listAnnouncements(limit = 20): Promise<Announcement[]> {
  if (isDemoMode) return demoAnnouncements.slice(0, limit);
  const supabase = await createClient();
  const { data } = await supabase
    .from("announcements")
    .select("id, title, body, created_at, profiles(full_name)")
    .order("created_at", { ascending: false })
    .limit(limit)
    .returns<{ id: string; title: string; body: string; created_at: string; profiles: { full_name: string | null } | null }[]>();
  return (data ?? []).map((a) => ({
    id: a.id,
    title: a.title,
    body: a.body,
    createdAt: a.created_at,
    authorName: a.profiles?.full_name ?? null,
  }));
}
