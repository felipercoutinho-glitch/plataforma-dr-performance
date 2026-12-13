import { Award, BarChart3, BedSingle, Coins, FileSignature, FileText, Handshake, UserPlus, Users, type LucideIcon } from "lucide-react";

export const folderIcons: Record<string, { icon: LucideIcon; label: string }> = {
  contract: { icon: FileSignature, label: "Contrato" },
  team: { icon: Users, label: "Equipe" },
  therapy: { icon: BedSingle, label: "Fisioterapia" },
  patient: { icon: UserPlus, label: "Paciente" },
  welcome: { icon: Handshake, label: "Boas-vindas" },
  certificate: { icon: Award, label: "Certificado" },
  chart: { icon: BarChart3, label: "Gráfico" },
  money: { icon: Coins, label: "Financeiro" },
  file: { icon: FileText, label: "Documento" },
};

/** Pasta dourada com o ícone do tema, como nas telas de Materiais. */
export function FolderIcon({ name, className = "" }: { name: string; className?: string }) {
  const Icon = (folderIcons[name] ?? folderIcons.file).icon;
  return (
    <div className={`relative ${className}`}>
      <svg viewBox="0 0 100 74" className="h-full w-full drop-shadow-[0_4px_10px_rgba(0,0,0,0.6)]" aria-hidden>
        <defs>
          <linearGradient id="fold-back" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#c99a4e" />
            <stop offset="1" stopColor="#7b5523" />
          </linearGradient>
          <linearGradient id="fold-front" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#e9c27a" />
            <stop offset="0.55" stopColor="#c28f43" />
            <stop offset="1" stopColor="#8d6128" />
          </linearGradient>
        </defs>
        <path d="M4 10a6 6 0 0 1 6-6h24l8 8h48a6 6 0 0 1 6 6v6H4z" fill="url(#fold-back)" />
        <rect x="2" y="18" width="96" height="54" rx="7" fill="url(#fold-front)" stroke="#f4d38c" strokeOpacity="0.5" />
      </svg>
      <Icon className="absolute left-1/2 top-[60%] h-[42%] w-[42%] -translate-x-1/2 -translate-y-1/2 text-[#1d1408]" strokeWidth={1.6} />
    </div>
  );
}
