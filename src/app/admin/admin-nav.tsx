"use client";

import {
  BookOpen, CalendarClock, CalendarDays, Download, FileSignature, Gauge, GraduationCap, History, Images, KeyRound, LayoutDashboard,
  Megaphone, MoreHorizontal, ScrollText, ShieldCheck, Sticker, Target, UserRoundSearch, Wallet, X, type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { EVENTO_ABA } from "./gestao/abas";

type Item = { href: string; label: string; short: string; icon: LucideIcon };

const grupos: { titulo: string; itens: Item[] }[] = [
  {
    titulo: "Gestão da mentoria",
    itens: [
      { href: "/admin/gestao/painel", label: "Painel", short: "Painel", icon: Gauge },
      { href: "/admin/gestao/agenda", label: "Agenda de reuniões", short: "Agenda", icon: CalendarClock },
      { href: "/admin/gestao/leads", label: "Leads", short: "Leads", icon: UserRoundSearch },
      { href: "/admin/gestao/mentorandos", label: "Mentorandos", short: "Fichas", icon: GraduationCap },
      { href: "/admin/gestao/financeiro", label: "Financeiro", short: "Financeiro", icon: Wallet },
      { href: "/admin/gestao/plano", label: "Planejamento e metas", short: "Metas", icon: Target },
      { href: "/admin/gestao/contratos", label: "Contratos", short: "Contratos", icon: FileSignature },
      { href: "/admin/gestao/metodologia", label: "Metodologia", short: "Método", icon: ScrollText },
      { href: "/admin/gestao/figurinhas", label: "Figurinhas", short: "Figurinhas", icon: Sticker },
      { href: "/admin/gestao/artes", label: "Logo e artes", short: "Artes", icon: Images },
      { href: "/admin/gestao/atividade", label: "Quem salvou o quê", short: "Atividade", icon: History },
    ],
  },
  {
    titulo: "Aplicativo do mentorando",
    itens: [
      { href: "/admin", label: "Visão geral", short: "Geral", icon: LayoutDashboard },
      { href: "/admin/mentorandos", label: "Logins e acessos", short: "Logins", icon: KeyRound },
      { href: "/admin/cursos", label: "Cursos e aulas", short: "Cursos", icon: BookOpen },
      { href: "/admin/materiais", label: "Materiais", short: "Materiais", icon: Download },
      { href: "/admin/agenda", label: "Encontros ao vivo", short: "Encontros", icon: CalendarDays },
      { href: "/admin/avisos", label: "Avisos", short: "Avisos", icon: Megaphone },
      { href: "/admin/equipe", label: "Administradores", short: "Equipe", icon: ShieldCheck },
    ],
  },
];

const todos = grupos.flatMap((g) => g.itens);
const noDock = ["/admin", "/admin/gestao/painel", "/admin/gestao/mentorandos", "/admin/gestao/financeiro"].map((h) => todos.find((i) => i.href === h)!);

function useActive() {
  const path = usePathname();
  return (href: string) =>
    href === "/admin" ? path === "/admin" : path === href || path.startsWith(`${href}/`) || (href === "/admin/cursos" && path.startsWith("/admin/aulas"));
}

/** Tocar na aba que já está aberta volta para o começo dela (ex.: sair de uma ficha). */
function avisarPainel(href: string) {
  const aba = href.match(/^\/admin\/gestao\/(\w+)$/)?.[1];
  if (aba) window.dispatchEvent(new CustomEvent(EVENTO_ABA, { detail: aba }));
}

/** Menu lateral do painel (tablet: só ícones com nome curto; computador: completo). */
export function AdminNav() {
  const active = useActive();
  return (
    <nav aria-label="Painel" className="mb-6 flex flex-col gap-6">
      {grupos.map((g) => (
        <div key={g.titulo} className="flex flex-col gap-1">
          <p className="mb-1.5 hidden px-4 text-[12px] font-medium text-muted lg:block">{g.titulo}</p>
          {g.itens.map(({ href, label, short, icon: Icon }) => {
            const on = active(href);
            return (
              <Link
                key={href}
                href={href}
                onClick={() => avisarPainel(href)}
                aria-current={on ? "page" : undefined}
                className={`flex flex-col items-center gap-1.5 rounded-xl border px-1 py-3 text-[12px] transition lg:flex-row lg:gap-3.5 lg:px-4 lg:py-2.5 lg:text-[15px] ${
                  on ? "border-gold/30 bg-gradient-to-r from-gold/22 to-gold/4 text-gold-light lg:shadow-[inset_3px_0_0_var(--gold)]" : "border-transparent text-foreground/75 hover:bg-white/5 hover:text-foreground"
                }`}
              >
                <Icon className="h-[22px] w-[22px] shrink-0" strokeWidth={1.6} />
                <span className="lg:hidden">{short}</span>
                <span className="hidden lg:inline">{label}</span>
              </Link>
            );
          })}
          <span className="mx-4 mt-4 h-px bg-white/8 last-of-type:block lg:hidden" />
        </div>
      ))}
    </nav>
  );
}

function DockIcon({ icon: Icon, on }: { icon: LucideIcon; on: boolean }) {
  return (
    <span className={`flex h-7 w-11 items-center justify-center rounded-full transition ${on ? "bg-gold/20 shadow-[0_0_18px_rgba(217,167,74,0.35)]" : ""}`}>
      <Icon className="h-[20px] w-[20px]" strokeWidth={on ? 2 : 1.6} />
    </span>
  );
}

const dockCls = (on: boolean) =>
  `flex min-h-[52px] flex-col items-center justify-center gap-1 text-[11px] transition active:scale-95 ${on ? "font-semibold text-gold-light" : "text-foreground/70"}`;

/** Barra inferior do painel no celular, com o menu completo no botão "Mais". */
export function AdminDock() {
  const active = useActive();
  const path = usePathname();
  const menu = useRef<HTMLDialogElement>(null);
  const outro = !noDock.some((i) => active(i.href));

  useEffect(() => menu.current?.close(), [path]);

  return (
    <>
      <nav aria-label="Painel" className="glass fixed inset-x-3 bottom-[max(12px,calc(var(--safe-bottom)-8px))] z-30 grid grid-cols-5 rounded-[26px] border border-white/12 px-1 py-1.5 shadow-[0_18px_44px_rgba(0,0,0,0.75)] md:hidden">
        {noDock.map(({ href, short, icon }) => {
          const on = active(href);
          return (
            <Link key={href} href={href} onClick={() => avisarPainel(href)} aria-current={on ? "page" : undefined} className={dockCls(on)}>
              <DockIcon icon={icon} on={on} />
              {short}
            </Link>
          );
        })}
        <button type="button" onClick={() => menu.current?.showModal()} aria-haspopup="dialog" className={dockCls(outro)}>
          <DockIcon icon={MoreHorizontal} on={outro} />
          Mais
        </button>
      </nav>

      <dialog
        ref={menu}
        aria-label="Menu do administrador"
        onClick={(e) => e.target === e.currentTarget && menu.current?.close()}
        className="m-0 mt-auto max-h-[86dvh] w-full max-w-none overflow-y-auto rounded-t-[28px] border border-b-0 border-white/12 bg-[#101012] p-5 pb-[calc(24px+var(--safe-bottom))] text-foreground backdrop:bg-black/70 md:hidden"
      >
        <div className="mb-3 flex items-center justify-between">
          <p className="font-display text-[18px] font-medium">Menu</p>
          <button type="button" onClick={() => menu.current?.close()} aria-label="Fechar o menu" className="flex h-11 w-11 items-center justify-center rounded-full bg-white/8">
            <X className="h-5 w-5" strokeWidth={1.8} />
          </button>
        </div>
        {grupos.map((g) => (
          <div key={g.titulo} className="mb-5 last:mb-0">
            <p className="mb-2 text-[13px] text-muted">{g.titulo}</p>
            <div className="grid grid-cols-3 gap-2">
              {g.itens.map(({ href, short, icon: Icon }) => {
                const on = active(href);
                return (
                  <Link
                    key={href}
                    href={href}
                    onClick={() => {
                      avisarPainel(href);
                      menu.current?.close();
                    }}
                    aria-current={on ? "page" : undefined}
                    className={`flex min-h-[78px] flex-col items-center justify-center gap-2 rounded-2xl border text-[13px] transition active:scale-95 ${on ? "border-gold/40 bg-gold/14 text-gold-light" : "border-white/8 bg-white/[0.04] text-foreground/85"}`}
                  >
                    <Icon className="h-[22px] w-[22px]" strokeWidth={1.6} />
                    {short}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </dialog>
    </>
  );
}
