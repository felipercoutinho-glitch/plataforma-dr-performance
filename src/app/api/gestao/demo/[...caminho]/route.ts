import { arquivoDemo, guardarDemo } from "@/lib/gestao/demo";
import { isDemoMode } from "@/lib/supabase/config";

type Ctx = { params: Promise<{ caminho: string[] }> };
const naoExiste = () => new Response(null, { status: 404 });

/** Só no modo demonstração: faz o papel do armazenamento de arquivos. */
export async function GET(_: Request, { params }: Ctx) {
  const { caminho } = await params;
  const a = isDemoMode ? arquivoDemo(caminho.join("/")) : null;
  if (!a) return naoExiste();
  return new Response(new Uint8Array(a.conteudo), { headers: { "content-type": a.tipo, "x-content-type-options": "nosniff", "content-security-policy": "sandbox", "cache-control": "no-store" } });
}

export async function PUT(req: Request, { params }: Ctx) {
  if (!isDemoMode) return naoExiste();
  const { caminho } = await params;
  const arquivo = (await req.formData()).get("");
  if (!(arquivo instanceof File)) return new Response(null, { status: 400 });
  guardarDemo(caminho.join("/"), { conteudo: new Uint8Array(await arquivo.arrayBuffer()), tipo: arquivo.type || "application/octet-stream" });
  return Response.json({ ok: true });
}
