import Link from "next/link";
import { Suspense } from "react";
import { DemoBanner } from "@/components/demo-banner";
import { requireAdmin } from "@/lib/admin-data";
import { AdminNav } from "./admin-nav";

async function AdminGate({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return <>{children}</>;
}

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="theme-light flex flex-1 flex-col">
      <DemoBanner />
      <header className="bg-brand-strong text-white">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 h-14 flex items-center justify-between">
          <Link href="/admin" className="font-semibold">
            Painel <span className="text-gold">Doutor Performance</span>
          </Link>
          <Link href="/app" className="text-sm text-white/80 hover:text-white">Ver como mentorando →</Link>
        </div>
      </header>
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 py-8 flex-1 flex flex-col sm:flex-row gap-8">
        <aside className="sm:w-52 shrink-0">
          <Suspense fallback={null}>
            <AdminNav />
          </Suspense>
        </aside>
        <main className="flex-1 min-w-0">
          <Suspense fallback={<div className="h-40 rounded-xl bg-border/50 animate-pulse" />}>
            <AdminGate>{children}</AdminGate>
          </Suspense>
        </main>
      </div>
    </div>
  );
}
