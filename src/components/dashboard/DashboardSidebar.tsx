import { useLocation, useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import { LayoutDashboard, Settings, Clock, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n/LanguageContext";
import { useUser } from "@/hooks/useUser";
import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";

interface RecentProject {
  name: string;
  slug: string;
  primary_color: string;
}

interface DashboardSidebarProps {
  onUpgrade?: () => void;
}

const DashboardSidebar = ({ onUpgrade }: DashboardSidebarProps) => {
  const location = useLocation();
  const navigate = useNavigate();
  const t = useT("dashboard");
  const tNav = useT("nav");
  const tSettings = useT("settings");
  const { workspace, subscription } = useUser();
  const [recentProjects, setRecentProjects] = useState<RecentProject[]>([]);

  const navItems = [
    { icon: LayoutDashboard, label: tNav("dashboard"), href: "/dashboard" },
    { icon: Settings, label: tNav("settings"), href: "/settings" },
  ];

  const fetchRecent = useCallback(async () => {
    if (!workspace) return;
    const { data } = await supabase
      .from("brand_books")
      .select("name, slug, primary_color")
      .eq("workspace_id", workspace.id)
      .order("updated_at", { ascending: false })
      .limit(4);
    if (data) setRecentProjects(data);
  }, [workspace]);

  useEffect(() => {
    fetchRecent();
  }, [fetchRecent]);

  const projectCount = recentProjects.length;
  const maxProjects = subscription?.max_projects ?? 5;
  const pct = Math.min(100, Math.round((projectCount / maxProjects) * 100));
  const planName = subscription?.plan
    ? subscription.plan.charAt(0).toUpperCase() + subscription.plan.slice(1)
    : "Starter";

  return (
    <aside className="hidden md:flex w-[240px] shrink-0 flex-col bg-background overflow-y-auto p-3">
      {/* Nav — pill items on transparent bg */}
      <div className="p-1 space-y-1">
        {navItems.map((item) => {
          const active = location.pathname === item.href || location.pathname.startsWith(item.href + "/");
          return (
            <button
              key={item.href}
              onClick={() => navigate(item.href)}
              className={cn(
                "flex w-full items-center gap-2.5 rounded-full px-3 py-2 text-[13px] font-medium transition-colors",
                active
                  ? "bg-black/[0.05] text-foreground"
                  : "text-[#6B6967] hover:bg-black/[0.03] hover:text-foreground"
              )}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Recents */}
      {recentProjects.length > 0 && (
        <div className="mt-4 px-3">
          <div className="flex items-center gap-1.5 mb-2">
            <Clock className="h-3 w-3 text-muted-foreground" />
            <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              {t("recent")}
            </span>
          </div>
          <div className="space-y-0.5">
            {recentProjects.map((p) => (
              <button
                key={p.slug}
                onClick={() => navigate(`/brand/${p.slug}`)}
                className="flex w-full items-center gap-2.5 rounded-[14px] px-2 py-1.5 text-[12px] text-foreground hover:bg-surface-container-high transition-colors"
              >
                <div
                  className="h-5 w-5 rounded flex items-center justify-center text-[9px] font-bold shrink-0"
                  style={{ backgroundColor: p.primary_color + "22", color: p.primary_color }}
                >
                  {p.name.charAt(0)}
                </div>
                <span className="truncate">{p.name}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Spacer */}
      <div className="flex-1" />

      {/* Plan card — floating white card */}
      <div className="m-1 rounded-[20px] bg-white p-4">
        <div className="flex items-center gap-1.5 mb-2">
          <span className="text-[11px] font-semibold text-foreground">
            {tSettings("plan_label")} {planName}
          </span>
        </div>
        <div className="mb-2">
          <div className="flex items-center justify-between text-[10px] text-muted-foreground mb-1">
            <span>{projectCount} / {maxProjects} {t("projects_count")}</span>
            <span>{pct}%</span>
          </div>
          <div className="h-1.5 rounded-full bg-surface-container-high overflow-hidden">
            <div className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
          </div>
        </div>
        {(!subscription || subscription.plan === "starter") && (
          <Button
            onClick={onUpgrade}
            className="w-full h-8 gap-1 rounded-full bg-foreground text-[11px] font-semibold text-background hover:opacity-85"
          >
            <Sparkles className="h-3 w-3" />
            {tSettings("upgrade_pro")}
          </Button>
        )}
      </div>
    </aside>
  );
};

export default DashboardSidebar;
