import type { ReactNode } from "react";

export const inputCls =
  "w-full rounded-lg border border-border bg-white px-3 py-2 outline-none focus:border-brand focus:ring-2 focus:ring-brand/20";
export const btnPrimary = "rounded-lg bg-brand text-white px-4 py-2 text-sm font-semibold hover:bg-brand-strong";
export const btnSecondary = "rounded-lg border border-border bg-surface px-3 py-1.5 text-sm font-medium hover:border-brand/40";
export const btnDanger = "rounded-lg border border-red-200 bg-surface px-3 py-1.5 text-sm font-medium text-red-700 hover:bg-red-50";

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="text-sm font-medium">{label}</span>
      <div className="mt-1">{children}</div>
      {hint && <span className="text-xs text-muted mt-1 block">{hint}</span>}
    </label>
  );
}

export function Card({ title, children, actions }: { title?: string; children: ReactNode; actions?: ReactNode }) {
  return (
    <section className="rounded-xl bg-surface border border-border">
      {title && (
        <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-b border-border">
          <h2 className="font-semibold">{title}</h2>
          {actions}
        </div>
      )}
      <div className="p-5">{children}</div>
    </section>
  );
}

type Search = Promise<Record<string, string | string[] | undefined>>;

export async function Notice({ searchParams }: { searchParams: Search }) {
  const { aviso, detalhe } = await searchParams;
  if (aviso === "ok") return <p className="rounded-lg bg-green-50 border border-green-200 text-green-800 px-4 py-2.5 text-sm">Salvo.</p>;
  if (aviso === "demo")
    return (
      <p className="rounded-lg bg-accent/10 border border-accent/30 px-4 py-2.5 text-sm">
        Modo demonstração: nada foi salvo. O painel passa a salvar quando o banco de dados for conectado.
      </p>
    );
  if (aviso === "erro")
    return (
      <p className="rounded-lg bg-red-50 border border-red-200 text-red-800 px-4 py-2.5 text-sm">
        {typeof detalhe === "string" ? detalhe : "Algo deu errado. Tente de novo."}
      </p>
    );
  return null;
}
