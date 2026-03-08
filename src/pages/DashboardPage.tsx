import { useNavigate } from "react-router-dom";
import TopBar from "@/components/shared/TopBar";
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

  return (
    <div className="min-h-screen bg-background">
      <TopBar />
      <main className="mx-auto max-w-7xl px-4 py-8 lg:px-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-8 animate-slideUp">
          <div>
            <h1 className="font-display text-2xl font-bold text-foreground">Dashboard</h1>
            <p className="text-sm text-muted-foreground">Gérez toutes vos identités de marque</p>
          </div>
          <Button variant="premium" onClick={() => navigate("/brand/new")} className="gap-2">
            <Plus className="h-4 w-4" />
            Nouvelle marque
          </Button>
        </div>

        {/* Metrics */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-8">
          <MetricCard icon={FolderOpen} label="Projets" value={6} change="+2 ce mois" />
          <MetricCard icon={Eye} label="Vues totales" value="1.2k" change="+18%" />
          <MetricCard icon={TrendingUp} label="Score moyen" value="61%" />
          <MetricCard icon={Users} label="Membres" value={4} />
        </div>

        {/* Content */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          {/* Projects Grid */}
          <div className="lg:col-span-2">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold text-foreground">Projets</h2>
              <span className="text-xs text-muted-foreground">{mockProjects.length} projets</span>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {mockProjects.map((p, i) => (
                <div key={p.id} style={{ animationDelay: `${i * 60}ms` }}>
                  <ProjectCard project={p} />
                </div>
              ))}
            </div>
          </div>

          {/* Activity */}
          <div className="lg:col-span-1">
            <div className="rounded-xl border border-border bg-card p-5 sticky top-20">
              <ActivityFeed />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default DashboardPage;
