"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/app", label: "Início" },
  { href: "/app/agenda", label: "Agenda" },
  { href: "/app/comunidade", label: "Comunidade" },
];

export function NavLinks({ variant }: { variant: "top" | "bottom" }) {
  const path = usePathname();
  const isActive = (href: string) => (href === "/app" ? path === "/app" || path.startsWith("/app/cursos") || path.startsWith("/app/aulas") : path.startsWith(href));

  if (variant === "bottom") {
    return (
      <nav className="sm:hidden fixed bottom-0 inset-x-0 z-20 bg-surface border-t border-border grid grid-cols-3 pb-[env(safe-area-inset-bottom)]">
        {links.map((l) => (
          <Link key={l.href} href={l.href} className={`py-3 text-center text-sm font-medium ${isActive(l.href) ? "text-brand" : "text-muted"}`}>
            {l.label}
          </Link>
        ))}
      </nav>
    );
  }
  return (
    <nav className="hidden sm:flex gap-1">
      {links.map((l) => (
        <Link key={l.href} href={l.href} className={`rounded-lg px-3 py-2 text-sm font-medium ${isActive(l.href) ? "bg-white/15 text-white" : "text-white/75 hover:text-white"}`}>
          {l.label}
        </Link>
      ))}
    </nav>
  );
}
