import type { Metadata } from "next";
import { AdminTitle, btnDanger, btnPrimary, Card, Field, inputCls, Notice } from "@/components/admin-ui";
import { listAdminAnnouncements } from "@/lib/admin-data";
import { formatDate } from "@/lib/format";
import { createAnnouncement, deleteAnnouncement } from "../actions";

export const metadata: Metadata = { title: "Avisos" };

export default async function AdminAnnouncements({ searchParams }: PageProps<"/admin/avisos">) {
  const items = await listAdminAnnouncements();
  return (
    <div className="space-y-6">
      <AdminTitle title="Avisos" subtitle="Comunicados que aparecem no sino e na Comunidade." />
      <Notice searchParams={searchParams} />
      <Card title="Novo aviso">
        <form action={createAnnouncement} className="space-y-4">
          <Field label="Título">
            <input name="title" required className={inputCls} />
          </Field>
          <Field label="Texto">
            <textarea name="body" required rows={4} className={inputCls} />
          </Field>
          <button className={btnPrimary}>Publicar aviso</button>
        </form>
      </Card>
      <Card title="Publicados">
        {items.length === 0 && <p className="text-sm text-muted">Nenhum aviso.</p>}
        <ul className="divide-y divide-white/8 -my-3">
          {items.map((a) => (
            <li key={a.id} className="py-4 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs text-muted">{formatDate(a.createdAt)}</p>
                <p className="font-medium">{a.title}</p>
                <p className="text-sm text-muted mt-1 whitespace-pre-line">{a.body}</p>
              </div>
              <form action={deleteAnnouncement.bind(null, a.id)}>
                <button className={btnDanger}>Excluir</button>
              </form>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
