import { ChevronRight } from "lucide-react";
import Link from "next/link";

export function SectionTitle({ title, href, linkLabel }: { title: string; href?: string; linkLabel?: string }) {
  return (
    <div className="mb-4 flex items-center justify-between gap-4">
      <h2 className="font-display text-[19px] font-semibold sm:text-2xl">{title}</h2>
      {href && (
        <Link href={href} className="flex min-h-11 shrink-0 items-center gap-1 text-[14px] text-gold-light transition hover:text-gold sm:text-[15px]">
          <span className="sm:hidden">Ver tudo</span>
          <span className="hidden sm:inline">{linkLabel ?? "Ver todas"}</span> <ChevronRight className="h-4 w-4" />
        </Link>
      )}
    </div>
  );
}
