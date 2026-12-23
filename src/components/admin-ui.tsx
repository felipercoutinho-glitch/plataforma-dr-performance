import type { ReactNode } from "react";

export const inputCls = "input-dark w-full min-h-12 px-4 py-2.5 text-[16px] outline-none placeholder:text-foreground/40 [&>option]:bg-[#141416]";
export const fileCls =
  "w-full min-w-0 text-[14px] text-foreground/65 file:mr-3 file:h-11 file:cursor-pointer file:rounded-xl file:border file:border-solid file:border-white/12 file:bg-white/6 file:px-4 file:text-[14px] file:font-medium file:text-foreground";
export const btnPrimary = "btn-gold inline-flex min-h-12 shrink-0 cursor-pointer items-center justify-center whitespace-nowrap px-6 text-[15px]";
export const btnSecondary =
  "inline-flex min-h-11 shrink-0 cursor-pointer items-center justify-center whitespace-nowrap rounded-xl border border-white/14 bg-white/5 px-4 text-[14px] font-medium transition hover:border-gold/50 hover:bg-gold/10 disabled:cursor-default disabled:opacity-35";
export const btnDanger =
  "inline-flex min-h-11 shrink-0 cursor-pointer items-center justify-center whitespace-nowrap rounded-xl border border-red-400/25 bg-red-500/8 px-4 text-[14px] font-medium text-red-300 transition hover:bg-red-500/18";

/** Cores de situação: sempre acompanhadas de texto. */
export const tone = {
  ok: "chip bg-emerald-400/12 text-emerald-300",
  warn: "chip bg-amber-400/14 text-amber-200",
  bad: "chip bg-red-400/14 text-red-300",
  idle: "chip bg-white/8 text-foreground/65",
};

export function AdminTitle({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="rise">
      <h1 className="font-display text-[28px] font-semibold leading-tight sm:text-[34px]">{title}</h1>
      {subtitle && <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-foreground/65">{subtitle}</p>}
    </div>
  );
}

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="text-[14px] font-medium text-foreground/85">{label}</span>
      <div className="mt-2">{children}</div>
      {hint && <span className="mt-1.5 block text-[13px] leading-snug text-muted">{hint}</span>}
    </label>
  );
}

export function Card({ title, children, actions }: { title?: string; children: ReactNode; actions?: ReactNode }) {
  return (
    <section className="card-dark">
      {title && (
        <div className="flex items-center justify-between gap-3 border-b border-white/8 px-5 py-4">
          <h2 className="font-display text-[17px] font-medium">{title}</h2>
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
  if (aviso === "ok") return <p className="rounded-xl border border-emerald-400/25 bg-emerald-400/10 px-4 py-3 text-[15px] text-emerald-200" role="status">Salvo.</p>;
  if (aviso === "demo")
    return (
      <p className="rounded-xl border border-gold/30 bg-gold/10 px-4 py-3 text-[15px]">
        Modo demonstração: nada foi salvo. O painel passa a salvar quando o banco de dados for conectado.
      </p>
    );
  if (aviso === "erro")
    return (
      <p className="rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-[15px] text-red-200">
        {typeof detalhe === "string" ? detalhe : "Algo deu errado. Tente de novo."}
      </p>
    );
  return null;
}
