import { ChevronLeft, Download, FileText } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FolderIcon } from "@/components/folder-icon";
import { getMaterialFolder } from "@/lib/data";
import { formatBytes } from "@/lib/format";

export default async function FolderPage({ params }: PageProps<"/app/materiais/[id]">) {
  const { id } = await params;
  const folder = await getMaterialFolder(id);
  if (!folder) notFound();
  return (
    <div className="space-y-6">
      <Link href="/app/materiais" className="inline-flex items-center gap-1 text-gold"><ChevronLeft className="h-5 w-5" /> Materiais</Link>
      <div className="flex items-center gap-5">
        <FolderIcon name={folder.icon} className="h-[59px] w-[80px] sm:h-[74px] sm:w-[100px] shrink-0" />
        <div>
          <h1 className="font-display text-2xl font-semibold sm:text-4xl">{folder.title}</h1>
          {folder.description && <p className="mt-1 text-foreground/85">{folder.description}</p>}
        </div>
      </div>
      <ul className="space-y-3">
        {folder.files.length === 0 && <li className="text-muted">Nenhum arquivo nesta pasta ainda.</li>}
        {folder.files.map((f) => (
          <li key={f.id} className="card-dark flex items-center gap-4 px-4 py-4 sm:px-5">
            <FileText className="h-6 w-6 shrink-0 text-gold" strokeWidth={1.5} />
            <div className="min-w-0 flex-1">
              <p className="line-clamp-2 break-words font-medium">{f.name}</p>
              {f.sizeBytes ? <p className="text-sm text-muted">{formatBytes(f.sizeBytes)}</p> : null}
            </div>
            {f.href ? (
              <a href={f.href} target="_blank" rel="noreferrer" className="btn-gold flex h-11 shrink-0 items-center gap-2 px-4 text-sm">
                <Download className="h-4 w-4" /> Baixar
              </a>
            ) : (
              <span className="text-sm text-muted">Exemplo</span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
