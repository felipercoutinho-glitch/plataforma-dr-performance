import { Eye } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { DemoBanner } from "@/components/demo-banner";
import { Glow } from "@/components/glow";
import { requireAdmin } from "@/lib/admin-data";
import { AdminDock, AdminNav } from "./admin-nav";

async function AdminGate({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return <>{children}</>;
}

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="admin-bg flex flex-1 flex-col">
      <DemoBanner />
      <Glow />
      <div className="flex flex-1">
        <aside className="sticky top-0 hidden h-svh w-[104px] shrink-0 flex-col overflow-y-auto border-r border-white/8 bg-[#09090b] px-2.5 pb-5 pt-[calc(24px+var(--safe-top))] md:flex lg:w-[248px] lg:px-4">
          <Link href="/admin" className="mb-8 flex flex-col items-center gap-3" aria-label="Visão geral do painel">
            <Image src="/img/logo-dp.png" alt="DP" width={92} height={40} className="h-auto w-[72px] lg:w-[104px]" />
            <span className="hidden text-[13px] text-foreground/65 lg:block">Painel do administrador</span>
          </Link>
          <Suspense fallback={null}>
            <AdminNav />
          </Suspense>
          <Link href="/app" className="mt-auto flex min-h-12 flex-col items-center justify-center gap-1.5 rounded-xl border border-white/10 px-2 py-2.5 text-center text-[12px] text-foreground/75 transition hover:border-gold/40 hover:text-gold-light lg:flex-row lg:gap-2.5 lg:text-[14px]">
            <Eye className="h-[18px] w-[18px]" strokeWidth={1.6} /> <span className="lg:hidden">Ver o app</span><span className="hidden lg:inline">Ver como mentorando</span>
          </Link>
        </aside>
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="glass sticky top-0 z-30 border-b border-white/8 pt-(--safe-top) md:hidden">
            <div className="flex h-16 items-center justify-between gap-3 px-4">
              <Link href="/admin" className="flex h-12 items-center gap-3" aria-label="Visão geral do painel">
                <Image src="/img/logo-dp.png" alt="DP" width={69} height={30} />
                <span className="text-[14px] font-medium text-foreground/85">Painel</span>
              </Link>
              <Link href="/app" className="flex h-11 items-center gap-2 rounded-[14px] border border-white/10 bg-white/5 px-3.5 text-[14px] text-gold-light">
                <Eye className="h-[18px] w-[18px]" strokeWidth={1.6} /> Ver o app
              </Link>
            </div>
          </header>
          <main className="mx-auto w-full max-w-[1120px] flex-1 px-4 pb-[calc(116px+var(--safe-bottom))] pt-6 sm:px-6 md:pb-14 md:pt-[calc(36px+var(--safe-top))] lg:px-10">
            <Suspense fallback={<div className="h-40 animate-pulse rounded-[20px] bg-white/5" />}>
              <AdminGate>{children}</AdminGate>
            </Suspense>
          </main>
        </div>
      </div>
      <Suspense fallback={null}>
        <AdminDock />
      </Suspense>
    </div>
  );
}
