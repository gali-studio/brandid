import { useNavigate } from "react-router-dom";
import { AlertTriangle, Users, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

interface UrgentProject {
  name: string;
  slug: string;
  score: number;
  color: string;
}

const urgentProjects: UrgentProject[] = [
  { name: "FinanceApp", slug: "financeapp", score: 34, color: "#8B5CF6" },
  { name: "EcoVert", slug: "ecovert", score: 12, color: "#22C55E" },
];

const members = [
  { initials: "JD", color: "hsl(var(--primary))" },
  { initials: "ML", color: "#7C3AED" },
  { initials: "SR", color: "#0891B2" },
  { initials: "AK", color: "#EC4899" },
];

const DashboardRightPanel = () => {
  const navigate = useNavigate();

  return (
    <aside className="w-[260px] shrink-0 border-l border-border bg-card overflow-y-auto px-3.5 py-4">
      {/* Urgent actions */}
      <div className="mb-6">
        <div className="flex items-center gap-1.5 mb-3">
          <AlertTriangle className="h-3.5 w-3.5 text-warning" />
          <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Actions urgentes
          </span>
        </div>
        <div className="space-y-2">
          {urgentProjects.map((p) => (
            <button
              key={p.slug}
              onClick={() => navigate(`/brand/${p.slug}`)}
              className="flex w-full items-center gap-2.5 rounded-lg border border-border p-2.5 hover:border-primary/30 hover:shadow-sm transition-all"
            >
              <div
                className="h-8 w-8 rounded-lg flex items-center justify-center text-[11px] font-bold shrink-0"
                style={{ backgroundColor: p.color + "22", color: p.color }}
              >
                {p.name.charAt(0)}
              </div>
              <div className="flex-1 text-left">
                <p className="text-[12px] font-medium text-foreground">{p.name}</p>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <div className="h-1 flex-1 rounded-full bg-border overflow-hidden">
                    <div
                      className="h-full rounded-full bg-destructive"
                      style={{ width: `${p.score}%` }}
                    />
                  </div>
                  <span className="text-[10px] font-medium text-destructive">{p.score}%</span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Members */}
      <div>
        <div className="flex items-center gap-1.5 mb-3">
          <Users className="h-3.5 w-3.5 text-muted-foreground" />
          <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Membres
          </span>
        </div>
        <div className="flex flex-wrap gap-2 mb-3">
          {members.map((m, i) => (
            <div
              key={i}
              className="flex h-8 w-8 items-center justify-center rounded-full text-[10px] font-bold text-white"
              style={{ backgroundColor: m.color }}
            >
              {m.initials}
            </div>
          ))}
        </div>
        <Button
          variant="outline"
          onClick={() => navigate("/settings?tab=members")}
          className="w-full h-8 gap-1.5 text-[12px] font-medium"
        >
          <Plus className="h-3 w-3" />
          Inviter
        </Button>
      </div>
    </aside>
  );
};

export default DashboardRightPanel;
