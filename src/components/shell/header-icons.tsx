import { Bell, ChevronDown, CircleUserRound } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { signOut } from "@/app/app/actions";
import { getCurrentUser, listAnnouncements } from "@/lib/data";

export async function HeaderIcons() {
  const [user, announcements] = await Promise.all([getCurrentUser(), listAnnouncements(1)]);
  if (!user) redirect("/entrar");
  return (
    <div className="flex items-center gap-4 sm:gap-6">
      <Link href="/app/comunidade" aria-label="Avisos" className="relative text-gold">
        <Bell className="h-7 w-7 sm:h-8 sm:w-8" strokeWidth={1.5} />
        {announcements.length > 0 && <span className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full bg-gold-light ring-2 ring-background" />}
      </Link>
      <details className="relative">
        <summary className="list-none cursor-pointer text-gold [&::-webkit-details-marker]:hidden" aria-label="Minha conta">
          <CircleUserRound className="h-8 w-8 sm:h-10 sm:w-10" strokeWidth={1.3} />
        </summary>
        <div className="absolute right-0 z-40 mt-3 w-60 rounded-xl border border-gold/40 bg-[#0e0d0b] p-2 shadow-2xl">
          <p className="px-3 pt-2 text-sm font-medium truncate">{user.name}</p>
          <p className="px-3 pb-2 text-xs text-muted truncate">{user.email}</p>
          <div className="my-1 h-px bg-white/10" />
          <Link href="/app/conta" className="block rounded-lg px-3 py-2 text-sm hover:bg-white/5">Minha conta</Link>
          {user.role === "admin" && <Link href="/admin" className="block rounded-lg px-3 py-2 text-sm text-gold hover:bg-white/5">Painel do administrador</Link>}
          <form action={signOut}>
            <button className="w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-white/5">Sair</button>
          </form>
        </div>
      </details>
    </div>
  );
}

export async function AccountFooter() {
  const user = await getCurrentUser();
  if (!user) return null;
  return (
    <details className="group">
      <summary className="flex list-none cursor-pointer items-center gap-3 px-4 py-2 text-[17px] [&::-webkit-details-marker]:hidden">
        <CircleUserRound className="h-9 w-9 text-gold" strokeWidth={1.3} />
        <span className="flex-1">Minha Conta</span>
        <ChevronDown className="h-5 w-5 transition group-open:rotate-180" />
      </summary>
      <div className="mt-1 space-y-1 pl-16 text-sm">
        <Link href="/app/conta" className="block py-1.5 text-foreground/85 hover:text-foreground">Dados e senha</Link>
        {user.role === "admin" && <Link href="/admin" className="block py-1.5 text-gold">Painel do administrador</Link>}
        <form action={signOut}>
          <button className="py-1.5 text-foreground/85 hover:text-foreground">Sair</button>
        </form>
      </div>
    </details>
  );
}

export async function DrawerFooter() {
  return (
    <form action={signOut}>
      <button className="block px-5 py-2 text-foreground/90">Sair</button>
    </form>
  );
}

export async function IsAdmin({ children }: { children: (isAdmin: boolean) => React.ReactNode }) {
  const user = await getCurrentUser();
  return <>{children(user?.role === "admin")}</>;
}
