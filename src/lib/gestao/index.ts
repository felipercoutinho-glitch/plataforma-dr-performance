import "server-only";
import { connection } from "next/server";
import { requireAdmin } from "@/lib/admin-data";
import { getCurrentUser } from "@/lib/data";
import { isDemoMode } from "@/lib/supabase/config";
import { ErroGestao, type Loja } from "./tipos";

export async function abrirLoja(usuarioId: string): Promise<Loja> {
  if (isDemoMode) return (await import("./demo")).lojaDemo(usuarioId);
  return (await import("./banco")).lojaSupabase();
}

/** Para páginas: 404 se não for administrador. */
export async function lojaDaPagina() {
  const usuario = await requireAdmin();
  return { usuario, loja: await abrirLoja(usuario.id) };
}

export type Contexto = { usuario: { id: string; name: string }; loja: Loja; req: Request };

/**
 * Embrulha as rotas do painel: só administrador entra, e os erros voltam em português.
 * Gravações exigem o cabeçalho "x-gestao", que outro site não consegue enviar.
 */
export function rota<P = unknown>(fn: (c: Contexto, params: P) => Promise<Response>) {
  return async (req: Request, ctx: { params: Promise<P> }) => {
    // Sempre na hora do pedido: a resposta depende de quem está logado e nunca pode ser guardada no build.
    await connection();
    try {
      const usuario = await getCurrentUser();
      if (!usuario) throw new ErroGestao("login", "Sua sessão terminou. Entre de novo.", 401);
      if (usuario.role !== "admin") throw new ErroGestao("sem_permissao", "Área exclusiva dos administradores.", 403);
      if (req.method !== "GET" && !req.headers.get("x-gestao")) throw new ErroGestao("origem", "Pedido recusado.", 403);
      const r = await fn({ usuario, loja: await abrirLoja(usuario.id), req }, await ctx.params);
      if (!r.headers.has("cache-control")) r.headers.set("cache-control", "private, no-store");
      return r;
    } catch (e) {
      if (!(e instanceof ErroGestao)) console.error("gestão:", e);
      const g = e instanceof ErroGestao ? e : new ErroGestao("interno", "Algo deu errado. Tente de novo em instantes.", 500);
      return Response.json({ codigo: g.codigo, erro: g.message }, { status: g.status, headers: { "cache-control": "private, no-store" } });
    }
  };
}

const PATH = /^(pessoas|agenda|registros|fin|plano|contratos|transcricoes)\/[A-Za-z0-9_-]{1,128}(\/partes\/[0-9]{1,4})?$/;

export function validarPath(v: unknown): string {
  if (typeof v !== "string" || !PATH.test(v)) throw new ErroGestao("dados_invalidos", "Registro inválido.");
  return v;
}

export async function corpo<T extends object>(req: Request): Promise<Partial<T>> {
  try {
    const j = await req.json();
    if (j && typeof j === "object") return j as Partial<T>;
  } catch {
    // cai no erro abaixo
  }
  throw new ErroGestao("dados_invalidos", "Pedido inválido.");
}

/** Anexos ficam em "anexos/<id>"; imagens e PDFs fixos do painel em "painel/<pasta>/<nome>". */
export const caminhoAnexo = (id: string) => {
  if (!/^[A-Za-z0-9-]{8,64}$/.test(id)) throw new ErroGestao("arquivo", "Arquivo inválido.", 404);
  return `anexos/${id}`;
};
export const caminhoFixo = (nome: string) => {
  if (!/^(logo\.jpg|(m|a|f|c|doc)\/[A-Za-z0-9_][A-Za-z0-9_.-]{0,120})$/.test(nome) || nome.includes("..")) throw new ErroGestao("arquivo", "Arquivo não encontrado.", 404);
  return `painel/${nome}`;
};
