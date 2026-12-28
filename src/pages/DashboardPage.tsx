import { useSearchParams } from "react-router-dom";
import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useUser } from "@/hooks/useUser";
import { usePageMeta } from "@/hooks/usePageMeta";
import { fetchLicences, type Licence } from "@/lib/licence";
import { fetchReviewing } from "@/hooks/useBrandNav";
import { inView, toView, viewPath } from "@/lib/brandViews";
import KpiCard from "@/components/dashboard/KpiCard";
import ActivityChart from "@/components/charts/ActivityChart";
import RecentProjectsTable from "@/components/dashboard/RecentProjectsTable";
import RecentActivity from "@/components/dashboard/RecentActivity";
import FirstSteps from "@/components/onboarding/FirstSteps";
import GuidedTour from "@/components/onboarding/GuidedTour";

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
  const [searchParams] = useSearchParams();
  const view = toView(searchParams.get("vue"));
  const [projects, setProjects] = useState<BB[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [sectionsByProject, setSectionsByProject] = useState<Record<string, { done: number; total: number }>>({});
  const [reviewing, setReviewing] = useState<Set<string>>(new Set());
  const [licences, setLicences] = useState<Record<string, Licence>>({});
  /** null tant que le compte n'est pas connu : les premiers pas ne clignotent pas. */
  const [counts, setCounts] = useState<{ blocks: number; reviews: number } | null>(null);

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
    if (ids.length === 0) {
      setCounts({ blocks: 0, reviews: 0 });
      return;
    }

    void fetchLicences(ids).then(setLicences);
    const [{ data: sections }, openReviews, { count: allReviews }, { count: blocks }] = await Promise.all([
      supabase.from("sections").select("validation_status, chapters!inner(brand_book_id)").in("chapters.brand_book_id", ids),
      fetchReviewing(ids),
      (supabase as any).from("review_links").select("id", { count: "exact", head: true }).in("brand_book_id", ids),
      (supabase as any)
        .from("section_blocks")
        .select("id, sections!inner(chapters!inner(brand_book_id))", { count: "exact", head: true })
        .in("sections.chapters.brand_book_id", ids),
    ]);
    setCounts({ blocks: blocks ?? 0, reviews: allReviews ?? 0 });

    const byProject: Record<string, { done: number; total: number }> = {};
    ((sections ?? []) as any[]).forEach((row) => {
      const id = row.chapters?.brand_book_id;
      if (!id) return;
      const entry = (byProject[id] ??= { done: 0, total: 0 });
      entry.total += 1;
      if (row.validation_status === "approved") entry.done += 1;
    });
    setSectionsByProject(byProject);
    setReviewing(openReviews);
  }, [workspace]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const activeProjects = projects.filter((p) => p.status !== "archived");
  const inReview = projects.filter((p) => inView(p, "revue", { reviewing, licences })).length;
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
        <h1 className="text-object font-semibold text-ink">Mes marques</h1>
        <p className="mt-1 text-sm text-ink-soft">
          {firstName ? `Bonjour ${firstName}. ` : ""}Ouvrez une marque pour la compléter, l'envoyer en revue ou la publier.
        </p>
      </div>

      {counts && (
        <FirstSteps
          state={{ brands: projects.length, blocks: counts.blocks, reviews: counts.reviews, published: projects.filter((p) => p.status === "published").length }}
          slug={activeProjects[0]?.slug}
        />
      )}

      {projects.length > 0 && <div className="cells mb-4 grid-cols-3">
        <KpiCard label={activeProjects.length > 1 ? "marques actives" : "marque active"} value={activeProjects.length} />
        <KpiCard label="sections validées" value={`${totals.done}/${totals.total}`} />
        <KpiCard label={inReview > 1 ? "marques en revue client" : "marque en revue client"} value={inReview} to={inReview ? viewPath("revue") : undefined} />
      </div>}

      <div className="mb-4" data-tour="liste-marques">
        <RecentProjectsTable projects={projects} loading={!loaded} totalSectionsByProject={sectionsByProject} licences={licences} reviewing={reviewing} view={view} />
      </div>

      {projects.length > 0 && (
        <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <ActivityChart workspaceId={workspace?.id} />
          </div>
          <RecentActivity workspaceId={workspace?.id} />
        </div>
      )}

      <GuidedTour id="tableau" ready={loaded} />
    </div>
  );
};

export default DashboardPage;
