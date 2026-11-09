import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  BarChart2,
  TrendingUp,
  BookOpen,
  FolderOpen,
  FileText,
  Users,
  Image as ImageIcon,
  Settings,
  HelpCircle,
  MessageCircle,
  LogOut,
  type LucideIcon,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useUser } from "@/hooks/useUser";
import { FEATURES } from "@/config/features";

type NavItem = {
  icon: LucideIcon;
  label: string;
  to: string;
  badge?: string | number;
};

type NavGroup = {
  label: string;
  items: NavItem[];
};

const GROUPS: NavGroup[] = [
  {
    label: "Vue d'ensemble",
    items: [
      { icon: LayoutDashboard, label: "Dashboard", to: "/dashboard" },
      ...(FEATURES.analytics ? [{ icon: BarChart2, label: "Analytics", to: "/dashboard/analytics" }] : []),
      ...(FEATURES.performance ? [{ icon: TrendingUp, label: "Performances", to: "/dashboard/performance" }] : []),
    ],
  },
  {
    label: "Projets",
    items: [
      { icon: BookOpen, label: "Brand Books", to: "/dashboard" },
      { icon: FolderOpen, label: "Templates", to: "/templates" },
      { icon: FileText, label: "Changelog", to: "/changelog" },
    ],
  },
  {
    label: "Workspace",
    items: [
      { icon: Users, label: "Membres", to: "/settings/members" },
      { icon: ImageIcon, label: "Assets Hub", to: "/assets" },
      { icon: Settings, label: "Paramètres", to: "/settings" },
    ],
  },
  {
    label: "Aide",
    items: [
      { icon: HelpCircle, label: "Documentation", to: "/documentation" },
      { icon: MessageCircle, label: "Support", to: "/aide" },
    ],
  },
];

const AppSidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, workspace, subscription } = useUser();
  const [brandBooksCount, setBrandBooksCount] = useState(0);

  useEffect(() => {
    if (!workspace?.id) return;
    let cancelled = false;
    supabase
      .from("brand_books")
      .select("id", { count: "exact", head: true })
      .eq("workspace_id", workspace.id)
      .then(({ count }) => {
        if (!cancelled) setBrandBooksCount(count ?? 0);
      });
    return () => {
      cancelled = true;
    };
  }, [workspace?.id]);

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

  const isActive = (to: string) => {
    if (to === "/dashboard") return location.pathname === "/dashboard";
    return location.pathname === to || location.pathname.startsWith(to + "/");
  };

  return (
    <aside className="w-60 flex-shrink-0 h-full sticky top-0 bg-white border-r border-[rgba(0,0,0,0.06)] flex flex-col">
      {/* Header */}
      <div className="px-5 pt-5 pb-4">
        <div className="text-base font-bold text-[#1A1A18] tracking-tight">brandid</div>
        <div className="text-xs text-[#9E9A97] truncate mt-0.5">{workspace?.name ?? "Workspace"}</div>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto px-3 pb-2">
        {GROUPS.map((group) => (
          <div key={group.label}>
            <div className="text-[10px] font-semibold uppercase tracking-[0.1em] text-[#9E9A97] px-3 mt-5 mb-1.5">
              {group.label}
            </div>
            {group.items.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.to);
              return (
                <button
                  key={item.label + item.to}
                  onClick={() => navigate(item.to)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm cursor-pointer transition-all ${
                    active
                      ? "bg-[rgba(255,102,0,0.08)] text-[#FF6600] font-medium"
                      : "text-[#6B6967] hover:bg-[rgba(0,0,0,0.04)] hover:text-[#1A1A18]"
                  }`}
                >
                  <Icon size={16} />
                  <span className="truncate">{item.label}</span>
                  {item.badge !== undefined && (
                    <span className="bg-[rgba(0,0,0,0.06)] text-[#9E9A97] rounded-full text-[10px] font-semibold px-2 py-0.5 ml-auto">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="mt-auto px-4 pb-4">
        <div className="bg-[#F5F4F2] rounded-2xl p-3 mb-4">
          <div className="flex justify-between items-start">
            <div>
              <div className="text-[10px] uppercase tracking-wide text-[#9E9A97]">Plan</div>
              <div className="text-sm font-semibold text-[#1A1A18]">{planLabel}</div>
            </div>
            <span className="text-[10px] text-[#6B6967]">
              {brandBooksCount}/{limit}
            </span>
          </div>
          <div className="h-1.5 bg-[rgba(0,0,0,0.06)] rounded-full mt-2 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#FF6600] to-[#FF8C00] rounded-full transition-all"
              style={{ width: `${fillPct}%` }}
            />
          </div>
          {isFree && (
            <button
              onClick={() => navigate("/pricing")}
              className="text-[10px] text-[#FF6600] font-medium mt-2 cursor-pointer hover:underline"
            >
              Passer au Pro →
            </button>
          )}
        </div>

        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-[#FF6600] text-white text-xs font-bold flex items-center justify-center flex-shrink-0">
            {initial}
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-sm font-medium text-[#1A1A18] truncate">{fullName}</div>
            <div className="text-xs text-[#9E9A97] truncate max-w-[120px]">{user?.email}</div>
          </div>
          <button
            onClick={handleLogout}
            className="text-[#9E9A97] hover:text-[#1A1A18] cursor-pointer ml-auto"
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
