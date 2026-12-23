import { caminhoAnexo, caminhoFixo, corpo, rota } from "@/lib/gestao";
import { ErroGestao } from "@/lib/gestao/tipos";

const DIAS = 7;

/** Link para enviar um contrato ao mentorando: funciona sem login e expira em 7 dias. */
export const POST = rota(async ({ loja, req }) => {
  const { id, fixo } = await corpo<{ id: string; fixo: string }>(req);
  const url = await loja.abrir(fixo ? caminhoFixo(fixo) : caminhoAnexo(String(id ?? "")), DIAS * 86400);
  if (!url) throw new ErroGestao("arquivo", "Arquivo não encontrado.", 404);
  return Response.json({ url: new URL(url, req.url).toString(), dias: DIAS });
});
