import { isDemoMode } from "@/lib/supabase/config";

export function DemoBanner() {
  if (!isDemoMode) return null;
  return (
    <div className="bg-accent/15 text-foreground text-sm text-center px-4 py-2 border-b border-accent/30">
      Modo demonstração: dados de exemplo. Login e progresso passam a funcionar quando o banco de dados for conectado.
    </div>
  );
}
