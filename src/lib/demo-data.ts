// Dados de exemplo usados enquanto o Supabase não está conectado (modo demonstração).
// Textos e imagens seguem as telas aprovadas pelo Felipe.
import type { Announcement, CurrentUser, EventItem, MaterialFolder } from "./types";

export type DemoLesson = {
  id: string;
  title: string;
  description: string;
  durationMinutes: number;
  thumbnailUrl: string | null;
  comingSoon: boolean;
  progressPct: number;
};
export type DemoModule = { id: string; title: string; lessons: DemoLesson[] };
export type DemoCourse = {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  description: string;
  coverUrl: string | null;
  featured: boolean;
  badge: string | null;
  hasAccess: boolean;
  modules: DemoModule[];
};

export const demoUser: CurrentUser = {
  id: "demo",
  name: "Mentorado de exemplo",
  email: "exemplo@drperformance.com.br",
  role: "admin", // no modo demonstração o painel do administrador fica visível
};

const metodo: [string, number, boolean][] = [
  ["Como criar programas de acompanhamento", 100, false],
  ["Como fazer seu time de fisioterapeutas quebrar as crenças limitantes sobre vendas", 75, false],
  ["Escala 6x1", 100, false],
  ["Plano de carreira para fisioterapeutas", 60, false],
  ["Plano de carreira para recepcionistas", 40, false],
  ["Como fazer Follow-up sem parecer ser vendedor", 100, false],
  ["7 passos para prospecção", 20, false],
  ["Como treinar recepção para aumentar a conversão de agendamentos", 0, true],
  ["Como antecipar as objeções na venda do plano de tratamento", 0, true],
  ["Como fazer captação ativa de pacientes", 0, true],
  ["4 estratégias infalíveis na campanha de captação", 0, true],
  ["Como fazer sua gestão de tempo", 0, true],
  ["Como fazer o passo a passo do agendamento", 0, true],
];

function trilha(id: string, slug: string, title: string, subtitle: string, cover: string, aulas: string[]): DemoCourse {
  return {
    id,
    slug,
    title,
    subtitle,
    description: `${title} ${subtitle}: aulas práticas para aplicar na sua clínica.`,
    coverUrl: `/img/cursos/${cover}.jpg`,
    featured: false,
    badge: null,
    hasAccess: true,
    modules: [
      {
        id: `${id}-m1`,
        title: "Módulo 1",
        lessons: aulas.map((t, i) => ({
          id: `${id}-l${i + 1}`,
          title: t,
          description: "",
          durationMinutes: 40 + i * 7,
          thumbnailUrl: null,
          comingSoon: false,
          progressPct: 0,
        })),
      },
    ],
  };
}

export const demoCourses: DemoCourse[] = [
  {
    id: "metodo",
    slug: "metodo-doutor-performance",
    title: "Método Doutor Performance",
    subtitle: null,
    description: "O passo a passo para estruturar, escalar e tornar sua clínica mais lucrativa.",
    coverUrl: "/img/destaque-mentores.jpg",
    featured: true,
    badge: "NOVO CURSO",
    hasAccess: true,
    modules: [
      {
        id: "metodo-m1",
        title: "Método Doutor Performance",
        lessons: metodo.map(([title, pct, soon], i) => ({
          id: `l${i + 1}`,
          title,
          description: soon ? "" : "Aula gravada do Método Doutor Performance.",
          durationMinutes: 45 + ((i * 11) % 30),
          thumbnailUrl: `/img/aulas/aula-${String(i + 1).padStart(2, "0")}.jpg`,
          comingSoon: soon,
          progressPct: pct,
        })),
      },
    ],
  },
  trilha("gestao", "gestao-estrategica", "Gestão Estratégica", "da Clínica", "gestao-estrategica", ["Diagnóstico da clínica", "Indicadores que importam", "Planejamento anual"]),
  trilha("captacao", "captacao-e-conversao", "Captação e Conversão", "de Pacientes", "captacao-conversao", ["Funil de captação", "Atendimento que converte"]),
  trilha("produtividade", "produtividade-e-operacao", "Produtividade e Operação", "de Alta Performance", "produtividade-operacao", ["Agenda produtiva", "Processos da recepção"]),
  trilha("expansao", "expansao-e-multiunidades", "Expansão e Multiunidades", "com Estrutura", "expansao-multiunidades", ["Quando abrir a segunda unidade", "Padronização"]),
  trilha("lideranca", "lideranca-e-cultura", "Liderança e Cultura", "de Excelência", "lideranca-cultura", ["O líder como exemplo", "Cultura de alta performance"]),
];

