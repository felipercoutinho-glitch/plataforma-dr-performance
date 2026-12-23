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
    <form action={mode === "link" ? linkAction : pwAction} className="space-y-5">
      <input type="hidden" name="next" value={next} />
      <div>
        <label htmlFor="email" className="mb-2 block text-[15px] font-medium text-foreground/85">E-mail</label>
        <div className="input-dark flex h-[58px] items-center">
          <Mail className="ml-4 hidden h-5 w-5 shrink-0 text-gold sm:block" strokeWidth={1.6} />
          <input id="email" name="email" type="email" inputMode="email" autoCapitalize="none" autoCorrect="off" spellCheck={false} required autoComplete="username" placeholder="seu@email.com" className="h-full w-full min-w-0 rounded-[inherit] bg-transparent px-4 text-[16px] outline-none placeholder:text-foreground/35 sm:text-[17px]" />
        </div>
      </div>
      {mode === "password" && (
        <div>
          <label htmlFor="password" className="mb-2 block text-[15px] font-medium text-foreground/85">Senha</label>
          <div className="input-dark flex h-[58px] items-center">
            <Lock className="ml-4 hidden h-5 w-5 shrink-0 text-gold sm:block" strokeWidth={1.6} />
            <input id="password" name="password" type={show ? "text" : "password"} required autoComplete="current-password" autoCapitalize="none" placeholder="Digite sua senha" className="h-full w-full min-w-0 rounded-[inherit] bg-transparent px-4 text-[16px] outline-none placeholder:text-foreground/35 sm:text-[17px]" />
            <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Esconder senha" : "Mostrar senha"} className="flex h-full w-[52px] shrink-0 items-center justify-center text-foreground/65 hover:text-foreground">
              {show ? <Eye className="h-[22px] w-[22px]" strokeWidth={1.6} /> : <EyeOff className="h-[22px] w-[22px]" strokeWidth={1.6} />}
            </button>
          </div>
        </div>
      )}
      <div className="text-right">
        <button type="button" onClick={() => setMode(mode === "link" ? "password" : "link")} className="min-h-11 text-[15px] text-gold-light hover:text-gold">
          {mode === "link" ? "Voltar para o login com senha" : "Esqueci minha senha"}
        </button>
      </div>
      {mode === "link" && <p className="text-sm text-muted">Informe seu e-mail e enviaremos um link para você entrar.</p>}
      {state.error && <p role="alert" className="rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-[15px] text-red-200">{state.error}</p>}
      <button disabled={linkPending || pwPending} className="btn-gold h-[58px] w-full text-[17px] sm:h-16 sm:text-xl disabled:opacity-60">
        {linkPending || pwPending ? "Aguarde..." : mode === "link" ? "Enviar link" : "Entrar"}
      </button>
    </form>
  );
}
