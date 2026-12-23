import "server-only";
import { readFileSync } from "node:fs";
import { demoUser } from "@/lib/demo-data";
import { exemplo } from "./demo-exemplo";
import { ErroGestao, type Doc, type LinhaHistorico, type Loja, type Pacote } from "./tipos";

// Modo demonstração: tudo fica só na memória do servidor e some quando ele reinicia.
// GESTAO_DEMO_PACOTE=/caminho/arquivo.json abre uma cópia do painel para conferência local.

type Hist = Omit<LinhaHistorico, "temAntes"> & { origem?: string; antes: Record<string, unknown> | null };
type Arquivo = { conteudo: Uint8Array; tipo: string };
type Memoria = { docs: Map<string, Doc>; hist: Hist[]; arquivos: Map<string, Arquivo>; seq: number };

const SOCIOS = [
  { id: demoUser.id, nome: "Dr. Felipe Coutinho", sigla: "F" },
  { id: "demo-socio", nome: "Dr. Moisés Rodrigues", sigla: "M" },
];

const g = globalThis as { __gestaoDemo?: Memoria };

function memoria(): Memoria {
  if (g.__gestaoDemo) return g.__gestaoDemo;
  const m: Memoria = { docs: new Map(), hist: [], arquivos: new Map(), seq: 0 };
  g.__gestaoDemo = m;
  const arquivo = process.env.GESTAO_DEMO_PACOTE;
  if (arquivo) {
    const p = JSON.parse(readFileSync(arquivo, "utf8")) as Pacote & { arquivos?: { caminho: string; tipo: string; base64: string }[] };
    carregar(m, p);
    for (const a of p.arquivos ?? []) m.arquivos.set(a.caminho, { conteudo: Buffer.from(a.base64, "base64"), tipo: a.tipo });
  } else {
    carregar(m, exemplo());
  }
  return m;
}

function carregar(m: Memoria, p: Pacote) {
  let docs = 0;
  let historico = 0;
  for (const d of p.docs ?? []) {
    if (m.docs.has(d.path)) continue;
    m.docs.set(d.path, { path: d.path, data: d.data, excluido: false, seq: ++m.seq });
    docs++;
  }
  for (const h of (p.historico ?? []) as unknown as Hist[]) {
    if (h.origem && m.hist.some((x) => x.origem === h.origem)) continue;
    m.hist.push({ ...h, id: m.hist.length + 1, autor: demoUser.id });
    historico++;
  }
  return { docs, historico };
}

export function arquivoDemo(caminho: string) {
  return memoria().arquivos.get(caminho) ?? null;
}
export function guardarDemo(caminho: string, a: Arquivo) {
  memoria().arquivos.set(caminho, a);
}

export function lojaDemo(usuarioId: string): Loja {
  const m = memoria();
  const eu = SOCIOS.find((s) => s.id === usuarioId) ?? SOCIOS[0];
  const vivo = (path: string) => {
    const d = m.docs.get(path);
    return d && !d.excluido ? d : null;
  };
  const registrar = (acao: string, path: string, resumo: string, antes: Record<string, unknown> | null) =>
    m.hist.push({ id: m.hist.length + 1, em: new Date().toISOString(), autor: eu.id, sigla: eu.sigla, acao, path, resumo, antes });

  return {
    async equipe() {
      return { dono: SOCIOS[0].id, socios: SOCIOS };
    },
    async sincronizar(desde, histDesde) {
      const docs = [...m.docs.values()].filter((d) => d.seq > desde && !/^(conteudo|transcricoes)\//.test(d.path)).sort((a, b) => a.seq - b.seq);
      const historico = m.hist
        .filter((h) => h.id > histDesde)
        .map((h) => ({ id: h.id, em: h.em, autor: h.autor, sigla: h.sigla, acao: h.acao, path: h.path, resumo: h.resumo, temAntes: Boolean(h.antes) }));
      return { docs, historico, seq: docs.at(-1)?.seq ?? desde, hist: m.hist.length, mais: false };
    },
    async obter(path) {
      return vivo(path)?.data ?? null;
    },
    async colecao(nome) {
      return Object.fromEntries([...m.docs.values()].filter((d) => !d.excluido && d.path.startsWith(`${nome}/`)).map((d) => [d.path.split("/")[1], d.data]));
    },
    async salvar(path, data, acao, resumo) {
      const antes = vivo(path)?.data ?? null;
      const agora = new Date().toISOString();
      const novo = path.includes("/partes/")
        ? data
        : {
            ...data,
            atualizadoPor: eu.id,
            atualizadoEm: agora,
            atualizadoSigla: eu.sigla,
            criadoPor: antes?.criadoPor ?? eu.id,
            criadoEm: antes?.criadoEm ?? agora,
            criadoSigla: antes?.criadoSigla ?? eu.sigla,
          };
      m.docs.set(path, { path, data: novo, excluido: false, seq: ++m.seq });
      if (acao !== null) registrar(acao, path, resumo, antes);
      return novo;
    },
    async excluir(path, resumo) {
      if (eu.id !== SOCIOS[0].id && !path.startsWith("transcricoes/")) throw new ErroGestao("so_o_responsavel", "Somente o responsável pelo painel pode fazer isso.", 403);
      const d = vivo(path);
      if (!d) return;
      m.docs.set(path, { path, data: {}, excluido: true, seq: ++m.seq });
      registrar("Excluído", path, resumo, d.data);
    },
    async anotar(path, acao, resumo) {
      registrar(acao, path, resumo, null);
    },
    async versaoAnterior(id) {
      return m.hist.find((h) => h.id === id)?.antes ?? null;
    },
    async importar(p) {
      return carregar(m, p);
    },
    async prepararEnvio(caminho) {
      return m.arquivos.has(caminho) ? { existe: true } : { url: `/api/gestao/demo/${caminho}` };
    },
    async guardar(caminho, conteudo, tipo) {
      m.arquivos.set(caminho, { conteudo, tipo });
    },
    async abrir(caminho, _segundos, baixarComo) {
      return m.arquivos.has(caminho) ? `/api/gestao/demo/${caminho}${baixarComo ? `?download=${encodeURIComponent(baixarComo)}` : ""}` : null;
    },
  };
}
