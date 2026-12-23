import { caminhoAnexo, caminhoFixo, corpo, rota } from "@/lib/gestao";
import { ErroGestao } from "@/lib/gestao/tipos";

const LIMITE = 50 * 1024 * 1024;

/** Prepara o envio de um anexo. O arquivo vai direto do navegador para o armazenamento privado. */
export const POST = rota(async ({ loja, req, usuario }) => {
  const { tamanho, id, fixo } = await corpo<{ tamanho: number; id: string; fixo: string }>(req);
  if (typeof tamanho !== "number" || tamanho <= 0) throw new ErroGestao("arquivo", "O arquivo está vazio.");
  if (tamanho > LIMITE) throw new ErroGestao("arquivo", "O arquivo passa de 50 MB. Envie uma versão menor ou cole um link do Google Drive.");
  // "id" e "fixo" só são usados na transferência do painel antigo, feita pelo responsável.
  if ((id || fixo) && (await loja.equipe()).dono !== usuario.id) throw new ErroGestao("so_o_responsavel", "Somente o responsável pelo painel pode transferir os dados.", 403);
  const novo = id || crypto.randomUUID().replaceAll("-", "");
  const r = await loja.prepararEnvio(fixo ? caminhoFixo(fixo) : caminhoAnexo(novo));
  return Response.json({ id: novo, ...r });
});
