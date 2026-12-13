"use client";

import { Menu, X } from "lucide-react";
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
            className={`flex items-center gap-4 rounded-xl px-5 py-3 text-[17px] transition ${
              on ? "bg-gradient-to-r from-gold/45 via-gold/25 to-gold/10 text-gold-light border border-gold/50" : "text-foreground/90 hover:bg-white/5"
            }`}
          >
            <Icon className={`h-6 w-6 ${on ? "text-gold-light" : ""}`} strokeWidth={1.5} />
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
          <Link key={href} href={href} className={`flex w-[92px] flex-col items-center gap-1.5 rounded-xl py-3 text-sm ${on ? "border border-gold/70 bg-gold/10 text-gold-light" : "text-foreground/90 hover:text-foreground"}`}>
            <Icon className={`h-8 w-8 ${on ? "text-gold" : ""}`} strokeWidth={1.4} />
            {label}
          </Link>
        );
      })}
      <MoreButton className="flex w-[92px] flex-col items-center gap-1.5 py-3 text-sm text-foreground/90" onMore={onMore} />
    </nav>
  );
}

/** Barra inferior (celular, página inicial). */
export function BottomBar() {
  const path = usePathname();
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-6 rounded-t-2xl border-t border-white/10 bg-[#0d0c0b]/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden">
      {railNav.map(({ href, label, icon: Icon }) => {
        const on = isActive(path, href);
        return (
          <Link key={href} href={href} className={`flex flex-col items-center gap-1 py-2.5 text-[11px] ${on ? "text-gold font-semibold" : "text-foreground/85"}`}>
            <Icon className="h-6 w-6" strokeWidth={on ? 2 : 1.5} fill={on && href === "/app" ? "currentColor" : "none"} />
            {label}
          </Link>
        );
      })}
      <MoreButton className="flex flex-col items-center gap-1 py-2.5 text-[11px] text-foreground/85" />
    </nav>
  );
}

/** Abas superiores das páginas internas (computador e celular). */
export function TopTabs({ compact = false }: { compact?: boolean }) {
  const path = usePathname();
  return (
    <nav className={`flex ${compact ? "justify-between px-2" : "justify-center gap-6 lg:gap-12"}`}>
      {topNav.map(({ href, label, icon: Icon }) => {
        const on = isActive(path, href);
        return (
          <Link key={href} href={href} className={`relative flex flex-col items-center gap-1 px-2 pb-2.5 pt-1 ${compact ? "text-[13px]" : "text-[17px]"} ${on ? "text-gold-light font-semibold" : "text-foreground/90 hover:text-foreground"}`}>
            <Icon className={compact ? "h-6 w-6" : "h-7 w-7"} strokeWidth={1.4} />
            {label}
            {on && <span className="absolute -bottom-px left-0 right-0 h-[3px] rounded-full bg-gold shadow-[0_0_14px_rgba(217,167,74,0.9)]" />}
          </Link>
        );
      })}
    </nav>
  );
}

function MoreButton({ className, onMore }: { className: string; onMore?: () => void }) {
  return (
    <button type="button" onClick={onMore ?? (() => window.dispatchEvent(new Event("dp:menu")))} className={className}>
      <Menu className="h-7 w-7" strokeWidth={1.4} />
      Mais
    </button>
  );
}

export function HamburgerButton() {
  return (
    <button type="button" onClick={() => window.dispatchEvent(new Event("dp:menu"))} aria-label="Abrir menu" className="p-1 text-foreground">
      <Menu className="h-7 w-7" strokeWidth={1.5} />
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
  // Fecha a gaveta ao trocar de página.
  const [lastPath, setLastPath] = useState(path);
  if (lastPath !== path) {
    setLastPath(path);
    setOpen(false);
  }
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50">
      <button className="absolute inset-0 bg-black/70" aria-label="Fechar menu" onClick={() => setOpen(false)} />
      <aside className="absolute left-0 top-0 flex h-full w-[300px] max-w-[85vw] flex-col border-r border-gold/30 bg-[#0b0a09] p-5">
        <div className="mb-6 flex justify-end">
          <button onClick={() => setOpen(false)} aria-label="Fechar" className="text-foreground/80"><X className="h-7 w-7" /></button>
        </div>
        <SidebarLinks />
        <div className="mt-auto space-y-2 border-t border-white/10 pt-4 text-[15px]">
          <Link href="/app/conta" className="block px-5 py-2 text-foreground/90">Minha conta</Link>
          {isAdmin && <Link href="/admin" className="block px-5 py-2 text-gold">Painel do administrador</Link>}
          {footer}
        </div>
      </aside>
    </div>
  );
}

