export type Material = { name: string; url: string };

export type LessonSummary = {
  id: string;
  number: number; // numeração dentro do curso (Aula 01, 02...)
  title: string;
  durationMinutes: number | null;
  thumbnailUrl: string | null;
  comingSoon: boolean;
  completed: boolean;
  progressPct: number;
};

export type ModuleWithLessons = {
  id: string;
  title: string;
  lessons: LessonSummary[];
};

export type CourseSummary = {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  description: string | null;
  coverUrl: string | null;
  featured: boolean;
  badge: string | null;
  hasAccess: boolean;
  totalLessons: number;
  completedLessons: number;
  nextLessonId: string | null;
};

export type CourseDetail = CourseSummary & { modules: ModuleWithLessons[] };

export type LessonCard = LessonSummary & { courseSlug: string; courseTitle: string };

export type Comment = {
  id: string;
  authorName: string;
  body: string;
  createdAt: string;
  isMine: boolean;
};

export type LessonDetail = {
  id: string;
  number: number;
  title: string;
  description: string | null;
  bunnyVideoId: string | null;
  durationMinutes: number | null;
  materials: Material[];
  completed: boolean;
  lastPositionSeconds: number;
  course: { slug: string; title: string };
  moduleTitle: string;
  prevLessonId: string | null;
  nextLessonId: string | null;
  comments: Comment[];
};

export type EventItem = {
  id: string;
  title: string;
  description: string | null;
  startsAt: string;
  durationMinutes: number;
  meetingUrl: string | null;
  recordingLessonId: string | null;
};

export type Announcement = {
  id: string;
  title: string;
  body: string;
  createdAt: string;
  authorName: string | null;
};

export type MaterialFolder = {
  id: string;
  title: string;
  description: string | null;
  icon: string;
  fileCount: number;
};

export type MaterialFile = {
  id: string;
  name: string;
  sizeBytes: number | null;
  href: string | null;
};

export type CurrentUser = {
  id: string;
  name: string;
  email: string | null;
  role: "mentee" | "admin";
};
