import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { AdminTitle, Card } from "@/components/admin-ui";
import { lojaDaPagina } from "@/lib/gestao";
import { Transferencia } from "./transferencia";

export const metadata: Metadata = { title: "Transferir o painel antigo" };

export default async function TransferirPage() {
  await connection();
  const { usuario, loja } = await lojaDaPagina();
  if ((await loja.equipe()).dono !== usuario.id) notFound();
  return (
    <div className="space-y-6">
      <AdminTitle title="Transferir o painel antigo" subtitle="Traz para a plataforma as fichas, a agenda, o financeiro, as atas, os comprovantes e a metodologia que já estavam no painel do Manual de Operação." />
      <Card title="Arquivo da transferência">
        <Transferencia />
      </Card>
    </div>
  );
}
