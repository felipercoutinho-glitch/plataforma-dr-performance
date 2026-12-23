import { rota } from "@/lib/gestao";

/** Versão anterior guardada no histórico, para restaurar. */
export const GET = rota<{ id: string }>(async ({ loja }, { id }) => Response.json({ antes: await loja.versaoAnterior(Number(id) || 0) }));
