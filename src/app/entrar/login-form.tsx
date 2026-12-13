"use client";

import { Eye, EyeOff, Lock, Mail } from "lucide-react";
import { useActionState, useState } from "react";
import { sendMagicLink, signInWithPassword, type LoginState } from "./actions";

export function LoginForm({ next }: { next: string }) {
  const [mode, setMode] = useState<"password" | "link">("password");
  const [show, setShow] = useState(false);
  const [linkState, linkAction, linkPending] = useActionState<LoginState, FormData>(sendMagicLink, {});
  const [pwState, pwAction, pwPending] = useActionState<LoginState, FormData>(signInWithPassword, {});
  const state = mode === "link" ? linkState : pwState;

  if (mode === "link" && linkState.sent) {
    return (
      <div className="space-y-4 text-center">
        <p className="text-sm text-foreground/90">Enviamos um link de acesso para o seu e-mail. Abra o e-mail neste aparelho e toque no link para entrar.</p>
        <button type="button" onClick={() => setMode("password")} className="text-sm text-gold underline underline-offset-4">Voltar</button>
      </div>
    );
  }

  return (
    <form action={mode === "link" ? linkAction : pwAction} className="space-y-4">
      <input type="hidden" name="next" value={next} />
      <label className="input-dark flex items-center gap-4 px-5 h-14 sm:h-[60px]">
        <Mail className="h-6 w-6 shrink-0 text-foreground/90" strokeWidth={1.5} />
        <span className="sr-only">E-mail</span>
        <input name="email" type="email" required autoComplete="email" placeholder="E-mail" className="w-full bg-transparent text-lg outline-none placeholder:text-foreground/55" />
      </label>
      {mode === "password" && (
        <label className="input-dark flex items-center gap-4 px-5 h-14 sm:h-[60px]">
          <Lock className="h-6 w-6 shrink-0 text-foreground/90" strokeWidth={1.5} />
          <span className="sr-only">Senha</span>
          <input name="password" type={show ? "text" : "password"} required autoComplete="current-password" placeholder="Senha" className="w-full bg-transparent text-lg outline-none placeholder:text-foreground/55" />
          <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Esconder senha" : "Mostrar senha"} className="text-foreground/80 hover:text-foreground">
            {show ? <Eye className="h-6 w-6" strokeWidth={1.5} /> : <EyeOff className="h-6 w-6" strokeWidth={1.5} />}
          </button>
        </label>
      )}
      <div className="text-right">
        <button type="button" onClick={() => setMode(mode === "link" ? "password" : "link")} className="text-[15px] text-gold-light underline underline-offset-4 hover:text-gold">
          {mode === "link" ? "Voltar para o login com senha" : "Esqueci minha senha"}
        </button>
      </div>
      {mode === "link" && <p className="text-sm text-muted">Informe seu e-mail e enviaremos um link para você entrar.</p>}
      {state.error && <p className="text-sm text-red-400">{state.error}</p>}
      <button disabled={linkPending || pwPending} className="btn-gold w-full h-14 sm:h-[72px] text-xl sm:text-2xl disabled:opacity-60">
        {mode === "link" ? "Enviar link" : "Entrar"}
      </button>
    </form>
  );
}
