import { sectionInView } from "@/lib/structure";
import { usePageMeta } from "@/hooks/usePageMeta";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { X, Sparkles, List, Send } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useUser } from "@/hooks/useUser";
import ViewerTopBar from "@/components/viewer/ViewerTopBar";
import ViewerSidebar from "@/components/viewer/ViewerSidebar";
import { useBrandComments } from "@/hooks/useBrandComments";
import { openCountBySection } from "@/lib/comments";
import CommentsPanel from "@/components/viewer/CommentsPanel";
import ReviewLinksDialog from "@/components/viewer/ReviewLinksDialog";
import StructureDialog from "@/components/viewer/StructureDialog";
import ProjectSettingsDrawer from "@/components/viewer/ProjectSettingsDrawer";
import PresentationMode from "@/components/viewer/PresentationMode";
import { ChapterHeader, SectionBlock, getChapterIcon } from "@/components/viewer/SectionContent";
import type { ChapterWithSections, SectionData } from "@/components/viewer/SectionContent";
import type { ValidationStatus } from "@/components/viewer/SectionStatusBadge";
import { useViewerTheme } from "@/hooks/useViewerTheme";

const BrandViewerPage = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const isNew = searchParams.get("new") === "true";
  const { user, workspace, loading: userLoading } = useUser();

  const [brandBook, setBrandBook] = useState<any>(null);
  const [chapters, setChapters] = useState<ChapterWithSections[]>([]);
  const [loading, setLoading] = useState(true);
  const [showComments, setShowComments] = useState(searchParams.get("commentaires") === "1");
  const [commentsOnly, setCommentsOnly] = useState<string | null>(null);
  const [showPublish, setShowPublish] = useState(searchParams.get("publier") === "1");
  const [showReview, setShowReview] = useState(false);
  const [activeSectionId, setActiveSectionId] = useState<string | null>(null);
  const [presenting, setPresenting] = useState<false | "screen" | "print">(false);
  const [showStructure, setShowStructure] = useState(false);
  const [chaptersOpen, setChaptersOpen] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);
  usePageMeta({ title: brandBook?.name ?? "Brand book", robots: "noindex, nofollow" });
  const { theme: viewerTheme, setTheme: setViewerTheme } = useViewerTheme("light");

  useEffect(() => {
    if (userLoading) return;
    if (!workspace) { setLoading(false); return; }

    const fetchBrand = async () => {
      const { data: bb } = await supabase
        .from("brand_books")
        .select("*")
        .eq("slug", slug!)
        .eq("workspace_id", workspace.id)
        .maybeSingle();

      if (!bb) { setLoading(false); return; }
      setBrandBook(bb);

      // Fetch chapters
      const { data: chs } = await supabase
        .from("chapters")
        .select("*")
        .eq("brand_book_id", (bb as any).id)
        .order("sort_order");

      if (!chs || chs.length === 0) { setLoading(false); return; }

      // Fetch all sections for these chapters
      const chapterIds = chs.map((c: any) => c.id);
      const { data: secs } = await supabase
        .from("sections")
        .select("*")
        .in("chapter_id", chapterIds)
        .order("sort_order");

      const sectionsMap: Record<string, SectionData[]> = {};
      (secs || []).forEach((s: any) => {
        if (!sectionsMap[s.chapter_id]) sectionsMap[s.chapter_id] = [];
        sectionsMap[s.chapter_id].push(s);
      });

      setChapters(chs.map((ch: any) => ({
        id: ch.id,
        title: ch.title,
        sort_order: ch.sort_order,
        icon: getChapterIcon(ch.title),
        status: (ch.status as any) || "stable",
        sections: sectionsMap[ch.id] || [],
      })));

      setLoading(false);
    };
    fetchBrand();
  }, [userLoading, workspace, slug]);

  const allSections = useMemo(() => chapters.flatMap((ch) => ch.sections), [chapters]);
  const approvedCount = allSections.filter((s) => s.validation_status === "approved").length;
  // La colonne sections.comments_count n'est alimentée par rien : le décompte vient des commentaires.
  const { comments, state: commentsState, reload: reloadComments } = useBrandComments(brandBook?.id);
  const openCounts = useMemo(() => openCountBySection(comments), [comments]);
  const commentCount = Object.values(openCounts).reduce((a, b) => a + b, 0);

  // Sidebar data for ViewerSidebar
  const sidebarChapters = useMemo(() => chapters.map((ch) => ({
    id: ch.id,
    title: ch.title,
    icon: ch.icon,
    sections: ch.sections.map((s) => ({
      id: s.id,
      title: s.title,
      approved: s.validation_status === "approved",
      comments: openCounts[s.id] ?? 0,
    })),
  })), [chapters, openCounts]);

  // Scroll spy
  useEffect(() => {
    const container = contentRef.current;
    if (!container || allSections.length === 0) return;

    let frame = 0;
    const measure = () => {
      frame = 0;
      const tops = [...container.querySelectorAll<HTMLElement>("[data-sid]")].map((el) => ({ id: el.dataset.sid!, top: el.getBoundingClientRect().top }));
      const { scrollTop, clientHeight, scrollHeight } = container;
      const atEnd = scrollTop > 0 && scrollTop + clientHeight >= scrollHeight - 2;
      const id = sectionInView(tops, { top: container.getBoundingClientRect().top, height: clientHeight }, atEnd);
      if (id) setActiveSectionId(id);
    };
    const onScroll = () => { frame ||= requestAnimationFrame(measure); };
    onScroll();
    container.addEventListener("scroll", onScroll, { passive: true });
    return () => { container.removeEventListener("scroll", onScroll); cancelAnimationFrame(frame); };
  }, [allSections]);

  const scrollToSection = useCallback((sectionId: string) => {
    const el = contentRef.current?.querySelector(`[data-sid="${sectionId}"]`);
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
    setChaptersOpen(false);
  }, []);

  const handleStatusChange = (sectionId: string, newStatus: ValidationStatus) => {
    setChapters((prev) =>
      prev.map((ch) => ({
        ...ch,
        sections: ch.sections.map((s) =>
          s.id === sectionId ? { ...s, validation_status: newStatus } : s
        ),
      }))
    );
  };

  const handleChapterStatusChange = (chapterId: string, next: any) => {
    setChapters((prev) =>
      prev.map((ch) => (ch.id === chapterId ? { ...ch, status: next } : ch))
    );
  };

  const handleToggleComments = () => { setShowComments(!showComments); setCommentsOnly(null); setShowPublish(false); };
  const handleTogglePublish = () => { setShowPublish(!showPublish); setShowComments(false); };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="h-8 w-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!brandBook) {
    return (
      <div className="flex h-screen flex-col items-center justify-center bg-background">
        <p className="text-sm font-medium text-foreground mb-2">Projet introuvable</p>
        <button onClick={() => navigate("/dashboard")} className="text-xs text-brand-ink hover:underline">
          Retour à mes marques
        </button>
      </div>
    );
  }

  const bb = brandBook as any;

  return (
    <div className="print-flow flex h-[100dvh] flex-col overflow-hidden bg-page">
      <ViewerTopBar
        slug={slug!}
        brandBookId={bb.id}
        projectName={bb.name}
        primaryColor={bb.primary_color}
        approvedCount={approvedCount}
        totalSections={allSections.length}
        commentCount={commentCount}
        showComments={showComments}
        onToggleComments={handleToggleComments}
        showPublish={showPublish}
        onTogglePublish={handleTogglePublish}
        onSendReview={() => setShowReview(true)}
        onEditStructure={() => setShowStructure(true)}
        onPresent={() => setPresenting("screen")}
        onPrint={() => setPresenting("print")}
        viewerTheme={viewerTheme}
        onViewerThemeChange={setViewerTheme}
      />

      {/* Welcome banner (after wizard creation) */}
      {isNew && (
        <div className="flex items-center gap-3 bg-brand-soft py-1 pl-4 pr-2 md:pl-6 animate-slideDown">
          <Sparkles className="h-4 w-4 text-brand-ink shrink-0" />
          <p className="text-small text-foreground flex-1">
            Votre brand book est prêt. Remplissez vos sections, envoyez-les en revue à votre client, puis publiez.
          </p>
          <button
            onClick={() => {
              searchParams.delete("new");
              setSearchParams(searchParams);
            }}
            className="flex h-11 w-11 shrink-0 items-center justify-center text-ink-soft transition-colors hover:text-ink"
            aria-label="Fermer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Progress bar */}
      <div className="h-[2px] bg-black/[0.06]">
        <div
          className="h-full bg-brand transition-all duration-500"
          style={{ width: allSections.length > 0 ? `${(approvedCount / allSections.length) * 100}%` : "0%" }}
        />
      </div>

      <div className="flex min-h-0 flex-1 overflow-hidden">
        <ViewerSidebar
          slug={slug!}
          brandBookId={bb.id}
          projectName={bb.name}
          description={bb.description ?? ""}
          primaryColor={bb.primary_color}
          sector={bb.sector}
          chapters={sidebarChapters}
          activeSectionId={activeSectionId}
          onSectionClick={scrollToSection}
          canEdit={true}
          onEditStructure={() => setShowStructure(true)}
          onProjectUpdate={(next) => setBrandBook((curr: any) => ({ ...curr, ...next }))}
        />

        {/* Main content */}
        <main ref={contentRef} className="relative flex-1 overflow-y-auto viewer-themed">
          {chapters.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <p className="text-base font-semibold text-ink">Ce brand book n'a pas encore de chapitre.</p>
              <button type="button" onClick={() => setShowStructure(true)} className="btn-primary mt-4">Créer le plan</button>
            </div>
          ) : (
            chapters.map((ch) => (
              <div key={ch.id}>
                <ChapterHeader
                  chapter={ch}
                  canEdit={true}
                  onChapterStatusChange={handleChapterStatusChange}
                />
                {ch.sections.map((sec, idx) => (
                  <SectionBlock
                    key={sec.id}
                    section={{ ...sec, comments_count: openCounts[sec.id] ?? 0 }}
                    chapterLabel={ch.title}
                    primaryColor={bb.primary_color}
                    projectName={bb.name}
                    canEdit={true}
                    isFirstInChapter={idx === 0}
                    onStatusChange={handleStatusChange}
                    onOpenComments={() => { setCommentsOnly(sec.id); setShowComments(true); setShowPublish(false); }}
                  />
                ))}
              </div>
            ))
          )}
        </main>

        {showComments && (
          <CommentsPanel
            brandBookId={bb.id}
            userId={user?.id ?? null}
            comments={comments}
            state={commentsState}
            reload={reloadComments}
            sections={allSections}
            activeSectionId={activeSectionId}
            onlySectionId={commentsOnly}
            onShowAll={() => setCommentsOnly(null)}
            onGoToSection={(id) => {
              if (window.innerWidth < 768) setShowComments(false);
              scrollToSection(id);
            }}
            onClose={() => setShowComments(false)}
          />
        )}
        <ProjectSettingsDrawer
          open={showPublish}
          onClose={() => setShowPublish(false)}
          brandBookId={bb.id}
          currentStatus={bb.status}
          onStatusChange={(s) => setBrandBook({ ...bb, status: s })}
          initialTags={Array.isArray((bb as any).tags) ? (bb as any).tags : []}
        />
      </div>

      {/* Téléphone : les trois gestes du parcours, à portée de pouce */}
      <nav
        aria-label="Actions"
        className="no-print flex shrink-0 items-center gap-2 border-t border-line bg-white px-3 pb-[calc(0.5rem+env(safe-area-inset-bottom))] pt-2 md:hidden"
      >
        <button
          type="button"
          onClick={() => setChaptersOpen(true)}
          className="flex h-11 flex-1 items-center justify-center gap-2 rounded-full border border-line-strong text-small font-semibold text-ink"
        >
          <List className="h-4 w-4" aria-hidden /> Chapitres
        </button>
        <button
          type="button"
          onClick={() => setShowReview(true)}
          className="flex h-11 flex-1 items-center justify-center gap-2 rounded-full border border-line-strong text-small font-semibold text-ink"
        >
          <Send className="h-4 w-4" aria-hidden /> Revue
        </button>
        <button
          type="button"
          onClick={handleTogglePublish}
          className="flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-brand text-small font-semibold text-on-brand"
        >
          Publier
        </button>
      </nav>

      {/* Mobile chapters bottom sheet */}
      {chaptersOpen && (
        <>
          <div
            className="md:hidden fixed inset-0 bg-foreground/40 z-40 animate-fadeIn"
            onClick={() => setChaptersOpen(false)}
          />
          <div className="md:hidden fixed bottom-0 left-0 right-0 rounded-t-3xl bg-white shadow-sheet h-[75dvh] z-50 overflow-hidden flex flex-col animate-slideUp">
            <div className="w-10 h-1 bg-surface-container-highest rounded-full mx-auto mt-3 mb-1 shrink-0" />
            <div className="flex-1 overflow-y-auto">
              <ViewerSidebar
                slug={slug!}
                projectName={bb.name}
                primaryColor={bb.primary_color}
                sector={bb.sector}
                chapters={sidebarChapters}
                activeSectionId={activeSectionId}
                onSectionClick={scrollToSection}
                variant="mobile"
                onEditStructure={() => { setChaptersOpen(false); setShowStructure(true); }}
              />
            </div>
          </div>
        </>
      )}
      {presenting && (
        <PresentationMode
          print={presenting === "print"}
          chapters={chapters}
          primaryColor={bb.primary_color}
          projectName={bb.name}
          description={bb.description}
          onClose={() => setPresenting(false)}
        />
      )}
      <ReviewLinksDialog
        open={showReview}
        onOpenChange={setShowReview}
        brandBookId={bb.id}
        brandName={bb.name}
      />
      <StructureDialog
        open={showStructure}
        onOpenChange={setShowStructure}
        brandBookId={bb.id}
        chapters={chapters}
        onChange={setChapters}
      />
    </div>
  );
};

export default BrandViewerPage;
