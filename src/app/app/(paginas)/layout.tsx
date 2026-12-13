import { Suspense } from "react";
import { DrawerFooter, HeaderIcons, IsAdmin } from "@/components/shell/header-icons";
import { HamburgerButton, MenuDrawer, TopTabs } from "@/components/shell/nav-client";
import { Wordmark } from "@/components/wordmark";
import Link from "next/link";

/** Páginas internas: menu superior (computador) e menu + abas (celular). */
export default function PagesShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-1 flex-col">
      <header className="sticky top-0 z-30 border-b border-white/15 bg-[#080808]/95 backdrop-blur">
        {/* Computador e tablet */}
        <div className="mx-auto hidden h-[88px] max-w-[1400px] items-center justify-between gap-6 px-8 md:flex">
          <Link href="/app"><Wordmark size="md" /></Link>
          <Suspense fallback={null}>
            <TopTabs />
          </Suspense>
          <Suspense fallback={<div className="w-24" />}>
            <HeaderIcons />
          </Suspense>
        </div>
        {/* Celular */}
        <div className="md:hidden">
          <div className="flex items-center justify-between px-4 pt-3">
            <Suspense fallback={null}>
              <HamburgerButton />
            </Suspense>
            <Link href="/app"><Wordmark size="sm" /></Link>
            <Suspense fallback={<div className="w-16" />}>
              <HeaderIcons />
            </Suspense>
          </div>
          <div className="mt-2">
            <Suspense fallback={null}>
              <TopTabs compact />
            </Suspense>
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-[1400px] flex-1 px-4 py-6 sm:px-8 sm:py-8">{children}</main>
      <Suspense fallback={null}>
        <IsAdmin>{(isAdmin) => <MenuDrawer isAdmin={isAdmin} footer={<DrawerFooter />} />}</IsAdmin>
      </Suspense>
    </div>
  );
}
