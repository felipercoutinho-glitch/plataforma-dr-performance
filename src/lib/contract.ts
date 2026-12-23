import type { Mentee } from "./admin-data";
import { formatDate } from "./format";

const DAY = 24 * 60 * 60 * 1000;

export type ContractStatus = { kind: "active" | "expiring" | "expired" | "blocked" | "none"; label: string; until: string | null };

/** Situação do contrato de um mentorando, pela data de acesso mais distante. */
export function contractStatus(m: Mentee, now: number): ContractStatus {
  const active = m.courses.filter((c) => c.status === "active");
  if (m.blocked) return { kind: "blocked", label: "Login bloqueado", until: null };
  if (active.length === 0) {
    const last = m.courses.map((c) => c.expiresAt).filter(Boolean).sort().at(-1) ?? null;
    return { kind: "none", label: last ? `Encerrado em ${formatDate(last)}` : "Sem cursos liberados", until: last };
  }
  if (active.some((c) => !c.expiresAt)) return { kind: "active", label: "Sem vencimento", until: null };
  const until = active.map((c) => c.expiresAt!).sort().at(-1)!;
  const t = Date.parse(until);
  if (t < now) return { kind: "expired", label: `Vencido em ${formatDate(until)}`, until };
  if (t - now < 30 * DAY) return { kind: "expiring", label: `Vence em ${formatDate(until)}`, until };
  return { kind: "active", label: `Ativo até ${formatDate(until)}`, until };
}
