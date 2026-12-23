import { corpo, rota, validarPath } from "@/lib/gestao";

export const POST = rota(async ({ loja, req }) => {
  const { path, acao, resumo } = await corpo<{ path: string; acao: string; resumo: string }>(req);
  await loja.anotar(validarPath(path), String(acao ?? ""), String(resumo ?? ""));
  return Response.json({ ok: true });
});
