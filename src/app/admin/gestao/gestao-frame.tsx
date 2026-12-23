"use client";

import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { ABAS, EVENTO_ABA } from "./abas";

/** O painel de gestão ocupa a tela toda ao lado do menu e continua aberto ao trocar de aba. */
export function GestaoFrame() {
  const router = useRouter();
  const aba = usePathname().split("/")[3] ?? "painel";
  const frame = useRef<HTMLIFrameElement>(null);
  const atual = useRef(aba);
  const [inicial] = useState(aba);
  const [pronto, setPronto] = useState(false);

  const ir = useCallback((destino: string) => {
    frame.current?.contentWindow?.postMessage({ gestao: "ir", aba: destino }, window.location.origin);
  }, []);

  // Menu do administrador -> painel
  useEffect(() => {
    if (atual.current !== aba) {
      atual.current = aba;
      ir(aba);
    }
  }, [aba, ir]);
  useEffect(() => {
    const ouvir = (e: Event) => ir((e as CustomEvent<string>).detail);
    window.addEventListener(EVENTO_ABA, ouvir);
    return () => window.removeEventListener(EVENTO_ABA, ouvir);
  }, [ir]);

  // Painel -> menu do administrador (links internos do painel)
  useEffect(() => {
    const ouvir = (e: MessageEvent) => {
      if (e.origin !== window.location.origin || e.source !== frame.current?.contentWindow || e.data?.gestao !== "aba") return;
      setPronto(true);
      const nova = String(e.data.aba);
      if (nova === atual.current || !(nova in ABAS)) return;
      atual.current = nova;
      router.replace(`/admin/gestao/${nova}`, { scroll: false });
    };
    window.addEventListener("message", ouvir);
    return () => window.removeEventListener("message", ouvir);
  }, [router]);

  return (
    <div className="fixed inset-x-0 bottom-0 top-[calc(64px+var(--safe-top))] z-10 bg-background md:left-[104px] md:top-0 lg:left-[248px]">
      {!pronto && (
        <div className="absolute inset-0 space-y-4 p-6" aria-hidden>
          <div className="h-8 w-56 animate-pulse rounded-xl bg-white/5" />
          <div className="h-44 animate-pulse rounded-[20px] bg-white/5" />
          <div className="h-44 animate-pulse rounded-[20px] bg-white/5" />
        </div>
      )}
      <iframe
        ref={frame}
        src={`/gestao/painel#${inicial}`}
        title="Painel de gestão da mentoria"
        allow="microphone; clipboard-write; web-share; fullscreen"
        className={`h-full w-full border-0 transition-opacity duration-300 ${pronto ? "opacity-100" : "opacity-0"}`}
      />
    </div>
  );
}
