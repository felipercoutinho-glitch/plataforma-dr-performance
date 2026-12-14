"use client";

import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";

/** Campo de senha com o "olhinho" para mostrar ou esconder o que foi digitado. */
export function PasswordInput({ className = "", ...props }: Omit<React.InputHTMLAttributes<HTMLInputElement>, "type">) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input {...props} type={show ? "text" : "password"} className={`${className} pr-12`} />
      <button
        type="button"
        onClick={() => setShow(!show)}
        aria-label={show ? "Esconder senha" : "Mostrar senha"}
        className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-foreground/70 hover:text-foreground"
      >
        {show ? <Eye className="h-5 w-5" strokeWidth={1.5} /> : <EyeOff className="h-5 w-5" strokeWidth={1.5} />}
      </button>
    </div>
  );
}
