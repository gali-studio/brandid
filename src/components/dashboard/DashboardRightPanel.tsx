import { useNavigate } from "react-router-dom";
import { Users, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import ExpiringAssetsPanel from "./ExpiringAssetsPanel";

const members = [
  { initials: "JD", color: "hsl(var(--primary))" },
  { initials: "ML", color: "#7C3AED" },
  { initials: "SR", color: "#0891B2" },
  { initials: "AK", color: "#EC4899" },
];

const DashboardRightPanel = () => {
  const navigate = useNavigate();

  return (
    <aside className="w-[260px] shrink-0 border-l border-border bg-card overflow-y-auto px-3.5 py-4 hidden lg:block">
      {/* Expiring assets */}
      <ExpiringAssetsPanel />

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
