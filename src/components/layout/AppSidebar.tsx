import Logo from "@/components/brand/Logo";
import { useEffect, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import {
  BarChart2,
  TrendingUp,
  BookOpen,
  Bell,
  Users,
  Settings,
  HelpCircle,
  FileText,
  ExternalLink,
  KeyRound,
  LogOut,
  type LucideIcon,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useUser } from "@/hooks/useUser";
import { useIsAdmin } from "@/hooks/useIsAdmin";
import { FEATURES } from "@/config/features";

type NavItem = {
  icon: LucideIcon;
  label: string;
  to: string;
  /** Page publique du site : ouverte dans un nouvel onglet pour ne pas quitter l'application. */
  external?: boolean;
};

type NavGroup = {
  label: string;
  items: NavItem[];
};

const GROUPS: NavGroup[] = [
  {
    label: "Espace de travail",
    items: [
      { icon: BookOpen, label: "Mes marques", to: "/dashboard" },
      ...(FEATURES.analytics ? [{ icon: BarChart2, label: "Analytics", to: "/dashboard/analytics" }] : []),
      ...(FEATURES.performance ? [{ icon: TrendingUp, label: "Performances", to: "/dashboard/performance" }] : []),
      { icon: Bell, label: "Notifications", to: "/notifications" },
      ...(FEATURES.editorInvites ? [{ icon: Users, label: "Membres", to: "/settings?tab=members" }] : []),
      { icon: Settings, label: "Paramètres", to: "/settings" },
    ],
  },
];

const HELP: NavGroup = {
  label: "Aide",
  items: [
    { icon: HelpCircle, label: "Centre d'aide", to: "/aide", external: true },
    { icon: FileText, label: "Documentation", to: "/documentation", external: true },
  ],
};

const AppSidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, workspace, subscription } = useUser();
  const isAdmin = useIsAdmin(user?.id);
  const [brandBooksCount, setBrandBooksCount] = useState(0);
  const [recent, setRecent] = useState<{ slug: string; name: string; primary_color: string }[]>([]);

  useEffect(() => {
    if (!workspace?.id) return;
    let cancelled = false;
    supabase
      .from("brand_books")
      .select("slug, name, primary_color", { count: "exact" })
      .eq("workspace_id", workspace.id)
      .neq("status", "archived")
      .order("updated_at", { ascending: false })
      .limit(5)
      .then(({ data, count }) => {
        if (cancelled) return;
        setBrandBooksCount(count ?? 0);
        setRecent(data ?? []);
      });
    return () => {
      cancelled = true;
    };
  }, [workspace?.id, location.pathname]);

  const limit = subscription?.max_projects ?? 2;
  const planLabel = subscription?.plan ? subscription.plan.charAt(0).toUpperCase() + subscription.plan.slice(1) : "Starter";
  const isFree = !subscription || subscription.plan === "starter";
  const fillPct = Math.min(100, Math.round((brandBooksCount / Math.max(1, limit)) * 100));

  const fullName = (user?.user_metadata?.full_name as string) || user?.email?.split("@")[0] || "Utilisateur";
  const initial = fullName.charAt(0).toUpperCase();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/login");
  };

  const isActive = (to: string) => location.pathname === to;

  const renderItem = (item: NavItem) => {
    const Icon = item.icon;
    const active = !item.external && isActive(item.to);
    const className = `w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm cursor-pointer transition-all ${
      active
        ? "relative bg-inset text-ink font-semibold before:absolute before:left-0 before:h-5 before:w-0.5 before:rounded-full before:bg-brand"
        : "text-ink-soft hover:bg-line-soft hover:text-ink"
    }`;
    return (
      <Link
        key={item.label}
        to={item.to}
        className={className}
        aria-current={active ? "page" : undefined}
        {...(item.external ? { target: "_blank", rel: "noopener" } : {})}
      >
        <Icon size={16} />
        <span className="truncate">{item.label}</span>
        {item.external && <ExternalLink size={12} className="ml-auto text-ink-faint" aria-label="Nouvel onglet" />}
      </Link>
    );
  };

  const groupLabel = "text-label font-semibold uppercase tracking-[0.1em] text-ink-faint px-3 mt-5 mb-1.5";

  return (
    <aside className="w-60 flex-shrink-0 h-full sticky top-0 bg-white border-r border-line flex flex-col">
      {/* Header */}
      <div className="px-5 pt-5 pb-4">
        <Logo to="/dashboard" />
        <div className="text-xs text-ink-faint truncate mt-0.5">{workspace?.name ?? "Workspace"}</div>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto px-3 pb-2">
        {GROUPS.map((group) => (
          <div key={group.label}>
            <div className={groupLabel}>{group.label}</div>
            {group.items.map(renderItem)}
          </div>
        ))}

        {isAdmin && (
          <div>
            <div className={groupLabel}>Administration</div>
            {renderItem({ icon: KeyRound, label: "Accès bêta", to: "/admin" })}
          </div>
        )}

        {recent.length > 0 && (
          <div>
            <div className={groupLabel}>Récents</div>
            {recent.map((b) => (
              <Link
                key={b.slug}
                to={`/brand/${b.slug}`}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm text-ink-soft hover:bg-line-soft hover:text-ink transition-all"
              >
                <span className="h-4 w-4 rounded-sm flex-shrink-0" style={{ background: b.primary_color }} aria-hidden />
                <span className="truncate">{b.name}</span>
              </Link>
            ))}
          </div>
        )}

        <div data-tour="menu-aide">
          <div className={groupLabel}>{HELP.label}</div>
          {HELP.items.map(renderItem)}
        </div>
      </nav>

      {/* Footer */}
      <div className="mt-auto px-4 pb-4">
        {FEATURES.legacyBilling && (
        <div className="bg-inset rounded-2xl p-3 mb-4">
          <div className="flex justify-between items-start">
            <div>
              <div className="text-label uppercase tracking-wide text-ink-faint">Plan</div>
              <div className="text-sm font-semibold text-ink">{planLabel}</div>
            </div>
            <span className="text-xs text-ink-soft">
              {brandBooksCount}/{limit}
            </span>
          </div>
          <div className="h-1.5 bg-line rounded-full mt-2 overflow-hidden">
            <div
              className="h-full bg-brand rounded-full transition-all"
              style={{ width: `${fillPct}%` }}
            />
          </div>
          {isFree && (
            <button
              onClick={() => navigate("/pricing")}
              className="text-xs text-brand-ink font-medium mt-2 cursor-pointer hover:underline"
            >
              Passer au Pro →
            </button>
          )}
        </div>
        )}

        <div className="flex items-center gap-3 pt-3">
          <div className="w-8 h-8 rounded-full bg-ink text-white text-xs font-bold flex items-center justify-center flex-shrink-0">
            {initial}
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-sm font-medium text-ink truncate">{fullName}</div>
            <div className="text-xs text-ink-faint truncate max-w-[120px]">{user?.email}</div>
          </div>
          <button
            onClick={handleLogout}
            className="text-ink-faint hover:text-ink cursor-pointer ml-auto"
            aria-label="Se déconnecter"
          >
            <LogOut size={15} />
          </button>
        </div>
      </div>
    </aside>
  );
};

export default AppSidebar;
