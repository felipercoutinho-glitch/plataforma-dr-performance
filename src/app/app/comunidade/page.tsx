import type { Metadata } from "next";
import { listAnnouncements } from "@/lib/data";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = { title: "Comunidade" };

export default async function CommunityPage() {
  const announcements = await listAnnouncements();
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Comunidade</h1>
        <p className="text-muted mt-1">Avisos da mentoria. As dúvidas sobre cada aula ficam nos comentários da própria aula.</p>
      </div>
      {announcements.length === 0 && <p className="text-muted">Nenhum aviso ainda.</p>}
      <ul className="space-y-4">
        {announcements.map((a) => (
          <li key={a.id} className="rounded-xl bg-surface border border-border p-5">
            <p className="text-xs text-muted">{formatDate(a.createdAt)}{a.authorName ? ` · ${a.authorName}` : ""}</p>
            <h2 className="font-semibold mt-1">{a.title}</h2>
            <p className="mt-2 whitespace-pre-line">{a.body}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
