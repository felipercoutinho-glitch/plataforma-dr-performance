/** Abas do painel de gestão, com o título que aparece no navegador. */
export const ABAS: Record<string, string> = {
  painel: "Painel da mentoria",
  agenda: "Agenda de reuniões",
  leads: "Leads",
  mentorandos: "Fichas dos mentorandos",
  financeiro: "Financeiro",
  plano: "Planejamento e metas",
  contratos: "Contratos",
  metodologia: "Metodologia",
  figurinhas: "Figurinhas",
  artes: "Logo e artes",
  atividade: "Quem salvou o quê",
};

/** Avisa o painel aberto para trocar de aba, mesmo quando o endereço não muda. */
export const EVENTO_ABA = "gestao:ir";
