import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import TopBar from "@/components/shared/TopBar";
import DashboardSidebar from "@/components/dashboard/DashboardSidebar";
import DashboardRightPanel from "@/components/dashboard/DashboardRightPanel";
import UpgradeModal from "@/components/dashboard/UpgradeModal";
import ShareModal from "@/components/dashboard/ShareModal";
import DeleteModal from "@/components/dashboard/DeleteModal";
import OnboardingModal from "@/components/OnboardingModal";
import ProjectCard, { type Project } from "@/components/dashboard/ProjectCard";
import MetricCard from "@/components/dashboard/MetricCard";
import ActivityFeed from "@/components/dashboard/ActivityFeed";
import { Button } from "@/components/ui/button";
import { Plus, FolderOpen, TrendingUp, CheckCircle, MessageCircle, Users, Lock } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useUser } from "@/hooks/useUser";
import { usePageMeta } from "@/hooks/usePageMeta";
import { useT } from "@/lib/i18n/LanguageContext";

const DashboardPage = () => {
  const t = useT("dashboard");
  usePageMeta({ title: t("title"), robots: "noindex, nofollow" });
  const navigate = useNavigate();
  const { user, workspace, subscription } = useUser();
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const [shareProject, setShareProject] = useState<Project | null>(null);
  const [deleteProject, setDeleteProject] = useState<Project | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [showMobileMembers, setShowMobileMembers] = useState(false);

  useEffect(() => {
    if (!user) return;
    const done = localStorage.getItem("brandid_onboarding_done");
    if (done) return;
    const createdAt = new Date(user.created_at || 0).getTime();
    if (Date.now() - createdAt < 120000) {
      setShowOnboarding(true);
    }
  }, [user]);

  const fetchProjects = useCallback(async () => {
    if (!workspace) return;
    const { data } = await supabase
      .from("brand_books")
      .select("*")
      .eq("workspace_id", workspace.id)
      .order("updated_at", { ascending: false });

    if (data) {
      setProjects(data.map((d: any) => ({
        id: d.id,
        name: d.name,
        slug: d.slug,
        primary_color: d.primary_color,
        status: d.status,
        score: d.score,
        sector: d.sector,
        country: d.country,
        description: d.description,
        chapters_count: d.chapters_count,
        assets_count: d.assets_count,
        members_count: d.members_count,
        unresolved_comments: d.unresolved_comments,
        share_token: d.share_token,
        updated_at: d.updated_at,
        tags: Array.isArray(d.tags) ? d.tags : [],
        workspace_id: d.workspace_id,
      })));
    }
    setLoading(false);
  }, [workspace]);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  const activeCount = projects.length;
  const publishedCount = projects.filter((p) => p.status === "published").length;
  const avgScore = projects.length
    ? Math.round(projects.reduce((s, p) => s + p.score, 0) / projects.length)
    : 0;
  const unresolvedTotal = projects.reduce((s, p) => s + p.unresolved_comments, 0);

  return (
    <div className="flex h-screen flex-col bg-[#EDEDEC] overflow-hidden">
      <TopBar />

      <div className="flex flex-1 overflow-hidden">
        <DashboardSidebar onUpgrade={() => setUpgradeOpen(true)} />

        <main className="flex-1 overflow-y-auto px-4 py-4 md:px-6 md:py-5 bg-[#EDEDEC]">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 animate-slideUp">
            <div>
              <h1 className="text-[20px] sm:text-[22px] font-bold text-foreground" style={{ letterSpacing: "-0.01em" }}>
                {t("title")}
              </h1>
              <p className="text-[12px] sm:text-[13px] text-muted-foreground">{t("subtitle")}</p>
            </div>
            <div className="flex items-center gap-2">
              {/* Mobile members toggle */}
              <Button
                variant="outline"
                size="icon"
                className="h-9 w-9 lg:hidden"
                onClick={() => setShowMobileMembers(!showMobileMembers)}
              >
                <Users className="h-4 w-4" />
              </Button>
              {(() => {
                const isStarter = (subscription?.plan ?? "starter") === "starter";
                const blocked = isStarter && projects.length >= 2;
                return (
                  <Button
                    onClick={() => (blocked ? setUpgradeOpen(true) : navigate("/brand/new"))}
                    className="gap-1.5 px-5 flex-1 sm:flex-initial"
                  >
                    {blocked ? <Lock className="h-3.5 w-3.5" /> : <Plus className="h-4 w-4" />}
                    {t("new_brand")}
                    {blocked && (
                      <span className="ml-1 inline-flex items-center rounded-full bg-white/20 px-1.5 py-0.5 text-[9px] font-bold uppercase">
                        Pro
                      </span>
                    )}
                  </Button>
                );
              })()}
            </div>
          </div>

          {/* Mobile members panel */}
          {showMobileMembers && (
            <div className="lg:hidden mb-4 rounded-[20px] bg-white p-4 animate-slideUp">
              <DashboardRightPanel inline />
            </div>
          )}

          {/* Metrics */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3 mb-5">
            <MetricCard icon={FolderOpen} label={t("active_projects")} value={activeCount} href="/dashboard" />
            <MetricCard icon={TrendingUp} label={t("avg_score")} value={`${avgScore}%`} href="/dashboard" />
            <MetricCard icon={CheckCircle} label={t("published")} value={publishedCount} href="/dashboard" />
            <MetricCard icon={MessageCircle} label={t("comments")} value={unresolvedTotal} href="/dashboard" />
          </div>

          {/* Projects grid */}
          <div className="mb-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-[15px] font-semibold text-foreground">{t("projects")}</h2>
              <span className="text-[11px] text-muted-foreground">{projects.length} {t("projects_count")}</span>
            </div>
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="h-[180px] rounded-[14px] bg-surface-container-low animate-pulse"
                  />
                ))}
              </div>
            ) : projects.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <FolderOpen className="h-10 w-10 text-muted-foreground/40 mb-3" />
                <p className="text-[14px] font-medium text-foreground mb-1">{t("no_projects")}</p>
                <p className="text-[12px] text-muted-foreground mb-4">{t("no_projects_sub")}</p>
                <Button
                  onClick={() => navigate("/brand/new")}
                  size="sm"
                  className="gap-1.5 px-5"
                >
                  <Plus className="h-3.5 w-3.5" /> {t("new_project")}
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                {projects.map((p, i) => (
                  <div key={p.id} style={{ animationDelay: `${i * 60}ms` }}>
                    <ProjectCard
                      project={p}
                      onShare={setShareProject}
                      onDelete={setDeleteProject}
                      onDuplicated={fetchProjects}
                      onRenamed={fetchProjects}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Activity */}
          <div className="rounded-2xl bg-white p-5 sm:p-6">
            <ActivityFeed />
          </div>
        </main>

        <DashboardRightPanel />
      </div>

      <UpgradeModal open={upgradeOpen} onClose={() => setUpgradeOpen(false)} />
      <ShareModal project={shareProject} onClose={() => setShareProject(null)} onPublished={fetchProjects} />
      <DeleteModal project={deleteProject} onClose={() => setDeleteProject(null)} onDeleted={fetchProjects} />
      <OnboardingModal open={showOnboarding} onClose={() => setShowOnboarding(false)} />
    </div>
  );
};

export default DashboardPage;
