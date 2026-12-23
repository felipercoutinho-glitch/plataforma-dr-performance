import { corpo, rota } from "@/lib/gestao";
import { ErroGestao, type Pacote } from "@/lib/gestao/tipos";

const PATH = /^(pessoas|agenda|registros|fin|plano|contratos|conteudo|transcricoes)\/[A-Za-z0-9_-]{1,128}(\/partes\/[0-9]{1,4})?$/;

/** Recebe os registros do painel antigo. O que já existe aqui não é alterado. */
export const POST = rota(async ({ loja, req }) => {
  const p = await corpo<Pacote>(req);
  const docs = Array.isArray(p.docs) ? p.docs : [];
  if (docs.some((d) => !PATH.test(d?.path ?? "") || !d.data || typeof d.data !== "object")) throw new ErroGestao("dados_invalidos", "O arquivo não é uma cópia válida do painel.");
  return Response.json(await loja.importar({ docs, historico: Array.isArray(p.historico) ? p.historico : [] }));
});
