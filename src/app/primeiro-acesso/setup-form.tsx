"use client";

import { useActionState } from "react";
import { PasswordInput } from "@/components/password-input";
import { firstSetup, type SetupState } from "./actions";

export function SetupForm() {
  const [state, action, pending] = useActionState<SetupState, FormData>(firstSetup, {});
  return (
    <form action={action} className="space-y-4">
      <input name="name" required placeholder="Seu nome" className="input-dark w-full" autoComplete="name" />
      <input name="email" type="email" required placeholder="Seu e-mail" className="input-dark w-full" autoComplete="email" />
      <PasswordInput name="password" required minLength={8} placeholder="Crie uma senha (mínimo 8 caracteres)" className="input-dark w-full" autoComplete="new-password" />
      {state.error && <p className="text-sm text-red-400">{state.error}</p>}
      <button disabled={pending} className="btn-gold w-full">{pending ? "Preparando a plataforma..." : "Criar meu acesso de administrador"}</button>
    </form>
  );
}
