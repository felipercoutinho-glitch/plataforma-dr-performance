import { caminhoFixo, rota } from "@/lib/gestao";
import { ErroGestao } from "@/lib/gestao/tipos";

/** Imagens e PDFs fixos do painel (capa, cartões, figurinhas, artes). A página em si é public/gestao-ui/painel.html. */
export const GET = rota<{ arquivo: string[] }>(async ({ loja, req }, { arquivo }) => {
  const url = await loja.abrir(caminhoFixo(arquivo.join("/")), 3600);
  if (!url) throw new ErroGestao("arquivo", "Arquivo não encontrado.", 404);
  return new Response(null, { status: 302, headers: { location: new URL(url, req.url).toString(), "cache-control": "private, max-age=1800" } });
});
