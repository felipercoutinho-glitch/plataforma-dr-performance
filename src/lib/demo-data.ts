// Dados de exemplo usados enquanto o Supabase não está conectado (modo demonstração).
import type { Announcement, CurrentUser, EventItem } from "./types";

type DemoLesson = {
  id: string;
  title: string;
  description: string;
  durationMinutes: number;
  completed: boolean;
};
type DemoModule = { id: string; title: string; lessons: DemoLesson[] };
type DemoCourse = {
  id: string;
  slug: string;
  title: string;
  description: string;
  hasAccess: boolean;
  modules: DemoModule[];
};

export const demoUser: CurrentUser = {
  id: "demo",
  name: "Mentorando de exemplo",
  email: "exemplo@drperformance.com.br",
  role: "mentee",
};

export const demoCourses: DemoCourse[] = [
  {
    id: "c1",
    slug: "fundamentos-da-performance",
    title: "Fundamentos da Performance",
    description: "A base do método: diagnóstico, metas e rotina de alta performance.",
    hasAccess: true,
    modules: [
      {
        id: "m1",
        title: "Módulo 1 · Diagnóstico",
        lessons: [
          { id: "l1", title: "Boas-vindas e como usar a plataforma", description: "Um tour pela plataforma e pelo método.", durationMinutes: 8, completed: true },
          { id: "l2", title: "Onde você está hoje", description: "Ferramenta de diagnóstico inicial.", durationMinutes: 42, completed: true },
          { id: "l3", title: "Definindo suas metas", description: "Como transformar objetivos em metas claras.", durationMinutes: 55, completed: false },
        ],
      },
      {
        id: "m2",
        title: "Módulo 2 · Rotina",
        lessons: [
          { id: "l4", title: "Planejamento semanal", description: "Estrutura de uma semana de alta performance.", durationMinutes: 61, completed: false },
          { id: "l5", title: "Energia e foco", description: "Hábitos que sustentam a performance.", durationMinutes: 48, completed: false },
        ],
      },
    ],
  },
  {
    id: "c2",
    slug: "mentoria-em-grupo",
    title: "Mentoria em Grupo · Encontros gravados",
    description: "As gravações dos encontros ao vivo, organizadas por mês.",
    hasAccess: true,
    modules: [
      {
        id: "m3",
        title: "Dezembro de 2026",
        lessons: [
          { id: "l6", title: "Encontro 1 · Planejamento de 2027", description: "Gravação do encontro ao vivo no Teams.", durationMinutes: 90, completed: false },
        ],
      },
    ],
  },
  {
    id: "c3",
    slug: "lideranca-de-alta-performance",
    title: "Liderança de Alta Performance",
    description: "Curso avançado para quem lidera equipes.",
    hasAccess: false,
    modules: [
      {
        id: "m4",
        title: "Módulo 1 · O líder como exemplo",
        lessons: [
          { id: "l7", title: "Introdução", description: "", durationMinutes: 20, completed: false },
        ],
      },
    ],
  },
];

function daysFromNow(days: number, hour: number) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(hour, 0, 0, 0);
  return d.toISOString();
}

export const demoEvents: EventItem[] = [
  { id: "e1", title: "Mentoria em grupo · Encontro 2", description: "Revisão das metas do mês.", startsAt: daysFromNow(3, 19), durationMinutes: 90, meetingUrl: "https://teams.microsoft.com/", recordingLessonId: null },
  { id: "e2", title: "Sessão individual", description: "Acompanhamento 1:1.", startsAt: daysFromNow(8, 10), durationMinutes: 60, meetingUrl: "https://teams.microsoft.com/", recordingLessonId: null },
];

export const demoAnnouncements: Announcement[] = [
  { id: "a1", title: "Bem-vindo à plataforma!", body: "Aqui ficam as aulas, as gravações dos encontros e a agenda. Comece pelo curso Fundamentos da Performance.", createdAt: daysFromNow(-1, 9), authorName: "Dr. Performance" },
];
