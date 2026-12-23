import { isDemoMode } from "@/lib/supabase/config";

export function DemoBanner() {
  if (!isDemoMode) return null;
  return (
    <div className="demo-banner relative z-30 bg-gold/15 text-gold-light text-xs sm:text-sm text-center px-4 pb-1.5 pt-[calc(6px+var(--safe-top))] border-b border-gold/30">
      Modo demonstração: dados de exemplo. O login passa a ser exigido quando o banco de dados for conectado.
    </div>
  );
}
