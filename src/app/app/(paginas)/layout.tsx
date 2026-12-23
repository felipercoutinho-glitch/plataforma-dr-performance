import { Suspense } from "react";
import { DrawerFooter, HeaderIcons, IsAdmin } from "@/components/shell/header-icons";
import { BottomBar, MenuDrawer, TopTabs } from "@/components/shell/nav-client";
import { MobileHeader } from "@/components/shell/mobile-header";
import { Wordmark } from "@/components/wordmark";
import Image from "next/image";
import Link from "next/link";

/** Páginas internas: menu superior (tablet e computador) e barra inferior (celular). */
export default function PagesShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-1 flex-col">
      <MobileHeader />
      {/* Tablet e computador: menu superior */}
      <header className="glass sticky top-0 z-30 hidden border-b border-white/8 pt-(--safe-top) md:block">
        <div className="mx-auto flex h-[76px] max-w-[1400px] items-center justify-between gap-4 px-6 lg:px-8">
          <Link href="/app" aria-label="Voltar ao início" className="shrink-0">
            <span className="hidden xl:block"><Wordmark size="md" /></span>
            <Image src="/img/logo-dp.png" alt="DP" width={87} height={38} className="xl:hidden" />
          </Link>
          <Suspense fallback={null}>
            <TopTabs />
          </Suspense>
          <Suspense fallback={<div className="w-24" />}>
            <HeaderIcons />
          </Suspense>
        </div>
      </header>
      <main className="mx-auto w-full max-w-[1400px] flex-1 px-4 pb-[calc(116px+var(--safe-bottom))] pt-6 sm:px-6 md:pb-14 md:pt-9 lg:px-8">{children}</main>
      <Suspense fallback={null}>
        <BottomBar />
        <IsAdmin>{(isAdmin) => <MenuDrawer isAdmin={isAdmin} footer={<DrawerFooter />} />}</IsAdmin>
      </Suspense>
    </div>
  );
}
