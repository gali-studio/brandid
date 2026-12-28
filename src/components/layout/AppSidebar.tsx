import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Archive, BadgeCheck, BookOpen, Building, CalendarClock, ChevronsUpDown, KeyRound, LogOut, Send, Settings, Shield, User, type LucideIcon } from "lucide-react";
import Logo from "@/components/brand/Logo";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { supabase } from "@/integrations/supabase/client";
import { useUser } from "@/hooks/useUser";
import { useIsAdmin } from "@/hooks/useIsAdmin";
import { useBrandNav } from "@/hooks/useBrandNav";
import { BRAND_VIEWS, toView, viewCounts, viewPath, type BrandView } from "@/lib/brandViews";
import { menuBox, menuItem } from "./menuStyles";
import { cn } from "@/lib/utils";

const VIEW_ICON: Record<BrandView, LucideIcon> = {
  toutes: BookOpen,
  revue: Send,
  publiees: BadgeCheck,
  renouveler: CalendarClock,
  archives: Archive,
};

const RECENT = 5;
const groupLabel = "mb-1 mt-5 px-3 text-label font-semibold uppercase tracking-[0.1em] text-ink-faint";

const NavRow = ({ to, active, icon, label, count }: { to: string; active: boolean; icon: React.ReactNode; label: string; count?: number }) => (
  <Link
    to={to}
    aria-current={active ? "page" : undefined}
    className={cn(
      "relative flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-sm transition-colors md:min-h-10",
      active
        ? "bg-inset font-semibold text-ink before:absolute before:left-0 before:h-5 before:w-0.5 before:rounded-full before:bg-brand"
        : "text-ink-soft hover:bg-line-soft hover:text-ink",
    )}
  >
    {icon}
    <span className="min-w-0 flex-1 truncate">{label}</span>
    {count !== undefined && <span className="text-xs tabular-nums text-ink-faint">{count}</span>}
  </Link>
);

/** Menu principal. Une destination n'y figure qu'une fois : l'aide et les notifications sont dans l'en-tête. */
const AppSidebar = () => {
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const { user, workspace } = useUser();
  const isAdmin = useIsAdmin(user?.id);
  const { brands, reviewing, licences } = useBrandNav(workspace?.id);
  const [accountOpen, setAccountOpen] = useState(false);

  const counts = viewCounts(brands, { reviewing, licences });
  const current = pathname === "/dashboard" ? toView(new URLSearchParams(search).get("vue")) : null;
  // Une vue vide n'encombre pas le menu, sauf si l'on s'y trouve.
  const views = BRAND_VIEWS.filter((v) => v.id === "toutes" || counts[v.id] > 0 || current === v.id);
  const recent = brands.filter((b) => b.status !== "archived").slice(0, RECENT);

  const fullName = (user?.user_metadata?.full_name as string) || user?.email?.split("@")[0] || "Utilisateur";

  const signOut = async () => {
    await supabase.auth.signOut();
    navigate("/login");
  };

  return (
    <aside className="flex h-full w-full flex-col bg-white">
      <div className="px-5 pb-2 pt-5">
        <Logo to="/dashboard" />
        <p className="mt-0.5 truncate text-xs text-ink-faint">{workspace?.name ?? "Espace de travail"}</p>
      </div>

      <nav aria-label="Menu principal" className="flex-1 overflow-y-auto px-3 pb-2">
        <p className={groupLabel}>Marques</p>
        {views.map((v) => {
          const Icon = VIEW_ICON[v.id];
          return <NavRow key={v.id} to={viewPath(v.id)} active={current === v.id} icon={<Icon size={16} aria-hidden />} label={v.label} count={brands.length ? counts[v.id] : undefined} />;
        })}

        {recent.length > 0 && (
          <>
            <p className={groupLabel}>Récentes</p>
            {recent.map((b) => (
              <NavRow
                key={b.id}
                to={`/brand/${b.slug}`}
                active={pathname.startsWith(`/brand/${b.slug}/`)}
                icon={<span className="h-4 w-4 shrink-0 rounded-sm" style={{ background: b.primary_color }} aria-hidden />}
                label={b.name}
              />
            ))}
          </>
        )}

        {isAdmin && (
          <>
            <p className={groupLabel}>Administration</p>
            <NavRow to="/admin" active={pathname === "/admin"} icon={<KeyRound size={16} aria-hidden />} label="Accès bêta" />
          </>
        )}
      </nav>

      <div className="border-t border-line px-3 py-2">
        <NavRow to="/settings" active={pathname === "/settings"} icon={<Settings size={16} aria-hidden />} label="Paramètres" />
        <DropdownMenu open={accountOpen} onOpenChange={setAccountOpen}>
          <DropdownMenuTrigger
            aria-label={`Compte de ${fullName}`}
            className="mt-1 flex min-h-12 w-full items-center gap-3 rounded-xl px-2 text-left transition-colors hover:bg-line-soft data-[state=open]:bg-inset"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ink text-xs font-bold text-white" aria-hidden>
              {fullName.charAt(0).toUpperCase()}
            </span>
            <span className="min-w-0 flex-1 truncate text-sm font-medium text-ink">{fullName}</span>
            <ChevronsUpDown size={14} className="shrink-0 text-ink-faint" aria-hidden />
          </DropdownMenuTrigger>
          <DropdownMenuContent side="top" align="start" className={menuBox}>
            <DropdownMenuLabel className="max-w-64 break-all px-3 text-xs font-normal text-ink-soft">{user?.email}</DropdownMenuLabel>
            <DropdownMenuSeparator className="bg-line" />
            <DropdownMenuItem className={menuItem} onSelect={() => navigate("/settings?tab=account")}><User size={16} aria-hidden /> Mon compte</DropdownMenuItem>
            <DropdownMenuItem className={menuItem} onSelect={() => navigate("/settings?tab=workspace")}><Building size={16} aria-hidden /> Espace de travail</DropdownMenuItem>
            <DropdownMenuItem className={menuItem} onSelect={() => navigate("/settings?tab=security")}><Shield size={16} aria-hidden /> Sécurité</DropdownMenuItem>
            <DropdownMenuSeparator className="bg-line" />
            <DropdownMenuItem className={menuItem} onSelect={signOut}><LogOut size={16} aria-hidden /> Se déconnecter</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </aside>
  );
};

export default AppSidebar;