function nextWeekday(weekday: number, hour: number) {
  const d = new Date();
  d.setUTCHours(hour + 3, 0, 0, 0); // hora de Brasília
  const diff = (weekday - d.getUTCDay() + 7) % 7 || 7;
  d.setUTCDate(d.getUTCDate() + diff);
  return d.toISOString();
}

export const demoEvents: EventItem[] = [
  { id: "e1", title: "Encontro ao vivo · Mentoria em grupo", description: "Encontro semanal da comunidade no Teams.", startsAt: nextWeekday(1, 20), durationMinutes: 90, meetingUrl: "https://teams.microsoft.com/", recordingLessonId: null },
  { id: "e2", title: "Hot seat · Gestão financeira", description: "Análise ao vivo de casos dos mentorados.", startsAt: nextWeekday(4, 20), durationMinutes: 60, meetingUrl: "https://teams.microsoft.com/", recordingLessonId: null },
];

export const demoAnnouncements: Announcement[] = [
  { id: "a1", title: "Bem-vindo à área de membros!", body: "Aqui ficam as aulas, as gravações dos encontros, os materiais e a agenda. Comece pelo Método Doutor Performance.", createdAt: "2026-12-12T12:00:00.000Z", authorName: "Doutor Performance" },
];

export const demoFolders: (MaterialFolder & { files: string[] })[] = [
  { id: "f1", title: "Contratos", description: "Modelos de contratos para a sua operação.", icon: "contract", fileCount: 4, files: ["Contrato de sociedade.docx", "Contrato de locação de sala.docx", "Termo de confidencialidade.docx", "Distrato.docx"] },
  { id: "f2", title: "Contratos – Recepção", description: "Modelos de contrato e função.", icon: "team", fileCount: 2, files: ["Contrato de recepcionista (CLT).docx", "Descrição de função – recepção.pdf"] },
  { id: "f3", title: "Contratos – Fisioterapeutas", description: "Modelos de contrato de prestação de serviço.", icon: "therapy", fileCount: 3, files: ["Contrato de prestação de serviço.docx", "Contrato de parceria (percentual).docx", "Aditivo contratual.docx"] },
  { id: "f4", title: "Contrato – Paciente", description: "Modelo de contrato de prestação de serviço (tratamento).", icon: "patient", fileCount: 2, files: ["Contrato de tratamento.docx", "Termo de consentimento.docx"] },
  { id: "f5", title: "Cartas e Boas-vindas", description: "Modelos de carta de boas-vindas (pacientes e equipe).", icon: "welcome", fileCount: 3, files: ["Boas-vindas paciente.docx", "Boas-vindas equipe.docx", "Mensagens para WhatsApp.pdf"] },
  { id: "f6", title: "Atestados e Declarações", description: "Modelos de atestados, atestado de comparecimento e declarações.", icon: "certificate", fileCount: 4, files: ["Atestado.docx", "Atestado de comparecimento.docx", "Declaração de tratamento.docx", "Declaração de horas.docx"] },
  { id: "f7", title: "Relatórios e Indicadores", description: "Modelos de relatórios de desempenho e gestão.", icon: "chart", fileCount: 3, files: ["Painel de indicadores.xlsx", "Relatório mensal.pptx", "Metas da equipe.xlsx"] },
  { id: "f8", title: "Tabela Financeira", description: "Referências de valores – Pessoa Física e Pessoa Jurídica.", icon: "money", fileCount: 2, files: ["Tabela PF.pdf", "Tabela PJ.pdf"] },
];
