import { ChevronRight, FileText, Search } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { FolderIcon } from "@/components/folder-icon";
import { PageHeading } from "@/components/page-heading";
import { listMaterialFolders } from "@/lib/data";

export const metadata: Metadata = { title: "Materiais" };

const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export default async function MaterialsPage({ searchParams }: PageProps<"/app/materiais">) {
  const [{ q }, folders] = await Promise.all([searchParams, listMaterialFolders()]);
  const query = typeof q === "string" ? q.trim() : "";
  const list = query ? folders.filter((f) => norm(`${f.title} ${f.description ?? ""}`).includes(norm(query))) : folders;

  return (
    <div>
      <PageHeading title="Materiais" subtitle="Modelos, contratos, relatórios e ferramentas para estruturação e gestão do seu negócio.">
        <form action="/app/materiais" className="flex h-12 w-full items-center gap-3 rounded-full border border-white/12 bg-white/5 px-5 transition focus-within:border-gold md:w-[300px]">
          <Search className="h-5 w-5 text-gold" strokeWidth={1.6} />
          <label className="sr-only" htmlFor="q">Buscar material</label>
          <input id="q" name="q" defaultValue={query} placeholder="Buscar material..." className="w-full bg-transparent text-base outline-none placeholder:text-foreground/50" />
        </form>
      </PageHeading>
      {list.length === 0 && <p className="text-muted">Nenhum material encontrado.</p>}
      <div className="grid gap-3 md:grid-cols-2 md:gap-4">
        {list.map((f) => (
          <Link key={f.id} href={`/app/materiais/${f.id}`} className="card-dark lift flex items-center gap-4 px-4 py-4 sm:gap-5 sm:px-5">
            <FolderIcon name={f.icon} className="h-[52px] w-[72px] shrink-0 sm:h-[68px] sm:w-[92px]" />
            <div className="min-w-0 flex-1">
              <h2 className="font-display text-[17px] font-semibold leading-tight sm:text-xl">{f.title}</h2>
              {f.description && <p className="mt-1 text-[14px] leading-snug text-foreground/65">{f.description}</p>}
              {f.fileCount > 0 && (
                <p className="mt-1.5 flex items-center gap-1.5 text-[13px] text-gold-light">
                  <FileText className="h-4 w-4" strokeWidth={1.5} /> {f.fileCount} {f.fileCount === 1 ? "arquivo" : "arquivos"}
                </p>
              )}
            </div>
            <ChevronRight className="h-6 w-6 shrink-0 text-gold" />
          </Link>
        ))}
      </div>
    </div>
  );
}
