import { Link, useSearchParams } from "react-router-dom";
import { Plus } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useUser } from "@/hooks/useUser";
import { usePageMeta } from "@/hooks/usePageMeta";
import { fetchLicences, type Licence } from "@/lib/licence";
import { fetchReviewing } from "@/hooks/useBrandNav";
import { readPrefs, savePrefs } from "@/lib/brandList";
import BrandListTools from "@/components/dashboard/BrandListTools";
import { BRAND_VIEWS, inView, toView, viewPath } from "@/lib/brandViews";
import KpiCard from "@/components/dashboard/KpiCard";
import ActivityChart from "@/components/charts/ActivityChart";
import RecentProjectsTable from "@/components/dashboard/RecentProjectsTable";
import RecentActivity from "@/components/dashboard/RecentActivity";
import TodoCard from "@/components/dashboard/TodoCard";
import { todoList } from "@/lib/todo";
import type { CardInfo } from "@/components/dashboard/RecentProjectsTable";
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
  const { workspace } = useUser();
  const [prefs, setPrefs] = useState(readPrefs);
  const [searchParams] = useSearchParams();
  const view = toView(searchParams.get("vue"));
  const [projects, setProjects] = useState<BB[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [sectionsByProject, setSectionsByProject] = useState<Record<string, { done: number; total: number; rejected: number }>>({});
  const [openComments, setOpenComments] = useState<Record<string, number>>({});
  const [reviewing, setReviewing] = useState<Set<string>>(new Set());
  const [licences, setLicences] = useState<Record<string, Licence>>({});
  const [cards, setCards] = useState<Record<string, CardInfo>>({});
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
    void Promise.all([
      supabase.from("assets").select("brand_book_id, name, file_url, format").in("brand_book_id", ids).eq("type", "logo"),
      (supabase as any).from("brand_book_changelog").select("brand_book_id, metadata").in("brand_book_id", ids).eq("action", "create").eq("entity_type", "brand_book"),
    ]).then(([{ data: logos }, { data: created }]) => {
      const byBrand: Record<string, CardInfo> = {};
      (logos ?? []).forEach((a) => (byBrand[a.brand_book_id] ??= { logos: [] }).logos!.push(a));
      ((created ?? []) as { brand_book_id: string; metadata: CardInfo["created"] }[]).forEach((c) => ((byBrand[c.brand_book_id] ??= {}).created = c.metadata));
      setCards(byBrand);
    });
    const [{ data: sections }, openReviews, { count: allReviews }, { count: blocks }, { data: comments }] = await Promise.all([
      supabase.from("sections").select("validation_status, chapters!inner(brand_book_id)").in("chapters.brand_book_id", ids),
      fetchReviewing(ids),
      (supabase as any).from("review_links").select("id", { count: "exact", head: true }).in("brand_book_id", ids),
      (supabase as any)
        .from("section_blocks")
        .select("id, sections!inner(chapters!inner(brand_book_id))", { count: "exact", head: true })
        .in("sections.chapters.brand_book_id", ids),
      (supabase as any).from("comments").select("brand_book_id").in("brand_book_id", ids).is("resolved_at", null).is("parent_id", null),
    ]);
    setCounts({ blocks: blocks ?? 0, reviews: allReviews ?? 0 });

    const byProject: Record<string, { done: number; total: number; rejected: number }> = {};
    ((sections ?? []) as any[]).forEach((row) => {
      const id = row.chapters?.brand_book_id;
      if (!id) return;
      const entry = (byProject[id] ??= { done: 0, total: 0, rejected: 0 });
      entry.total += 1;
      if (row.validation_status === "approved") entry.done += 1;
      if (row.validation_status === "rejected" || row.validation_status === "needs_changes") entry.rejected += 1;
    });
    setSectionsByProject(byProject);
    const byBrand: Record<string, number> = {};
    ((comments ?? []) as { brand_book_id: string }[]).forEach((c) => (byBrand[c.brand_book_id] = (byBrand[c.brand_book_id] ?? 0) + 1));
    setOpenComments(byBrand);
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

  return (
    <div className="flex flex-col">
      <div className="mb-6 flex flex-wrap items-center gap-x-3 gap-y-3">
        <h1 className="mr-auto text-object font-semibold text-ink">{BRAND_VIEWS.find((v) => v.id === view)!.label}</h1>
        {projects.length > 0 && <BrandListTools prefs={prefs} onChange={(next) => { setPrefs(next); savePrefs(next); }} />}
        <Link to="/brand/new" data-tour="nouvelle-marque" className="hidden h-10 items-center gap-2 rounded-full bg-brand px-5 text-base font-bold text-on-brand transition-colors hover:bg-brand-hover md:flex">
          <Plus size={16} aria-hidden /> Nouvelle marque
        </Link>
      </div>

      {counts && (
        <FirstSteps
          state={{ brands: projects.length, blocks: counts.blocks, reviews: counts.reviews, published: projects.filter((p) => p.status === "published").length }}
          slug={activeProjects[0]?.slug}
        />
      )}

      <div className="mb-4" data-tour="liste-marques">
        <RecentProjectsTable cards={cards} projects={projects} loading={!loaded} totalSectionsByProject={sectionsByProject} licences={licences} reviewing={reviewing} view={view} prefs={prefs} onSort={(next) => { setPrefs(next); savePrefs(next); }} />
      </div>

      {projects.length > 0 && <div className="cells mb-4 grid-cols-3">
        <KpiCard label={activeProjects.length > 1 ? "marques actives" : "marque active"} value={activeProjects.length} />
        <KpiCard label="sections validées" value={`${totals.done}/${totals.total}`} />
        <KpiCard label={inReview > 1 ? "marques en revue client" : "marque en revue client"} value={inReview} to={inReview ? viewPath("revue") : undefined} />
      </div>}

      {projects.length > 0 && (
        <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-3">
          <div className="flex flex-col gap-4 lg:col-span-2">
            <ActivityChart workspaceId={workspace?.id} />
            <TodoCard todos={todoList(projects, { sections: sectionsByProject, comments: openComments, reviewing, licences })} />
          </div>
          <RecentActivity workspaceId={workspace?.id} />
        </div>
      )}

      <GuidedTour id="tableau" ready={loaded} />
    </div>
  );
};

export default DashboardPage;
