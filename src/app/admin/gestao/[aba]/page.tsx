import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin-data";
import { ABAS } from "../abas";

export async function generateMetadata({ params }: PageProps<"/admin/gestao/[aba]">): Promise<Metadata> {
  return { title: ABAS[(await params).aba] ?? "Gestão" };
}

/** O conteúdo de cada aba é desenhado pelo painel (ver gestao-frame.tsx). */
export default async function GestaoPage({ params }: PageProps<"/admin/gestao/[aba]">) {
  await requireAdmin();
  const { aba } = await params;
  if (!(aba in ABAS)) notFound();
  return <h1 className="sr-only">{ABAS[aba]}</h1>;
}
