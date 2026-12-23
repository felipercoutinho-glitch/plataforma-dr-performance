/** Um registro do painel: "pessoas/abc", "agenda/xyz", "fin/c-abc"... */
export type Doc = { path: string; data: Record<string, unknown>; excluido: boolean; seq: number };

export type LinhaHistorico = {
  id: number;
  em: string;
  autor: string | null;
  sigla: string;
  acao: string;
  path: string;
  resumo: string;
  temAntes: boolean;
};

export type Socio = { id: string; nome: string; sigla: string };

export type Sincronia = { docs: Doc[]; historico: LinhaHistorico[]; seq: number; hist: number; mais: boolean };

export type Envio = { id: string; url: string } | { id: string; existe: true };

export type Pacote = {
  docs?: { path: string; data: Record<string, unknown> }[];
  historico?: Record<string, unknown>[];
};

/** Onde o painel guarda os dados: Supabase no site, memória no modo demonstração. */
export interface Loja {
  equipe(): Promise<{ dono: string | null; socios: Socio[] }>;
  sincronizar(desde: number, histDesde: number): Promise<Sincronia>;
  obter(path: string): Promise<Record<string, unknown> | null>;
  colecao(nome: string): Promise<Record<string, Record<string, unknown>>>;
  salvar(path: string, data: Record<string, unknown>, acao: string | null, resumo: string): Promise<Record<string, unknown>>;
  excluir(path: string, resumo: string): Promise<void>;
  anotar(path: string, acao: string, resumo: string): Promise<void>;
  versaoAnterior(id: number): Promise<Record<string, unknown> | null>;
  importar(p: Pacote): Promise<{ docs: number; historico: number }>;
  /** Endereço temporário para enviar um arquivo direto do navegador. */
  prepararEnvio(caminho: string): Promise<{ url: string } | { existe: true }>;
  guardar(caminho: string, conteudo: Uint8Array, tipo: string): Promise<void>;
  /** Endereço temporário para abrir um arquivo. */
  abrir(caminho: string, segundos: number, baixarComo?: string): Promise<string | null>;
}

export class ErroGestao extends Error {
  constructor(
    public codigo: string,
    mensagem: string,
    public status = 400,
  ) {
    super(mensagem);
  }
}
