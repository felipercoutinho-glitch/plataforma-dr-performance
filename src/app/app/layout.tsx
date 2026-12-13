import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { DemoBanner } from "@/components/demo-banner";
import { getCurrentUser } from "@/lib/data";
import { signOut } from "./actions";
import { NavLinks } from "./nav-links";

async function UserMenu() {
  const user = await getCurrentUser();
  if (!user) redirect("/entrar");
  return (
    <form action={signOut} className="flex items-center gap-3">
      <span className="hidden md:inline text-sm text-white/80 truncate max-w-40">{user.name}</span>
      <button className="text-sm text-white/80 hover:text-white">Sair</button>
    </form>
  );
}

export default function AppLayout({ children }: LayoutProps<"/app">) {
  return (
    <>
      <DemoBanner />
      <header className="bg-brand text-white sticky top-0 z-10">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <Link href="/app" className="font-semibold tracking-tight whitespace-nowrap">
            Dr. Performance <span className="text-accent">Mentoring</span>
          </Link>
          <Suspense fallback={<div className="hidden sm:block" />}>
            <NavLinks variant="top" />
          </Suspense>
          <Suspense fallback={<span className="text-sm text-white/60">…</span>}>
            <UserMenu />
          </Suspense>
        </div>
      </header>
      <main className="mx-auto w-full max-w-5xl px-4 sm:px-6 py-8 pb-24 sm:pb-12 flex-1">{children}</main>
      <Suspense fallback={null}>
        <NavLinks variant="bottom" />
      </Suspense>
    </>
  );
}
