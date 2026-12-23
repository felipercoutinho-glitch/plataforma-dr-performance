import { caminhoAnexo, corpo, rota } from "@/lib/gestao";
import { gerarContrato, type Campos, type ModeloContrato } from "@/lib/gestao/contrato-pdf";
import { ErroGestao } from "@/lib/gestao/tipos";

/** Preenche o contrato padrão com os dados conferidos na tela e guarda o PDF nos anexos. */
export const POST = rota(async ({ loja, req }) => {
  const { campos } = await corpo<{ campos: Record<string, unknown> }>(req);
  const modelo = (await loja.obter("conteudo/contrato")) as ModeloContrato | null;
  if (!modelo?.blocos) throw new ErroGestao("sem_modelo", "O modelo do contrato ainda não foi transferido para a plataforma.", 409);
  const limpos: Campos = Object.fromEntries(Object.entries(campos ?? {}).map(([k, v]) => [k, String(v ?? "").slice(0, 600)]));
  if (!limpos.nome?.trim()) throw new ErroGestao("dados_invalidos", "Informe o nome completo do contratante.");
  const pdf = await gerarContrato(modelo, limpos);
  const id = crypto.randomUUID().replaceAll("-", "");
  await loja.guardar(caminhoAnexo(id), pdf, "application/pdf");
  const nome = `Contrato_${limpos.nome.trim().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^A-Za-z0-9]+/g, "_").slice(0, 60)}.pdf`;
  return Response.json({ id, nome });
});
