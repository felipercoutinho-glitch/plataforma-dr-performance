import type { Metadata } from "next";
import { AdminTitle, btnDanger, btnPrimary, btnSecondary, Card, Field, fileCls, inputCls, Notice } from "@/components/admin-ui";
import { folderIcons } from "@/components/folder-icon";
import { listAdminFolders } from "@/lib/admin-data";
import { formatBytes } from "@/lib/format";
import { addMaterialFile, createFolder, deleteFolder, deleteMaterialFile, updateFolder } from "../actions";

export const metadata: Metadata = { title: "Materiais" };

function IconSelect({ value }: { value?: string }) {
  return (
    <select name="icon" defaultValue={value ?? "file"} className={inputCls}>
      {Object.entries(folderIcons).map(([k, v]) => (
        <option key={k} value={k}>{v.label}</option>
      ))}
    </select>
  );
}

export default async function AdminMaterials({ searchParams }: PageProps<"/admin/materiais">) {
  const folders = await listAdminFolders();
  return (
    <div className="space-y-6">
      <AdminTitle title="Materiais" subtitle="Pastas e arquivos que os mentorandos podem baixar." />
      <Notice searchParams={searchParams} />
      <Card title="Nova pasta">
        <form action={createFolder} className="grid gap-4 sm:grid-cols-2 xl:grid-cols-[1fr_1fr_180px_auto] xl:items-end">
          <Field label="Nome"><input name="title" required className={inputCls} /></Field>
          <Field label="Descrição"><input name="description" className={inputCls} /></Field>
          <Field label="Ícone"><IconSelect /></Field>
          <button className={btnPrimary}>Criar pasta</button>
        </form>
      </Card>
      {folders.map((f) => (
        <Card key={f.id} title={`${f.title} (${f.files.length})`}>
          <ul className="divide-y divide-white/8 rounded-xl border border-white/9 mb-4">
            {f.files.length === 0 && <li className="px-3 py-2.5 text-sm text-muted">Nenhum arquivo.</li>}
            {f.files.map((x) => (
              <li key={x.id} className="flex items-center gap-3 px-3 py-2.5 text-sm">
                <span className="min-w-0 flex-1 break-words">{x.name}</span>
                <span className="text-muted">{x.isLink ? "link" : formatBytes(x.sizeBytes)}</span>
                <form action={deleteMaterialFile.bind(null, x.id)}><button className={btnDanger}>Excluir</button></form>
              </li>
            ))}
          </ul>
          <form action={addMaterialFile.bind(null, f.id)} className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[1fr_1fr_1fr_auto] xl:items-end">
            <Field label="Arquivo (até 4 MB)"><input name="file" type="file" className={fileCls} /></Field>
            <Field label="ou link (Google Drive etc.)"><input name="external_url" type="url" placeholder="https://..." className={inputCls} /></Field>
            <Field label="Nome que aparece (opcional)"><input name="name" className={inputCls} /></Field>
            <button className={btnPrimary}>Adicionar</button>
          </form>
          <details className="mt-4 text-sm">
            <summary className="flex min-h-11 cursor-pointer items-center text-muted hover:text-foreground">Editar ou excluir pasta</summary>
            <form action={updateFolder.bind(null, f.id)} className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-[1fr_1fr_180px_auto] xl:items-end">
              <Field label="Nome"><input name="title" required defaultValue={f.title} className={inputCls} /></Field>
              <Field label="Descrição"><input name="description" defaultValue={f.description ?? ""} className={inputCls} /></Field>
              <Field label="Ícone"><IconSelect value={f.icon} /></Field>
              <button className={btnSecondary}>Salvar</button>
            </form>
            <form action={deleteFolder.bind(null, f.id)} className="mt-3">
              <button className={btnDanger}>Excluir pasta e arquivos</button>
            </form>
          </details>
        </Card>
      ))}
    </div>
  );
}
