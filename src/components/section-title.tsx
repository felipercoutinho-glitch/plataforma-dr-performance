import { ChevronRight } from "lucide-react";
import Link from "next/link";

export function SectionTitle({ title, href, linkLabel }: { title: string; href?: string; linkLabel?: string }) {
  return (
    <div className="mb-3 flex items-end justify-between gap-4">
      <h2 className="font-display text-lg font-semibold sm:text-[26px]">{title}</h2>
      {href && (
        <Link href={href} className="flex shrink-0 items-center gap-1 text-sm text-gold sm:text-lg">
          {linkLabel ?? "Ver todas"} <ChevronRight className="h-5 w-5" />
        </Link>
      )}
    </div>
  );
}
