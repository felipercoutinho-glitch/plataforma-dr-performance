import { caminhoAnexo, rota } from "@/lib/gestao";
import { ErroGestao } from "@/lib/gestao/tipos";

/** Abre um anexo por um endereço temporário de 10 minutos. */
export const GET = rota<{ id: string }>(async ({ loja, req }, { id }) => {
  const url = await loja.abrir(caminhoAnexo(id), 600);
  if (!url) throw new ErroGestao("arquivo", "Arquivo não encontrado.", 404);
  return new Response(null, { status: 302, headers: { location: new URL(url, req.url).toString(), "cache-control": "private, max-age=300" } });
});
