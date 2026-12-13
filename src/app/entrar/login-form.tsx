"use client";

import { useActionState, useState } from "react";
import { sendMagicLink, signInWithPassword, type LoginState } from "./actions";

export function LoginForm({ next }: { next: string }) {
  const [mode, setMode] = useState<"link" | "password">("link");
  const [linkState, linkAction, linkPending] = useActionState<LoginState, FormData>(sendMagicLink, {});
  const [pwState, pwAction, pwPending] = useActionState<LoginState, FormData>(signInWithPassword, {});
  const state = mode === "link" ? linkState : pwState;

  if (mode === "link" && linkState.sent) {
    return (
      <p className="rounded-lg bg-brand/5 border border-brand/20 p-4 text-sm">
        Pronto! Enviamos um link de acesso para o seu e-mail. Abra o e-mail neste aparelho e toque no link para entrar.
      </p>
    );
  }

  return (
    <form action={mode === "link" ? linkAction : pwAction} className="space-y-4">
      <input type="hidden" name="next" value={next} />
      <label className="block">
        <span className="text-sm font-medium">E-mail</span>
        <input name="email" type="email" required autoComplete="email" className="mt-1 w-full rounded-lg border border-border bg-white px-3 py-2.5 outline-none focus:border-brand focus:ring-2 focus:ring-brand/20" />
      </label>
      {mode === "password" && (
        <label className="block">
          <span className="text-sm font-medium">Senha</span>
          <input name="password" type="password" required autoComplete="current-password" className="mt-1 w-full rounded-lg border border-border bg-white px-3 py-2.5 outline-none focus:border-brand focus:ring-2 focus:ring-brand/20" />
        </label>
      )}
      {state.error && <p className="text-sm text-red-700">{state.error}</p>}
      <button disabled={linkPending || pwPending} className="w-full rounded-lg bg-brand text-white py-2.5 font-semibold hover:bg-brand-strong disabled:opacity-60">
        {mode === "link" ? "Receber link de acesso por e-mail" : "Entrar"}
      </button>
      <button type="button" onClick={() => setMode(mode === "link" ? "password" : "link")} className="w-full text-sm text-brand underline-offset-4 hover:underline">
        {mode === "link" ? "Prefiro entrar com senha" : "Prefiro receber um link por e-mail"}
      </button>
    </form>
  );
}
