"use client";

import { useActionState } from "react";
import { PasswordInput } from "@/components/password-input";
import { firstSetup, type SetupState } from "./actions";

export function SetupForm() {
  const [state, action, pending] = useActionState<SetupState, FormData>(firstSetup, {});
  return (
    <form action={action} className="space-y-4">
      <input name="name" required placeholder="Seu nome" className="input-dark h-[58px] w-full px-4 text-[16px] outline-none placeholder:text-foreground/45" autoComplete="name" />
      <input name="email" type="email" required placeholder="Seu e-mail" className="input-dark h-[58px] w-full px-4 text-[16px] outline-none placeholder:text-foreground/45" autoComplete="email" />
      <PasswordInput name="password" required minLength={8} placeholder="Senha (mín. 8 caracteres)" className="input-dark h-[58px] w-full px-4 text-[16px] outline-none placeholder:text-foreground/45" autoComplete="new-password" />
      {state.error && <p className="text-sm text-red-400">{state.error}</p>}
      <button disabled={pending} className="btn-gold h-[58px] w-full text-[17px] disabled:opacity-60">{pending ? "Preparando a plataforma..." : "Criar meu acesso de administrador"}</button>
    </form>
  );
}
