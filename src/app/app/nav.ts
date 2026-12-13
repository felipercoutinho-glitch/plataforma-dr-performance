import { BookOpen, CalendarDays, Download, Home, Layers, PlayCircle, Users, Wrench, type LucideIcon } from "lucide-react";

export type NavItem = { href: string; label: string; icon: LucideIcon };

// Menu lateral completo (computador)
export const sidebarNav: NavItem[] = [
  { href: "/app", label: "Início", icon: Home },
  { href: "/app/conteudos", label: "Conteúdos", icon: PlayCircle },
  { href: "/app/aulas", label: "Aulas", icon: Layers },
  { href: "/app/cursos", label: "Cursos", icon: BookOpen },
  { href: "/app/comunidade", label: "Comunidade", icon: Users },
  { href: "/app/agenda", label: "Agenda", icon: CalendarDays },
  { href: "/app/materiais", label: "Materiais", icon: Download },
  { href: "/app/ferramentas", label: "Ferramentas", icon: Wrench },
];

// Barra de ícones (tablet) e barra inferior (celular) da página inicial
export const railNav: NavItem[] = [
  { href: "/app", label: "Início", icon: Home },
  { href: "/app/conteudos", label: "Conteúdos", icon: PlayCircle },
  { href: "/app/aulas", label: "Aulas", icon: Layers },
  { href: "/app/comunidade", label: "Comunidade", icon: Users },
  { href: "/app/agenda", label: "Agenda", icon: CalendarDays },
];

// Menu superior das páginas internas
export const topNav: NavItem[] = [
  { href: "/app", label: "Início", icon: Home },
  { href: "/app/aulas", label: "Aulas", icon: PlayCircle },
  { href: "/app/comunidade", label: "Comunidade", icon: Users },
  { href: "/app/agenda", label: "Agenda", icon: CalendarDays },
  { href: "/app/materiais", label: "Materiais", icon: Layers },
];

export function isActive(path: string, href: string) {
  if (href === "/app") return path === "/app";
  if (href === "/app/aulas") return path.startsWith("/app/aulas");
  if (href === "/app/materiais") return path.startsWith("/app/materiais") || path.startsWith("/app/ferramentas");
  if (href === "/app/cursos") return path.startsWith("/app/cursos");
  return path.startsWith(href);
}
