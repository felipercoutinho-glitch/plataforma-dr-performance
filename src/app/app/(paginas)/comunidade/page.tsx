import { Megaphone } from "lucide-react";
import type { Metadata } from "next";
import { PageHeading } from "@/components/page-heading";
import { listAnnouncements } from "@/lib/data";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = { title: "Comunidade" };

export default async function CommunityPage() {
  const announcements = await listAnnouncements();
  return (
    <div>
      <PageHeading title="Comunidade" subtitle="Comunicados da mentoria. Dúvidas sobre cada aula ficam nos comentários da aula." />
      {announcements.length === 0 && <p className="text-muted">Nenhum comunicado ainda.</p>}
      <ul className="space-y-3">
        {announcements.map((a) => (
          <li key={a.id} className="card-dark flex gap-4 p-5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gold/12 text-gold-light"><Megaphone className="h-[22px] w-[22px]" strokeWidth={1.6} /></span>
            <div>
              <p className="text-sm text-muted">{formatDate(a.createdAt)}{a.authorName ? ` · ${a.authorName}` : ""}</p>
              <h2 className="mt-1 font-display text-xl font-semibold">{a.title}</h2>
              <p className="mt-2 whitespace-pre-line leading-relaxed text-foreground/75">{a.body}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
