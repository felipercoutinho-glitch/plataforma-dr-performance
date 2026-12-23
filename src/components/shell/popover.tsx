"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

/** Menu suspenso que fecha ao tocar fora, apertar Esc ou trocar de página. */
export function Popover({ label, icon, children }: { label: string; icon: React.ReactNode; children: React.ReactNode }) {
  const ref = useRef<HTMLDetailsElement>(null);
  const path = usePathname();
  useEffect(() => {
    if (ref.current) ref.current.open = false;
  }, [path]);
  useEffect(() => {
    const close = (e: Event) => {
      const el = ref.current;
      if (!el?.open) return;
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !el.contains(e.target as Node)) el.open = false;
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", close);
    };
  }, []);
  return (
    <details ref={ref} className="relative">
      <summary className="icon-btn list-none [&::-webkit-details-marker]:hidden" aria-label={label}>
        {icon}
      </summary>
      <div className="fade-in absolute right-0 z-40 mt-3 w-64 rounded-2xl border border-white/12 bg-[#101012] p-2 shadow-[0_24px_60px_rgba(0,0,0,0.8)]">{children}</div>
    </details>
  );
}
