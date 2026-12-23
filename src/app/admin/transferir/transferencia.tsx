"use client";

import Link from "next/link";
import { useState } from "react";
import { btnPrimary, fileCls } from "@/components/admin-ui";
import type { Envio, Pacote } from "@/lib/gestao/tipos";

type Arquivo = { caminho: string; tipo: string; base64: string };
type Copia = Pacote & { formato?: string; arquivos?: Arquivo[] };
type Estado = { etapa: "inicio" | "enviando" | "pronto" | "erro"; texto: string; pct: number };

async function pedir<T>(rota: string, corpo: unknown): Promise<T> {
  const r = await fetch(`/api/gestao/${rota}`, { method: "POST", headers: { "content-type": "application/json", "x-gestao": "1" }, body: JSON.stringify(corpo) });
  const j = await r.json().catch(() => null);
  if (!r.ok) throw new Error(j?.erro ?? "A plataforma não respondeu. Tente de novo.");
  return j as T;
}

async function enviarArquivo(a: Arquivo) {
  const blob = await (await fetch(`data:${a.tipo};base64,${a.base64}`)).blob();
  const alvo = a.caminho.startsWith("painel/") ? { fixo: a.caminho.slice(7) } : { id: a.caminho.replace(/^anexos\//, "") };
  const p = await pedir<Envio>("arquivo", { tamanho: blob.size, ...alvo });
  if ("existe" in p) return;
  const f = new FormData();
  f.append("cacheControl", "3600");
  f.append("", blob);
  const r = await fetch(p.url, { method: "PUT", body: f });
  if (!r.ok) throw new Error(`Um arquivo não foi enviado (${a.caminho.split("/").pop()}). Toque em transferir de novo: ele continua de onde parou.`);
}

/** Pode ser repetida sem medo: o que já foi transferido, ou editado aqui, não é alterado. */
export function Transferencia() {
  const [arquivo, setArquivo] = useState<File | null>(null);
  const [e, setE] = useState<Estado>({ etapa: "inicio", texto: "", pct: 0 });

  async function transferir() {
    if (!arquivo) return;
    try {
      setE({ etapa: "enviando", texto: "Lendo o arquivo...", pct: 2 });
      let copia: Copia;
      try {
        copia = JSON.parse(await arquivo.text());
      } catch {
        throw new Error("Este não é o arquivo da transferência.");
      }
      if (copia.formato !== "dp-gestao-1") throw new Error("Este não é o arquivo da transferência.");
      const arquivos = copia.arquivos ?? [];
      for (const [i, a] of arquivos.entries()) {
        setE({ etapa: "enviando", texto: `Enviando imagens e documentos: ${i + 1} de ${arquivos.length}`, pct: 5 + Math.round((i / arquivos.length) * 80) });
        await enviarArquivo(a);
      }
      // Lotes pequenos, para caber no limite de cada envio.
      const docs = copia.docs ?? [];
      let novos = 0;
      for (let i = 0; i < docs.length; i += 15) {
        setE({ etapa: "enviando", texto: "Gravando as fichas, a agenda e o financeiro...", pct: 86 + Math.round((i / docs.length) * 10) });
        novos += (await pedir<{ docs: number }>("importar", { docs: docs.slice(i, i + 15) })).docs;
      }
      await pedir("importar", { historico: copia.historico ?? [] });
      setE({ etapa: "pronto", texto: novos ? `Transferência concluída: ${novos} registros e ${arquivos.length} arquivos.` : "Tudo já estava transferido. Nada foi alterado.", pct: 100 });
    } catch (x) {
      setE({ etapa: "erro", texto: x instanceof Error ? x.message : "Algo deu errado. Tente de novo.", pct: 0 });
    }
  }

  return (
    <div className="space-y-5">
      <p className="max-w-2xl text-[15px] leading-relaxed text-foreground/75">
        Escolha o arquivo de transferência que o Claude enviou no projeto. Se precisar repetir, não há problema: o que já está na plataforma não é alterado.
      </p>
      <input type="file" accept=".json,application/json" aria-label="Arquivo da transferência" onChange={(x) => setArquivo(x.target.files?.[0] ?? null)} disabled={e.etapa === "enviando"} className={fileCls} />
      <button type="button" onClick={transferir} disabled={!arquivo || e.etapa === "enviando"} className={`${btnPrimary} disabled:opacity-45`}>
        {e.etapa === "enviando" ? "Transferindo..." : "Transferir"}
      </button>
      <div aria-live="polite" className="space-y-3">
        {e.etapa === "enviando" && (
          <div className="h-2 overflow-hidden rounded-full bg-white/10">
            <div className="bg-gold-gradient h-full rounded-full transition-[width] duration-500" style={{ width: `${e.pct}%` }} />
          </div>
        )}
        {e.texto && <p className={`text-[15px] ${e.etapa === "erro" ? "text-red-300" : e.etapa === "pronto" ? "text-emerald-300" : "text-foreground/75"}`}>{e.texto}</p>}
        {e.etapa === "enviando" && <p className="text-[14px] text-muted">Deixe esta página aberta até terminar.</p>}
        {e.etapa === "pronto" && <Link href="/admin/gestao/painel" className="inline-flex min-h-11 items-center text-[15px] font-medium text-gold-light underline underline-offset-4">Abrir o painel da mentoria</Link>}
      </div>
    </div>
  );
}
