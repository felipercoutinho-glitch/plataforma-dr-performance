"use client";

import { BookOpen, CalendarDays, Download, LayoutDashboard, Megaphone, Users } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/admin", label: "Visão geral", short: "Geral", icon: LayoutDashboard },
  { href: "/admin/mentorandos", label: "Mentorandos", short: "Mentorandos", icon: Users },
  { href: "/admin/cursos", label: "Cursos e aulas", short: "Cursos", icon: BookOpen },
  { href: "/admin/materiais", label: "Materiais", short: "Materiais", icon: Download },
  { href: "/admin/agenda", label: "Agenda", short: "Agenda", icon: CalendarDays },
  { href: "/admin/avisos", label: "Avisos", short: "Avisos", icon: Megaphone },
];

function useActive() {
  const path = usePathname();
  return (href: string) =>
    href === "/admin" ? path === "/admin" : path.startsWith(href) || (href === "/admin/cursos" && path.startsWith("/admin/aulas"));
}

/** Menu lateral do painel (tablet: só ícones com nome curto; computador: completo). */
export function AdminNav() {
  const active = useActive();
  return (
    <nav aria-label="Painel" className="flex flex-col gap-1.5">
      {links.map(({ href, label, short, icon: Icon }) => {
        const on = active(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={on ? "page" : undefined}
            className={`flex flex-col items-center gap-1.5 rounded-xl border px-1 py-3 text-[12px] transition lg:flex-row lg:gap-3.5 lg:px-4 lg:py-2.5 lg:text-[15px] ${
              on ? "border-gold/30 bg-gradient-to-r from-gold/22 to-gold/4 text-gold-light lg:shadow-[inset_3px_0_0_var(--gold)]" : "border-transparent text-foreground/75 hover:bg-white/5 hover:text-foreground"
            }`}
          >
            <Icon className="h-[22px] w-[22px]" strokeWidth={1.6} />
            <span className="lg:hidden">{short}</span>
            <span className="hidden lg:inline">{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

/** Barra inferior do painel no celular. */
export function AdminDock() {
  const active = useActive();
  return (
    <nav aria-label="Painel" className="glass fixed inset-x-3 bottom-[max(12px,calc(var(--safe-bottom)-8px))] z-30 grid grid-cols-6 rounded-[26px] border border-white/12 px-1 py-1.5 shadow-[0_18px_44px_rgba(0,0,0,0.75)] md:hidden">
      {links.map(({ href, short, icon: Icon }) => {
        const on = active(href);
        return (
          <Link key={href} href={href} aria-current={on ? "page" : undefined} className={`flex min-h-[52px] flex-col items-center justify-center gap-1 text-[9.5px] transition active:scale-95 ${on ? "font-semibold text-gold-light" : "text-foreground/70"}`}>
            <span className={`flex h-7 w-11 items-center justify-center rounded-full transition ${on ? "bg-gold/20 shadow-[0_0_18px_rgba(217,167,74,0.35)]" : ""}`}>
              <Icon className="h-[20px] w-[20px]" strokeWidth={on ? 2 : 1.6} />
            </span>
            {short}
          </Link>
        );
      })}
    </nav>
  );
}
