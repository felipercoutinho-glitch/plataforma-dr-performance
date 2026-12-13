"use client";

import { useActionState } from "react";
import { changePassword, type PasswordState } from "../../actions";

export function PasswordForm() {
  const [state, action, pending] = useActionState<PasswordState, FormData>(changePassword, {});
  return (
    <form action={action} className="space-y-3">
      <input name="password" type="password" required minLength={8} placeholder="Nova senha" autoComplete="new-password" className="input-dark w-full px-4 py-3 outline-none" />
      <input name="confirm" type="password" required minLength={8} placeholder="Repita a nova senha" autoComplete="new-password" className="input-dark w-full px-4 py-3 outline-none" />
      {state.error && <p className="text-sm text-red-400">{state.error}</p>}
      {state.ok && <p className="text-sm text-green-400">Senha alterada.</p>}
      <button disabled={pending} className="btn-gold px-5 py-2.5 disabled:opacity-60">Trocar senha</button>
    </form>
  );
}
