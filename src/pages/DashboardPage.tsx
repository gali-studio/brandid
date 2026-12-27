import { useCallback, useEffect, useState } from "react";
import { BookOpen, CheckCircle2, Send } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useUser } from "@/hooks/useUser";
import { usePageMeta } from "@/hooks/usePageMeta";
import KpiCard from "@/components/dashboard/KpiCard";
import ActivityChart from "@/components/charts/ActivityChart";
import RecentProjectsTable from "@/components/dashboard/RecentProjectsTable";
import RecentActivity from "@/components/dashboard/RecentActivity";
import OnboardingModal from "@/components/OnboardingModal";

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

const DashboardPage = () => {
  usePageMeta({ title: "Mes marques", robots: "noindex, nofollow" });
  const { user, workspace } = useUser();
  const [projects, setProjects] = useState<BB[]>([]);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [sectionsByProject, setSectionsByProject] = useState<Record<string, { done: number; total: number }>>({});
  const [activeReviews, setActiveReviews] = useState(0);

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
    setLoaded(true);
    const ids = (bbs ?? []).map((b) => b.id);
    if (ids.length === 0) return;

    const [{ data: sections }, { count: reviews }] = await Promise.all([
      supabase.from("sections").select("validation_status, chapters!inner(brand_book_id)").in("chapters.brand_book_id", ids),
      (supabase as any)
        .from("review_links")
        .select("id", { count: "exact", head: true })
        .in("brand_book_id", ids)
        .is("revoked_at", null)
        .is("completed_at", null)
        .gt("expires_at", new Date().toISOString()),
    ]);

    const byProject: Record<string, { done: number; total: number }> = {};
    ((sections ?? []) as any[]).forEach((row) => {
      const id = row.chapters?.brand_book_id;
      if (!id) return;
      const entry = (byProject[id] ??= { done: 0, total: 0 });
      entry.total += 1;
      if (row.validation_status === "approved") entry.done += 1;
    });
    setSectionsByProject(byProject);
    setActiveReviews(reviews ?? 0);
  }, [workspace]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const activeProjects = projects.filter((p) => p.status !== "archived");
  const totals = activeProjects.reduce(
    (acc, p) => {
      const x = sectionsByProject[p.id];
      return x ? { done: acc.done + x.done, total: acc.total + x.total } : acc;
    },
    { done: 0, total: 0 },
  );

  const firstName = (user?.user_metadata?.full_name as string)?.split(" ")[0] ?? user?.email?.split("@")[0] ?? "";

  return (
    <div className="flex flex-col">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-ink">Mes marques</h1>
        <p className="mt-1 text-sm text-ink-soft">
          {firstName ? `Bonjour ${firstName}. ` : ""}Ouvrez une marque pour la compléter, l'envoyer en revue ou la publier.
        </p>
      </div>

      <div className="order-2 mb-4 grid grid-cols-1 gap-4 sm:order-none sm:grid-cols-3">
        <KpiCard label={activeProjects.length > 1 ? "marques actives" : "marque active"} value={activeProjects.length} icon={BookOpen} />
        <KpiCard label="sections validées" value={`${totals.done}/${totals.total}`} icon={CheckCircle2} />
        <KpiCard label={activeReviews > 1 ? "revues client en cours" : "revue client en cours"} value={activeReviews} icon={Send} />
      </div>

      <div className="order-1 mb-4 sm:order-none">
        <RecentProjectsTable projects={projects} loading={!loaded} totalSectionsByProject={sectionsByProject} />
      </div>

      {projects.length > 0 && (
        <div className="order-3 grid grid-cols-1 items-start gap-4 sm:order-none lg:grid-cols-3">
          <div className="lg:col-span-2">
            <ActivityChart workspaceId={workspace?.id} />
          </div>
          <RecentActivity workspaceId={workspace?.id} />
        </div>
      )}

      <OnboardingModal open={showOnboarding} onClose={() => setShowOnboarding(false)} />
    </div>
  );
};

export default DashboardPage;
