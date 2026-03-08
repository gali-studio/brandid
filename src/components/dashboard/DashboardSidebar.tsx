import { useLocation, useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import { LayoutDashboard, Gem, Settings, Clock, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

interface RecentProject {
  name: string;
  slug: string;
  color: string;
}

const navItems = [
  { icon: LayoutDashboard, label: "Dashboard", href: "/dashboard" },
  { icon: Gem, label: "Projets", href: "/brand" },
  { icon: Settings, label: "Paramètres", href: "/settings" },
];

const recentProjects: RecentProject[] = [
  { name: "Acme Corp", slug: "acme-corp", color: "#E8A838" },
  { name: "StartupX", slug: "startupx", color: "#3B82F6" },
  { name: "TechBrand", slug: "techbrand", color: "#10B981" },
];

interface DashboardSidebarProps {
  onUpgrade?: () => void;
}

const DashboardSidebar = ({ onUpgrade }: DashboardSidebarProps) => {
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <aside className="hidden md:flex w-[240px] shrink-0 flex-col border-r border-border bg-card overflow-y-auto">
      {/* Nav */}
      <div className="p-2 space-y-0.5">
        {navItems.map((item) => {
          const active = location.pathname === item.href || location.pathname.startsWith(item.href + "/");
          return (
            <button
              key={item.href}
              onClick={() => navigate(item.href)}
              className={cn(
                "flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-medium transition-colors",
                active
                  ? "bg-secondary text-foreground"
                  : "text-muted-foreground hover:bg-secondary/50 hover:text-foreground"
              )}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Recents */}
      <div className="mt-4 px-3">
        <div className="flex items-center gap-1.5 mb-2">
          <Clock className="h-3 w-3 text-muted-foreground" />
          <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Récents
          </span>
        </div>
        <div className="space-y-0.5">
          {recentProjects.map((p) => (
            <button
              key={p.slug}
              onClick={() => navigate(`/brand/${p.slug}`)}
              className="flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-[12px] text-foreground hover:bg-secondary/50 transition-colors"
            >
              <div
                className="h-5 w-5 rounded flex items-center justify-center text-[9px] font-bold shrink-0"
                style={{ backgroundColor: p.color + "22", color: p.color }}
              >
                {p.name.charAt(0)}
              </div>
              <span className="truncate">{p.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Plan card */}
      <div className="m-3 rounded-xl border border-border bg-secondary/30 p-3">
        <div className="flex items-center gap-1.5 mb-2">
          <span className="text-[11px] font-semibold text-foreground">Plan Free</span>
        </div>
        <div className="mb-2">
          <div className="flex items-center justify-between text-[10px] text-muted-foreground mb-1">
            <span>2 / 3 projets</span>
            <span>67%</span>
          </div>
          <div className="h-1.5 rounded-full bg-border overflow-hidden">
            <div className="h-full rounded-full bg-primary" style={{ width: "67%" }} />
          </div>
        </div>
        <Button
          onClick={onUpgrade}
          className="w-full h-7 gap-1 rounded-md bg-foreground text-[11px] font-semibold text-background hover:bg-foreground/90"
        >
          <Sparkles className="h-3 w-3" />
          Passer au Pro
        </Button>
      </div>
    </aside>
  );
};

export default DashboardSidebar;
