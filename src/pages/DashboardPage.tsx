import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { BookOpen, TrendingUp, Link2, CheckCircle2, Plus } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useUser } from "@/hooks/useUser";
import { usePageMeta } from "@/hooks/usePageMeta";
import KpiCard from "@/components/dashboard/KpiCard";
import ActivityChart from "@/components/charts/ActivityChart";
import RecentProjectsTable from "@/components/dashboard/RecentProjectsTable";
import RecentActivity from "@/components/dashboard/RecentActivity";
import OnboardingModal from "@/components/OnboardingModal";
import { EmptyState } from "@/components/ui/EmptyState";

interface BB {
  id: string;
  name: string;
  slug: string;
  primary_color: string;
  status: string;
  score: number;
  sector: string | null;
  chapters_count: number;
  updated_at: string;
  created_at: string;
}

const DAY = 24 * 60 * 60 * 1000;

const trendPct = (current: number, previous: number): number | null => {
  if (previous === 0) return current > 0 ? 100 : null;
  return ((current - previous) / previous) * 100;
};

const scoreColor = (s: number) => (s >= 75 ? "#16a34a" : s >= 50 ? "#FF6600" : s >= 25 ? "#d97706" : "#dc2626");

const DashboardPage = () => {
  usePageMeta({ title: "Dashboard", robots: "noindex, nofollow" });
  const navigate = useNavigate();
  const { user, workspace } = useUser();
  const [projects, setProjects] = useState<BB[]>([]);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [shareLinks30, setShareLinks30] = useState({ current: 0, previous: 0 });
  const [validations, setValidations] = useState({ current: 0, previous: 0 });

  useEffect(() => {
    if (!user) return;
    const done = localStorage.getItem("brandid_onboarding_done");
    if (done) return;
    const createdAt = new Date(user.created_at || 0).getTime();
    if (Date.now() - createdAt < 120000) setShowOnboarding(true);
  }, [user]);

  const fetchAll = useCallback(async () => {
    if (!workspace) return;
    const { data: bbs } = await supabase
      .from("brand_books")
      .select("id, name, slug, primary_color, status, score, sector, chapters_count, updated_at, created_at")
      .eq("workspace_id", workspace.id)
      .order("updated_at", { ascending: false });

    setProjects(bbs ?? []);
    const ids = (bbs ?? []).map((b) => b.id);
    if (ids.length === 0) return;

    // Share links / sessions in last 30 days vs previous 30
    const now = Date.now();
    const d30 = new Date(now - 30 * DAY).toISOString();
    const d60 = new Date(now - 60 * DAY).toISOString();

    const [{ count: cur }, { count: prev }] = await Promise.all([
      supabase.from("access_sessions").select("id", { count: "exact", head: true }).in("brand_book_id", ids).gte("created_at", d30),
      supabase
        .from("access_sessions")
        .select("id", { count: "exact", head: true })
        .in("brand_book_id", ids)
        .gte("created_at", d60)
        .lt("created_at", d30),
    ]);
    setShareLinks30({ current: cur ?? 0, previous: prev ?? 0 });

    // Validated sections this month vs last month (from changelog)
    const startThis = new Date();
    startThis.setDate(1);
    startThis.setHours(0, 0, 0, 0);
    const startLast = new Date(startThis);
    startLast.setMonth(startLast.getMonth() - 1);

    const [{ count: curV }, { count: prevV }] = await Promise.all([
      supabase
        .from("brand_book_changelog")
        .select("id", { count: "exact", head: true })
        .in("brand_book_id", ids)
        .in("action", ["validated", "approved"])
        .gte("created_at", startThis.toISOString()),
      supabase
        .from("brand_book_changelog")
        .select("id", { count: "exact", head: true })
        .in("brand_book_id", ids)
        .in("action", ["validated", "approved"])
        .gte("created_at", startLast.toISOString())
        .lt("created_at", startThis.toISOString()),
    ]);
    setValidations({ current: curV ?? 0, previous: prevV ?? 0 });
  }, [workspace]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const activeProjects = projects.filter((p) => p.status !== "archived");
  const avgScore = activeProjects.length
    ? Math.round(activeProjects.reduce((s, p) => s + (p.score ?? 0), 0) / activeProjects.length)
    : 0;

  const projectsTrend = useMemo(() => {
    const startThis = new Date();
    startThis.setDate(1);
    startThis.setHours(0, 0, 0, 0);
    const startLast = new Date(startThis);
    startLast.setMonth(startLast.getMonth() - 1);
    const cur = projects.filter((p) => new Date(p.created_at) >= startThis).length;
    const prev = projects.filter((p) => {
      const d = new Date(p.created_at);
      return d >= startLast && d < startThis;
    }).length;
    return trendPct(cur, prev);
  }, [projects]);

  const firstName = (user?.user_metadata?.full_name as string)?.split(" ")[0] ?? user?.email?.split("@")[0] ?? "";

  return (
    <div>
      <div className="flex justify-between items-start mb-8">
        <div>
          <h1 className="text-2xl font-bold text-[#1A1A18]">Dashboard</h1>
          <p className="text-sm text-[#9E9A97] mt-1">
            Bienvenue{firstName ? `, ${firstName}` : ""}. Voici l'état de vos projets.
          </p>
        </div>
        <button
          onClick={() => navigate("/brand/new")}
          className="bg-gradient-to-br from-[#FF6600] to-[#FF8C00] text-white rounded-full px-4 h-9 text-sm font-semibold flex items-center gap-2 hover:opacity-95 transition-opacity"
        >
          <Plus size={14} />
          Nouvelle marque
        </button>
      </div>

      {projects.length === 0 ? (
        <div className="bg-white rounded-[20px]">
          <EmptyState
            icon={BookOpen}
            title="Aucun brand book"
            description="Créez votre premier brand book en 5 minutes."
            action={{ label: "+ Nouvelle marque", onClick: () => navigate("/brand/new") }}
          />
        </div>
      ) : (
      <>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6 stagger-grid">
        <KpiCard label="Projets actifs" value={activeProjects.length} icon={BookOpen} trend={projectsTrend} />
        <KpiCard
          label="Score moyen"
          value={`${avgScore}%`}
          icon={TrendingUp}
          trend={null}
          valueColor={scoreColor(avgScore)}
        />
        <KpiCard
          label="Liens partagés"
          value={shareLinks30.current}
          icon={Link2}
          trend={trendPct(shareLinks30.current, shareLinks30.previous)}
        />
        <KpiCard
          label="Sections validées"
          value={validations.current}
          icon={CheckCircle2}
          trend={trendPct(validations.current, validations.previous)}
        />
      </div>

      <ActivityChart workspaceId={workspace?.id} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          <RecentProjectsTable projects={projects} />
        </div>
        <RecentActivity workspaceId={workspace?.id} />
      </div>
      </>
      )}

      <OnboardingModal open={showOnboarding} onClose={() => setShowOnboarding(false)} />
    </div>
  );
};

export default DashboardPage;
