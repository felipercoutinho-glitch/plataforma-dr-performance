"use client";

import { Menu, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { isActive, railNav, sidebarNav, topNav } from "@/app/app/nav";

/** Menu lateral completo (computador, página inicial). */
export function SidebarLinks() {
  const path = usePathname();
  return (
    <nav className="flex flex-col gap-1.5">
      {sidebarNav.map(({ href, label, icon: Icon }) => {
        const on = isActive(path, href);
        return (
          <Link
            key={href}
            href={href}
            className={`flex items-center gap-4 rounded-xl border px-4 py-2.5 text-[15px] transition ${
              on ? "border-gold/30 bg-gradient-to-r from-gold/22 to-gold/4 text-gold-light shadow-[inset_3px_0_0_var(--gold)]" : "border-transparent text-foreground/75 hover:bg-white/5 hover:text-foreground"
            }`}
          >
            <Icon className={`h-[21px] w-[21px] ${on ? "text-gold-light" : ""}`} strokeWidth={1.6} />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

/** Barra de ícones (tablet). */
export function RailLinks({ onMore }: { onMore?: () => void }) {
  const path = usePathname();
  return (
    <nav className="flex flex-col items-center gap-3">
      {railNav.map(({ href, label, icon: Icon }) => {
        const on = isActive(path, href);
        return (
          <Link key={href} href={href} className={`flex w-[84px] flex-col items-center gap-1.5 rounded-2xl border py-3 text-[13px] transition ${on ? "border-gold/35 bg-gold/12 text-gold-light" : "border-transparent text-foreground/75 hover:bg-white/5 hover:text-foreground"}`}>
            <Icon className="h-[26px] w-[26px]" strokeWidth={1.5} />
            {label}
          </Link>
        );
      })}
      <MoreButton className="flex w-[84px] flex-col items-center gap-1.5 rounded-2xl py-3 text-[13px] text-foreground/75 hover:bg-white/5 hover:text-foreground" onMore={onMore} />
    </nav>
  );
}

/** Barra inferior flutuante (celular, todas as páginas). */
export function BottomBar() {
  const path = usePathname();
  return (
    <nav aria-label="Menu principal" className="glass fixed inset-x-3 bottom-[max(12px,calc(var(--safe-bottom)-8px))] z-30 grid grid-cols-6 rounded-[26px] border border-white/12 px-1 py-1.5 shadow-[0_18px_44px_rgba(0,0,0,0.75)] md:hidden">
      {railNav.map(({ href, label, icon: Icon }) => {
        const on = isActive(path, href);
        return (
          <Link key={href} href={href} aria-current={on ? "page" : undefined} className={`flex min-h-[52px] flex-col items-center justify-center gap-1 text-[10px] transition active:scale-95 ${on ? "font-semibold text-gold-light" : "text-foreground/70"}`}>
            <span className={`flex h-7 w-11 items-center justify-center rounded-full transition ${on ? "bg-gold/20 shadow-[0_0_18px_rgba(217,167,74,0.35)]" : ""}`}>
              <Icon className="h-[21px] w-[21px]" strokeWidth={on ? 2 : 1.6} />
            </span>
            {label}
          </Link>
        );
      })}
      <MoreButton className="flex min-h-[52px] flex-col items-center justify-center gap-1 text-[10px] text-foreground/70 transition active:scale-95" compact />
    </nav>
  );
}

/** Menu superior das páginas internas (tablet e computador). */
export function TopTabs() {
  const path = usePathname();
  return (
    <nav aria-label="Menu principal" className="flex items-center gap-1 rounded-full border border-white/10 bg-white/4 p-1">
      {topNav.map(({ href, label, icon: Icon }) => {
        const on = isActive(path, href);
        return (
          <Link key={href} href={href} aria-current={on ? "page" : undefined} className={`flex h-11 items-center gap-2 rounded-full px-3.5 text-[14px] transition lg:px-5 lg:text-[15px] ${on ? "bg-gold/18 font-medium text-gold-light shadow-[inset_0_0_0_1px_rgba(217,167,74,0.4)]" : "text-foreground/75 hover:bg-white/5 hover:text-foreground"}`}>
            <Icon className="hidden h-[19px] w-[19px] lg:block" strokeWidth={1.6} />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

function MoreButton({ className, onMore, compact = false }: { className: string; onMore?: () => void; compact?: boolean }) {
  return (
    <button type="button" onClick={onMore ?? (() => window.dispatchEvent(new Event("dp:menu")))} className={className}>
      <span className={compact ? "flex h-7 w-11 items-center justify-center" : ""}>
        <Menu className={compact ? "h-[21px] w-[21px]" : "h-[26px] w-[26px]"} strokeWidth={1.6} />
      </span>
      Mais
    </button>
  );
}

/** Menu completo em gaveta, aberto pelo botão "Mais" ou pelo ícone de menu. */
export function MenuDrawer({ isAdmin, footer }: { isAdmin: boolean; footer: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  useEffect(() => {
    const onOpen = () => setOpen(true);
    window.addEventListener("dp:menu", onOpen);
    return () => window.removeEventListener("dp:menu", onOpen);
  }, []);
  // Com o menu aberto, a página de trás não rola e Esc fecha.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);
  // Fecha a gaveta ao trocar de página.
  const [lastPath, setLastPath] = useState(path);
  if (lastPath !== path) {
    setLastPath(path);
    setOpen(false);
  }
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Menu">
      <button className="fade-in absolute inset-0 bg-black/70 backdrop-blur-sm" aria-label="Fechar menu" onClick={() => setOpen(false)} />
      <aside className="drawer-in absolute left-0 top-0 flex h-full w-[300px] max-w-[85vw] flex-col overflow-y-auto border-r border-white/10 bg-[#0b0b0d] px-4 pb-[calc(16px+var(--safe-bottom))] pt-[calc(14px+var(--safe-top))]">
        <div className="mb-5 flex items-center justify-between pl-1">
          <Image src="/img/logo-dp.png" alt="DP" width={78} height={34} />
          <button onClick={() => setOpen(false)} aria-label="Fechar" className="icon-btn"><X className="h-5 w-5" /></button>
        </div>
        <SidebarLinks />
        <div className="mt-auto border-t border-white/10 pt-3 text-[15px]">
          <Link href="/app/conta" className="flex min-h-11 items-center px-4 text-foreground/85">Minha conta</Link>
          {isAdmin && <Link href="/admin" className="flex min-h-11 items-center px-4 text-gold-light">Painel do administrador</Link>}
          {footer}
        </div>
      </aside>
    </div>
  );
}
