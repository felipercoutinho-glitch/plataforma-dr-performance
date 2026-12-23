import type { Pacote } from "./tipos";

// Pessoas e valores fictícios, só para o modo demonstração.

const DIA = 86_400_000;
const F = "Dr. Felipe Coutinho";
const M = "Dr. Moisés Rodrigues";

export function exemplo(): Pacote {
  const hoje = new Date();
  const d = (n: number) => new Date(hoje.getTime() + n * DIA).toISOString().slice(0, 10);
  const quando = (n: number) => new Date(hoje.getTime() + n * DIA).toISOString();
  const autor = (sigla: "F" | "M", n: number) => ({
    criadoPor: sigla === "F" ? "demo" : "demo-socio",
    criadoSigla: sigla,
    criadoEm: quando(n),
    atualizadoPor: sigla === "F" ? "demo" : "demo-socio",
    atualizadoSigla: sigla,
    atualizadoEm: quando(n),
  });
  const docs: NonNullable<Pacote["docs"]> = [];
  const add = (path: string, data: Record<string, unknown>, sigla: "F" | "M" = "F", n = -10) => docs.push({ path, data: { ...data, ...autor(sigla, n) } });

  // Leads
  const leads: [string, string, string, string, string, "F" | "M"][] = [
    ["l-1", "Dra. Carla Nunes", "Quente", "Call marcada", "Ribeirão Preto/SP", "M"],
    ["l-2", "Dr. Tiago Moura", "Quente", "Call realizada", "Londrina/PR", "F"],
    ["l-3", "Dra. Paula Reis", "Morno", "Ligação feita", "Recife/PE", "M"],
    ["l-4", "Dr. Igor Prado", "Morno", "Contato iniciado", "Campinas/SP", "F"],
    ["l-5", "Dra. Lívia Castro", "Frio", "Nutrir (futuro)", "Natal/RN", "M"],
  ];
  leads.forEach(([id, nome, temperatura, etapa, cidade, s], i) =>
    add(`pessoas/${id}`, { nome, tipo: "Lead", temperatura, etapa, cidade, whatsapp: `(11) 90000-000${i}`, ultimoContato: d(-3 - i * 3), proximoPasso: "Retomar pelo WhatsApp", dataProximo: d(i - 1) }, s, -20 + i),
  );

  // Mentorandos e financeiro
  const mentorandos: [string, string, string, number, number][] = [
    ["m-1", "Dra. Ana Souza", "Clínica Movimento", -150, 5],
    ["m-2", "Dr. Bruno Lima", "Lima Fisioterapia", -60, 2],
    ["m-3", "Dra. Júlia Prates", "Espaço Postura", -12, 0],
  ];
  mentorandos.forEach(([id, nome, negocio, inicio, pagas], k) => {
    add(`pessoas/${id}`, {
      nome,
      negocio,
      tipo: "Mentorando",
      etapa: "Mentorado ativo",
      classificacao: "Entrou na mentoria",
      cidade: "Belo Horizonte/MG",
      whatsapp: `(31) 90000-000${k}`,
      inicioContrato: d(inicio),
      duracaoMeses: 12,
      ultimoContato: d(-4),
      antes: { data: d(inicio), cobrava: 200, ticket: 900, faturamento: 18000, atendimentos: 90, equipe: 1, desafio: "Agenda cheia e preço baixo." },
      indicadores: [{ nome: "Valor da consulta", unidade: "R$", antes: 200, dataInicio: d(inicio), meta: 350, valores: pagas ? [{ data: d(-20), valor: 280 }] : [] }],
      tarefas: [{ tarefa: "Montar o plano de tratamento em 3 fases", resp: nome, prazo: d(5), data: d(-4), status: "A fazer" }],
    }, k % 2 ? "M" : "F", inicio);
    add(`fin/c-${id}`, {
      pid: id,
      valorTotal: 12000,
      entrada: 2000,
      entradaData: d(inicio),
      entradaPaga: true,
      entradaPagaEm: d(inicio),
      nParcelas: 10,
      valorParcela: 1000,
      primeiroVenc: d(inicio + 30),
      forma: "Boleto",
      parcelas: Array.from({ length: 10 }, (_, i) => ({ venc: d(inicio + 30 * (i + 1)), valor: 1000, pago: i < pagas - (k === 1 ? 1 : 0), ...(i < pagas - (k === 1 ? 1 : 0) ? { pagoEm: d(inicio + 30 * (i + 1)) } : {}) })),
    }, "F", inicio);
  });
  add("fin/cfg", { ticket: 12000, entrada: 2000, nParc: 10, vParc: 1000, metas: {} });

  // Agenda e atas
  const agenda: [string, string, string, number, string, string, string, "F" | "M"][] = [
    ["a-1", "l-1", "Mentoria ligação", -6, "10:00", "Realizada", "Call marcada", "M"],
    ["a-2", "l-1", "Mentoria call", 1, "14:00", "Agendada", "", "M"],
    ["a-3", "l-2", "Mentoria ligação", -12, "09:00", "Realizada", "Call marcada", "F"],
    ["a-4", "l-2", "Mentoria call", -5, "16:00", "Realizada", "Pensando (prazo combinado)", "F"],
    ["a-5", "l-3", "Mentoria ligação", -8, "11:00", "Realizada", "Não é o momento", "M"],
    ["a-6", "m-3", "Mentoria call", -13, "15:00", "Realizada", "Matrícula fechada (PIX recebido)", "M"],
    ["a-7", "m-3", "Mentoria onboard", 2, "08:00", "Agendada", "", "F"],
    ["a-8", "m-1", "Mentoria regular", 0, "19:00", "Agendada", "", "F"],
    ["a-9", "m-2", "Mentoria regular", 3, "20:00", "Agendada", "", "M"],
    ["a-10", "m-1", "Mentoria regular", -7, "19:00", "Realizada", "Reunião realizada", "F"],
  ];
  agenda.forEach(([id, pid, tipo, n, hora, status, desfecho, s]) => add(`agenda/${id}`, { pid, tipo, data: d(n), hora, status, desfecho, socios: [s === "F" ? F : M], obs: "" }, s, -15));
  add("registros/r-1", {
    agendaId: "a-10",
    pid: "m-1",
    tipo: "Mentoria regular",
    data: d(-7),
    hora: "19:00",
    desfecho: "Reunião realizada",
    participantes: [F, M],
    gravadoPor: F,
    resumo: "Revisão do preço da consulta e do roteiro de apresentação do plano.",
    pontos: "Aumentou a consulta sem perder pacientes.",
    plano: "Treinar a recepção para confirmar horários com antecipação.",
    partes: 0,
  }, "M", -7);

  // Metas
  const ano = String(hoje.getFullYear() + (hoje.getMonth() === 11 ? 1 : 0));
  add(`plano/${ano}`, {
    anual: 24,
    metasMes: Object.fromEntries(Array.from({ length: 12 }, (_, i) => [`${ano}-${String(i + 1).padStart(2, "0")}`, 2])),
    taxas: { callFech: 40, ligCall: 50, selLig: 60 },
    div: { felipe: 50, moises: 50 },
    acoes: [],
    tarefas: [{ id: "t1", t: "Definir a campanha de janeiro", resp: "Os dois sócios", prazo: d(10), feito: false }],
  });

  // Textos fixos
  add("conteudo/docs", { itens: [{ t: "Roteiro de exemplo", h: "<h2>Roteiro de exemplo</h2><p>Os roteiros da metodologia aparecem aqui depois da transferência dos dados.</p>" }] });
  add("conteudo/contrato", {
    cabecalho: ["EMPRESA DE EXEMPLO", "CNPJ 00.000.000/0001-00"],
    titulo: ["CONTRATO DE PRESTAÇÃO DE SERVIÇOS", "EXEMPLO"],
    blocos: [
      { t: "p", x: "**CONTRATANTE:** {{nome}}, {{nacionalidade}}, CPF nº {{cpf}}, telefone {{telefone}}." },
      { t: "titulo", x: "CLÁUSULA 1 – REMUNERAÇÃO" },
      { t: "p", x: "1.1. Valor total de **R$ {{valorTotal}}**, com entrada de R$ {{entrada}} e saldo em {{nParcelas}} parcelas de R$ {{valorParcela}}." },
    ],
    local: "Cidade/UF",
    assinaturas: [["{{nome}}", "CONTRATANTE"], ["EMPRESA DE EXEMPLO", "CONTRATADA"]],
  });

  return {
    docs,
    historico: [
      { em: quando(-7), sigla: "M", acao: "Ata registrada", path: "registros/r-1", resumo: "Dra. Ana Souza", antes: null },
      { em: quando(-5), sigla: "F", acao: "Reunião atualizada", path: "agenda/a-4", resumo: "Dr. Tiago Moura", antes: { status: "Agendada" } },
    ],
  };
}
