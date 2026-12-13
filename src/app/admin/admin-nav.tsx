"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/admin", label: "Cursos e aulas" },
  { href: "/admin/mentorandos", label: "Mentorandos" },
  { href: "/admin/materiais", label: "Materiais" },
  { href: "/admin/agenda", label: "Agenda" },
  { href: "/admin/avisos", label: "Avisos" },
];

export function AdminNav() {
  const path = usePathname();
  const active = (href: string) =>
    href === "/admin" ? path === "/admin" || path.startsWith("/admin/cursos") || path.startsWith("/admin/aulas") : path.startsWith(href);
  return (
    <nav className="flex sm:flex-col gap-1 overflow-x-auto">
      {links.map((l) => (
        <Link
          key={l.href}
          href={l.href}
          className={`whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium ${active(l.href) ? "bg-brand text-white" : "text-foreground hover:bg-border/60"}`}
        >
          {l.label}
        </Link>
      ))}
    </nav>
  );
}
