import { corpo, rota, validarPath } from "@/lib/gestao";
import { ErroGestao } from "@/lib/gestao/tipos";

export const GET = rota(async ({ loja, req }) => {
  const path = validarPath(new URL(req.url).searchParams.get("path"));
  return Response.json({ data: await loja.obter(path) });
});

export const POST = rota(async ({ loja, req }) => {
  const { path, data, acao, resumo } = await corpo<{ path: string; data: Record<string, unknown>; acao: string; resumo: string }>(req);
  if (!data || typeof data !== "object" || Array.isArray(data)) throw new ErroGestao("dados_invalidos", "Dados inválidos.");
  return Response.json({ data: await loja.salvar(validarPath(path), data, typeof acao === "string" ? acao : null, typeof resumo === "string" ? resumo : "") });
});

export const DELETE = rota(async ({ loja, req }) => {
  const { path, resumo } = await corpo<{ path: string; resumo: string }>(req);
  await loja.excluir(validarPath(path), typeof resumo === "string" ? resumo : "");
  return Response.json({ ok: true });
});
