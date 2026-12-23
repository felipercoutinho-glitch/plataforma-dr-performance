import { rota } from "@/lib/gestao";

const numero = (v: string | null) => {
  const n = Number(v);
  return Number.isSafeInteger(n) && n > 0 ? n : 0;
};

/** O que mudou desde a última consulta (o painel pergunta a cada poucos segundos). */
export const GET = rota(async ({ loja, req }) => {
  const q = new URL(req.url).searchParams;
  return Response.json(await loja.sincronizar(numero(q.get("desde")), numero(q.get("hist"))));
});
