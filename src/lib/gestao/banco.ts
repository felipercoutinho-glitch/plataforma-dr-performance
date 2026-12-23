import "server-only";
import { withDb } from "@/lib/setup/db";
import { createClient } from "@/lib/supabase/server";
import { MIGRACAO_GESTAO } from "./migracao-sql";
import { ErroGestao, type Doc, type LinhaHistorico, type Loja } from "./tipos";

const BUCKET = "gestao";
const LOTE = 400;
const espera = (ms: number) => new Promise((r) => setTimeout(r, ms));

type Erro = { code?: string; message: string } | null;

function falhou(error: Erro) {
  if (!error) return;
  if (error.message.includes("so_o_responsavel")) throw new ErroGestao("so_o_responsavel", "Somente o responsável pelo painel pode fazer isso.", 403);
  if (error.message.includes("sem_permissao") || error.code === "42501") throw new ErroGestao("sem_permissao", "Seu login não tem permissão para isso.", 403);
  if (error.code === "22023" || error.code === "23514") throw new ErroGestao("dados_invalidos", "Os dados enviados não são válidos.");
  throw new ErroGestao("banco", "O banco de dados não respondeu. Tente de novo em instantes.", 502);
}

const tabelaFaltando = (e: Erro) => Boolean(e && (e.code === "PGRST205" || e.code === "42P01"));

let pronto = false;

/** Na primeira vez que um administrador abre o painel, cria as tabelas de gestão (só acrescenta, nunca apaga). */
export async function garantirBanco() {
  if (pronto) return;
  const supabase = await createClient();
  const testar = async () => (await supabase.from("gestao_docs").select("path").limit(1)).error;
  let erro = await testar();
  if (tabelaFaltando(erro)) {
    try {
      await withDb((db) => db.query(MIGRACAO_GESTAO));
    } catch (e) {
      console.error("gestão: criação das tabelas falhou", e);
      throw new ErroGestao("banco", "Não foi possível preparar o banco de dados do painel.", 502);
    }
    // A API do Supabase leva um instante para enxergar as tabelas novas.
    for (let i = 0; i < 12 && tabelaFaltando((erro = await testar())); i++) await espera(500);
  }
  falhou(erro);
  pronto = true;
}

const HIST = "id, em, autor, sigla, acao, path, resumo, temAntes:tem_antes";

export async function lojaSupabase(): Promise<Loja> {
  await garantirBanco();
  const supabase = await createClient();
  const arquivos = supabase.storage.from(BUCKET);

  return {
    async equipe() {
      const [{ data: dono, error }, { data: admins, error: e2 }] = await Promise.all([
        supabase.rpc("gestao_dono"),
        supabase.from("profiles").select("id, full_name, email").eq("role", "admin").order("created_at"),
      ]);
      falhou(error);
      falhou(e2);
      const socios = await Promise.all(
        (admins ?? []).map(async (a) => {
          const { data: sigla } = await supabase.rpc("gestao_sigla", { p_id: a.id });
          return { id: a.id as string, nome: (a.full_name ?? a.email ?? "Administrador") as string, sigla: String(sigla ?? "") };
        }),
      );
      return { dono: (dono as string | null) ?? null, socios };
    },

    async sincronizar(desde, histDesde) {
      const docs = supabase
        .from("gestao_docs")
        .select("path, data, excluido, seq")
        .gt("seq", desde)
        .in("colecao", ["pessoas", "agenda", "registros", "fin", "plano", "contratos"])
        .order("seq")
        .limit(LOTE);
      const hist = supabase.from("gestao_historico").select(HIST).gt("id", histDesde).order("em", { ascending: false }).limit(300);
      const [d, h] = await Promise.all([docs, hist]);
      falhou(d.error);
      falhou(h.error);
      const linhas = (d.data ?? []) as Doc[];
      return {
        docs: linhas,
        historico: (h.data ?? []) as unknown as LinhaHistorico[],
        seq: linhas.at(-1)?.seq ?? desde,
        hist: Math.max(histDesde, ...(h.data ?? []).map((x) => x.id as number)),
        mais: linhas.length === LOTE,
      };
    },

    async obter(path) {
      const { data, error } = await supabase.from("gestao_docs").select("data").eq("path", path).eq("excluido", false).maybeSingle();
      falhou(error);
      return (data?.data as Record<string, unknown>) ?? null;
    },

    async colecao(nome) {
      const { data, error } = await supabase.from("gestao_docs").select("path, data").eq("colecao", nome).eq("excluido", false).limit(1000);
      falhou(error);
      return Object.fromEntries((data ?? []).map((d) => [String(d.path).split("/")[1], d.data as Record<string, unknown>]));
    },

    async salvar(path, data, acao, resumo) {
      const r = await supabase.rpc("gestao_salvar", { p_path: path, p_data: data, p_acao: acao, p_resumo: resumo });
      falhou(r.error);
      return r.data as Record<string, unknown>;
    },

    async excluir(path, resumo) {
      const { error } = await supabase.rpc("gestao_excluir", { p_path: path, p_resumo: resumo });
      falhou(error);
    },

    async anotar(path, acao, resumo) {
      const { error } = await supabase.rpc("gestao_anotar", { p_path: path, p_acao: acao, p_resumo: resumo });
      falhou(error);
    },

    async versaoAnterior(id) {
      const { data, error } = await supabase.from("gestao_historico").select("antes").eq("id", id).maybeSingle();
      falhou(error);
      return (data?.antes as Record<string, unknown>) ?? null;
    },

    async importar(p) {
      const { data, error } = await supabase.rpc("gestao_importar", { p_docs: p.docs ?? [], p_historico: p.historico ?? [] });
      falhou(error);
      return data as { docs: number; historico: number };
    },

    async prepararEnvio(caminho) {
      const { data, error } = await arquivos.createSignedUploadUrl(caminho);
      if (error || !data) {
        if (/exist/i.test(error?.message ?? "")) return { existe: true };
        console.error("gestão: envio", error);
        throw new ErroGestao("arquivo", "Não foi possível preparar o envio do arquivo.", 502);
      }
      return { url: data.signedUrl };
    },

    async guardar(caminho, conteudo, tipo) {
      const { error } = await arquivos.upload(caminho, conteudo, { contentType: tipo });
      if (error) throw new ErroGestao("arquivo", "Não foi possível guardar o arquivo.", 502);
    },

    async abrir(caminho, segundos, baixarComo) {
      const { data } = await arquivos.createSignedUrl(caminho, segundos, baixarComo ? { download: baixarComo } : undefined);
      return data?.signedUrl ?? null;
    },
  };
}
