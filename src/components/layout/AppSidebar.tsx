import { Link, useLocation } from "react-router-dom";
import { Archive, BadgeCheck, BookOpen, CalendarClock, Search, Send, type LucideIcon } from "lucide-react";
import Logo from "@/components/brand/Logo";
import { useUser } from "@/hooks/useUser";
import { useBrandNav } from "@/hooks/useBrandNav";
import { BRAND_VIEWS, toView, viewCounts, viewPath, type BrandView } from "@/lib/brandViews";
import AccountMenu from "./AccountMenu";
import BellLink from "./BellLink";
import HelpMenu from "./HelpMenu";
import { cn } from "@/lib/utils";

const VIEW_ICON: Record<BrandView, LucideIcon> = {
  toutes: BookOpen,
  revue: Send,
  publiees: BadgeCheck,
  renouveler: CalendarClock,
  archives: Archive,
};

const RECENT = 5;
/** Raccourci affiché selon le clavier réel. */
const SHORTCUT = /Mac|iPhone|iPad/.test(navigator.platform) ? "⌘K" : "Ctrl K";
export const openSearch = () => window.dispatchEvent(new CustomEvent("brandid:open-cmdk"));

const NavRow = ({ to, active, icon, label, count }: { to: string; active: boolean; icon: React.ReactNode; label: string; count?: number }) => (
  <Link
    to={to}
    aria-current={active ? "page" : undefined}
    className={cn(
      "relative flex min-h-11 w-full items-center gap-3 rounded-pill px-3 text-sm transition-colors md:min-h-9",
      active
        ? "bg-inset font-semibold text-ink before:absolute before:left-0 before:h-5 before:w-0.5 before:rounded-full before:bg-repere"
        : "text-ink-soft hover:bg-line-soft hover:text-ink",
    )}
  >
    {icon}
    <span className="min-w-0 flex-1 truncate">{label}</span>
    {count !== undefined && <span className="text-xs tabular-nums text-ink-faint">{count}</span>}
  </Link>
);

/** Menu principal : l'agence, la recherche, les marques, l'aide. Une destination n'y figure qu'une fois. */
const AppSidebar = () => {
  const { pathname, search } = useLocation();
  const { workspace } = useUser();
  const { brands, reviewing, licences } = useBrandNav(workspace?.id);

  const counts = viewCounts(brands, { reviewing, licences });
  const current = pathname === "/dashboard" ? toView(new URLSearchParams(search).get("vue")) : null;
  // Une vue vide n'encombre pas le menu, sauf si l'on s'y trouve.
  const views = BRAND_VIEWS.filter((v) => v.id === "toutes" || counts[v.id] > 0 || current === v.id);
  const recent = brands.filter((b) => b.status !== "archived").slice(0, RECENT);

  return (
    <aside className="flex h-full w-full flex-col bg-white">
      <div className="flex items-center gap-1 px-2 pb-2 pt-3 max-md:pr-14">
        <AccountMenu />
        <div className="hidden md:block"><BellLink /></div>
      </div>
      <div className="px-3 pb-3">
        <button
          type="button"
          onClick={openSearch}
          data-tour="recherche"
          className="flex min-h-11 w-full items-center gap-3 rounded-lg bg-inset px-3 text-sm text-ink-soft transition-colors hover:text-ink md:min-h-9"
        >
          <Search size={16} aria-hidden />
          <span className="flex-1 text-left">Rechercher</span>
          <kbd className="hidden text-xs text-ink-faint md:inline">{SHORTCUT}</kbd>
        </button>
      </div>

      <nav aria-label="Menu principal" className="flex-1 overflow-y-auto border-t border-line px-3 py-3">
        {views.map((v) => {
          const Icon = VIEW_ICON[v.id];
          return <NavRow key={v.id} to={viewPath(v.id)} active={current === v.id} icon={<Icon size={16} aria-hidden />} label={v.label} count={brands.length ? counts[v.id] : undefined} />;
        })}
        {recent.length > 0 && (
          <>
            <p className="mb-1 mt-4 border-t border-line px-3 pt-4 text-xs font-semibold text-ink-soft">Récentes</p>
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
      </nav>

      <div className="flex items-center justify-between border-t border-line py-2 pl-5 pr-2">
        <Logo to="/dashboard" />
        <HelpMenu />
      </div>
    </aside>
  );
};

export default AppSidebar;
