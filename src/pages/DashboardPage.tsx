import { useState } from "react";
import { useNavigate } from "react-router-dom";
import TopBar from "@/components/shared/TopBar";
import DashboardSidebar from "@/components/dashboard/DashboardSidebar";
import DashboardRightPanel from "@/components/dashboard/DashboardRightPanel";
import UpgradeModal from "@/components/dashboard/UpgradeModal";
import ProjectCard, { type Project } from "@/components/dashboard/ProjectCard";
import MetricCard from "@/components/dashboard/MetricCard";
import ActivityFeed from "@/components/dashboard/ActivityFeed";
import { Button } from "@/components/ui/button";
import { Plus, FolderOpen, Eye, TrendingUp, Users } from "lucide-react";

const mockProjects: Project[] = [
  { id: "1", name: "Acme Corp", slug: "acme-corp", status: "published", score: 92, updatedAt: "Il y a 2h", color: "#E8A838" },
  { id: "2", name: "StartupX", slug: "startupx", status: "review", score: 67, updatedAt: "Il y a 5h", color: "#3B82F6" },
  { id: "3", name: "TechBrand", slug: "techbrand", status: "approved", score: 85, updatedAt: "Hier", color: "#10B981" },
  { id: "4", name: "FinanceApp", slug: "financeapp", status: "draft", score: 34, updatedAt: "Il y a 2j", color: "#8B5CF6" },
  { id: "5", name: "EcoVert", slug: "ecovert", status: "draft", score: 12, updatedAt: "Il y a 3j", color: "#22C55E" },
  { id: "6", name: "Luxuria", slug: "luxuria", status: "review", score: 78, updatedAt: "Il y a 4j", color: "#EC4899" },
];

const DashboardPage = () => {
  const navigate = useNavigate();
  const [upgradeOpen, setUpgradeOpen] = useState(false);

  return (
    <div className="flex h-screen flex-col bg-background overflow-hidden">
      <TopBar />

      <div className="flex flex-1 overflow-hidden">
        {/* Left sidebar */}
        <DashboardSidebar onUpgrade={() => setUpgradeOpen(true)} />

        {/* Center content */}
        <main className="flex-1 overflow-y-auto p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6 animate-slideUp">
            <div>
              <h1 className="text-[22px] font-bold text-foreground" style={{ letterSpacing: "-0.01em" }}>
                Dashboard
              </h1>
              <p className="text-[13px] text-muted-foreground">Gérez toutes vos identités de marque</p>
            </div>
            <Button
              onClick={() => navigate("/brand/new")}
              className="h-9 gap-1.5 rounded-lg bg-primary px-4 text-[13px] font-semibold text-primary-foreground hover:bg-primary/90"
            >
              <Plus className="h-4 w-4" />
              Nouvelle marque
            </Button>
          </div>

          {/* Metrics */}
          <div className="grid grid-cols-4 gap-4 mb-6">
            <MetricCard icon={FolderOpen} label="Projets" value={6} change="+2 ce mois" />
            <MetricCard icon={Eye} label="Vues totales" value="1.2k" change="+18%" />
            <MetricCard icon={TrendingUp} label="Score moyen" value="61%" />
            <MetricCard icon={Users} label="Membres" value={4} />
          </div>

          {/* Projects grid */}
          <div className="mb-6">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-[15px] font-semibold text-foreground">Projets</h2>
              <span className="text-[11px] text-muted-foreground">{mockProjects.length} projets</span>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {mockProjects.map((p, i) => (
                <div key={p.id} className="animate-slideUp" style={{ animationDelay: `${i * 60}ms` }}>
                  <ProjectCard project={p} />
                </div>
              ))}
            </div>
          </div>

          {/* Activity */}
          <div className="rounded-xl border border-border bg-card p-5">
            <ActivityFeed />
          </div>
        </main>

        {/* Right panel */}
        <DashboardRightPanel />
      </div>

      <UpgradeModal open={upgradeOpen} onClose={() => setUpgradeOpen(false)} />
    </div>
  );
};

export default DashboardPage;
