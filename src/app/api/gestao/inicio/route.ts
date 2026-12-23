import { rota } from "@/lib/gestao";

/** Quem está logado, a equipe e os textos fixos do painel (metodologia, cartões, figurinhas). */
export const GET = rota(async ({ usuario, loja }) => {
  const [equipe, conteudo] = await Promise.all([loja.equipe(), loja.colecao("conteudo")]);
  const eu = equipe.socios.find((s) => s.id === usuario.id);
  // O texto do contrato só é usado no servidor, para gerar o PDF.
  const { contrato, ...resto } = conteudo;
  return Response.json({
    eu: { id: usuario.id, nome: usuario.name, sigla: eu?.sigla ?? "", dono: equipe.dono === usuario.id },
    socios: equipe.socios,
    conteudo: resto,
    temContrato: Boolean(contrato),
  });
});
