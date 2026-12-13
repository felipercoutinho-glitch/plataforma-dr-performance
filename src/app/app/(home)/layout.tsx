import { Suspense } from "react";
import { AccountFooter, DrawerFooter, HeaderIcons, IsAdmin } from "@/components/shell/header-icons";
import { BottomBar, MenuDrawer, RailLinks, SidebarLinks } from "@/components/shell/nav-client";
import { Wordmark } from "@/components/wordmark";

/** Página inicial: menu lateral (computador), barra de ícones (tablet) e barra inferior (celular). */
export default function HomeShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-1">
      {/* Computador: menu lateral completo */}
      <aside className="sticky top-0 hidden h-svh w-[260px] shrink-0 flex-col border-r border-white/10 bg-[#0a0a0a] px-4 py-8 lg:flex">
        <div className="mb-12 flex justify-center">
          <Wordmark layout="stack" size="side" />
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
      <aside className="sticky top-0 hidden h-svh w-[124px] shrink-0 flex-col items-center rounded-r-2xl border-r border-white/10 bg-[#0c0c0c] py-12 md:flex lg:hidden">
        <Suspense fallback={null}>
          <RailLinks />
        </Suspense>
      </aside>

      <div className="relative min-w-0 flex-1">
        <div className="absolute right-4 top-4 z-20 sm:right-8 sm:top-6">
          <Suspense fallback={null}>
            <HeaderIcons />
          </Suspense>
        </div>
        <main className="pb-28 md:pb-10">{children}</main>
      </div>

      <Suspense fallback={null}>
        <BottomBar />
        <IsAdmin>{(isAdmin) => <MenuDrawer isAdmin={isAdmin} footer={<DrawerFooter />} />}</IsAdmin>
      </Suspense>
    </div>
  );
}
