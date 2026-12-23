import { Bell, ChevronDown, CircleUserRound, LayoutDashboard, LogOut, UserRound } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { signOut } from "@/app/app/actions";
import { Popover } from "@/components/shell/popover";
import { getCurrentUser, listAnnouncements } from "@/lib/data";

export async function HeaderIcons() {
  const [user, announcements] = await Promise.all([getCurrentUser(), listAnnouncements(1)]);
  if (!user) redirect("/entrar");
  return (
    <div className="flex shrink-0 items-center gap-2 sm:gap-3">
      <Link href="/app/comunidade" aria-label="Avisos" className="icon-btn relative">
        <Bell className="h-[22px] w-[22px]" strokeWidth={1.6} />
        {announcements.length > 0 && <span className="pulse-dot absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-gold-light" />}
      </Link>
      <Popover label="Minha conta" icon={<CircleUserRound className="h-6 w-6" strokeWidth={1.5} />}>
        <p className="truncate px-3 pt-2 text-[15px] font-medium">{user.name}</p>
        <p className="truncate px-3 pb-2 text-[13px] text-muted">{user.email}</p>
        <div className="my-1 h-px bg-white/10" />
        <Link href="/app/conta" className="flex min-h-11 items-center gap-3 rounded-xl px-3 text-[15px] hover:bg-white/6"><UserRound className="h-[18px] w-[18px] text-muted" strokeWidth={1.6} /> Minha conta</Link>
        {user.role === "admin" && (
          <Link href="/admin" className="flex min-h-11 items-center gap-3 rounded-xl px-3 text-[15px] hover:bg-white/6 text-gold-light"><LayoutDashboard className="h-[18px] w-[18px]" strokeWidth={1.6} /> Painel do administrador</Link>
        )}
        <form action={signOut}>
          <button className="w-full flex min-h-11 items-center gap-3 rounded-xl px-3 text-[15px] hover:bg-white/6"><LogOut className="h-[18px] w-[18px] text-muted" strokeWidth={1.6} /> Sair</button>
        </form>
      </Popover>
    </div>
  );
}

export async function AccountFooter() {
  const user = await getCurrentUser();
  if (!user) return null;
  return (
    <details className="group">
      <summary className="flex list-none cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-[15px] hover:bg-white/5 [&::-webkit-details-marker]:hidden">
        <CircleUserRound className="h-8 w-8 text-gold" strokeWidth={1.4} />
        <span className="flex-1">Minha Conta</span>
        <ChevronDown className="h-5 w-5 transition group-open:rotate-180" />
      </summary>
      <div className="mt-1 space-y-1 pl-14 text-sm">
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
      <button className="flex min-h-11 w-full items-center px-4 text-foreground/85">Sair</button>
    </form>
  );
}

export async function IsAdmin({ children }: { children: (isAdmin: boolean) => React.ReactNode }) {
  const user = await getCurrentUser();
  return <>{children(user?.role === "admin")}</>;
}
