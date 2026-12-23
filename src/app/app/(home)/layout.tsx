import Link from "next/link";
import { Suspense } from "react";
import { AccountFooter, DrawerFooter, HeaderIcons, IsAdmin } from "@/components/shell/header-icons";
import { BottomBar, MenuDrawer, RailLinks, SidebarLinks } from "@/components/shell/nav-client";
import { MobileHeader } from "@/components/shell/mobile-header";
import { Wordmark } from "@/components/wordmark";

/** Página inicial: menu lateral (computador), barra de ícones (tablet) e barra inferior (celular). */
export default function HomeShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-1">
      {/* Computador: menu lateral completo */}
      <aside className="sticky top-0 hidden h-svh w-[256px] shrink-0 flex-col overflow-y-auto border-r border-white/8 bg-[#09090b] px-4 pb-5 pt-[calc(28px+var(--safe-top))] lg:flex">
        <div className="mb-9 flex justify-center">
          <Link href="/app" aria-label="Início"><Wordmark layout="stack" size="side" /></Link>
        </div>
        <Suspense fallback={null}>
          <SidebarLinks />
        </Suspense>
        <div className="mt-auto border-t border-white/10 pt-5">
          <Suspense fallback={null}>
            <AccountFooter />
          </Suspense>
        </div>
      </aside>

      {/* Tablet: barra de ícones */}
      <aside className="sticky top-0 hidden h-svh w-[104px] shrink-0 flex-col items-center overflow-y-auto border-r border-white/8 bg-[#09090b] pb-6 pt-[calc(28px+var(--safe-top))] md:flex lg:hidden">
        <Suspense fallback={null}>
          <RailLinks />
        </Suspense>
      </aside>

      <div className="relative min-w-0 flex-1">
        <MobileHeader />
        <div className="absolute right-8 top-[calc(24px+var(--safe-top))] z-20 hidden md:block">
          <Suspense fallback={null}>
            <HeaderIcons />
          </Suspense>
        </div>
        <main className="pb-[calc(112px+var(--safe-bottom))] md:pb-12">{children}</main>
      </div>

      <Suspense fallback={null}>
        <BottomBar />
        <IsAdmin>{(isAdmin) => <MenuDrawer isAdmin={isAdmin} footer={<DrawerFooter />} />}</IsAdmin>
      </Suspense>
    </div>
  );
}
