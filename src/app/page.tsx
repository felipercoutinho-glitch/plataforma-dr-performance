import { redirect } from "next/navigation";

// A abertura da plataforma é a tela de login; quem já entrou vai direto para o Início.
export default function Root() {
  redirect("/app");
}
