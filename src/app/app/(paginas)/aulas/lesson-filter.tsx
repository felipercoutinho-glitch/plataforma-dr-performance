"use client";

import { ChevronDown, Filter } from "lucide-react";
import { useRouter } from "next/navigation";

export function LessonFilter({ value, options }: { value: string; options: { value: string; label: string }[] }) {
  const router = useRouter();
  return (
    <label className="relative flex items-center gap-3 self-end rounded-full border border-gold/80 px-5 py-2.5 text-foreground sm:self-auto">
      <Filter className="h-5 w-5 text-gold" strokeWidth={1.5} />
      <span className="sr-only">Filtrar aulas</span>
      <select
        value={value}
        onChange={(e) => router.push(e.target.value === "todas" ? "/app/aulas" : `/app/aulas?filtro=${e.target.value}`)}
        className="appearance-none bg-transparent pr-6 text-[15px] outline-none sm:text-lg [&>option]:bg-[#111]"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-4 h-5 w-5 text-gold" />
    </label>
  );
}
