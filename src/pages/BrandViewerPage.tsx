import { useParams, useNavigate } from "react-router-dom";
import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useUser } from "@/hooks/useUser";
import ViewerTopBar from "@/components/viewer/ViewerTopBar";
import ViewerSidebar from "@/components/viewer/ViewerSidebar";
import CommentsPanel from "@/components/viewer/CommentsPanel";
import PublishPanel from "@/components/viewer/PublishPanel";
import { generateChapterData } from "@/components/viewer/chapterData";
import { Palette, Image } from "lucide-react";

const BrandViewerPage = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { workspace } = useUser();
  const contentRef = useRef<HTMLDivElement>(null);

  const [brandBook, setBrandBook] = useState<any>(null);
  const [chapterTitles, setChapterTitles] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [showComments, setShowComments] = useState(false);
  const [showPublish, setShowPublish] = useState(false);
  const [activeSectionId, setActiveSectionId] = useState<string | null>(null);
  const [presenting, setPresenting] = useState(false);

  useEffect(() => {
    const fetchBrand = async () => {
      if (!workspace) return;
      const { data: bb } = await supabase
        .from("brand_books")
        .select("*")
        .eq("slug", slug!)
        .eq("workspace_id", workspace.id)
        .maybeSingle();

      if (!bb) { setLoading(false); return; }
      setBrandBook(bb);

      const { data: chs } = await supabase
        .from("chapters")
        .select("title, sort_order")
        .eq("brand_book_id", (bb as any).id)
        .order("sort_order");

      setChapterTitles(chs?.map((c: any) => c.title) || []);
      setLoading(false);
    };
    fetchBrand();
  }, [workspace, slug]);

  const chapters = useMemo(() => generateChapterData(chapterTitles), [chapterTitles]);

  const allSections = useMemo(() => chapters.flatMap((ch) => ch.sections), [chapters]);
  const approvedCount = allSections.filter((s) => s.approved).length;
  const commentCount = allSections.reduce((s, sec) => s + sec.comments, 0);

  // Scroll spy
  useEffect(() => {
    const container = contentRef.current;
    if (!container) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSectionId(entry.target.getAttribute("data-sid"));
          }
        }
      },
      { root: container, threshold: 0.5 }
    );

    const els = container.querySelectorAll("[data-sid]");
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [chapters]);

  const scrollToSection = useCallback((sectionId: string) => {
    const el = contentRef.current?.querySelector(`[data-sid="${sectionId}"]`);
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  const handleToggleComments = () => { setShowComments(!showComments); setShowPublish(false); };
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
        <p className="text-[14px] font-medium text-foreground mb-2">Projet introuvable</p>
        <button onClick={() => navigate("/dashboard")} className="text-[12px] text-primary hover:underline">
          Retour au dashboard
        </button>
      </div>
    );
  }

  const bb = brandBook as any;

  return (
    <div className="flex h-screen flex-col bg-background overflow-hidden">
      <ViewerTopBar
        slug={slug!}
        projectName={bb.name}
        primaryColor={bb.primary_color}
        approvedCount={approvedCount}
        totalSections={allSections.length}
        commentCount={commentCount}
        showComments={showComments}
        onToggleComments={handleToggleComments}
        showPublish={showPublish}
        onTogglePublish={handleTogglePublish}
        onPresent={() => setPresenting(true)}
      />

      {/* Progress bar */}
      <div className="h-[2px] bg-secondary">
        <div
          className="h-full bg-success transition-all duration-500"
          style={{ width: allSections.length > 0 ? `${(approvedCount / allSections.length) * 100}%` : "0%" }}
        />
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <ViewerSidebar
          slug={slug!}
          projectName={bb.name}
          primaryColor={bb.primary_color}
          sector={bb.sector}
          chapters={chapters}
          activeSectionId={activeSectionId}
          onSectionClick={scrollToSection}
        />

        {/* Main content */}
        <main ref={contentRef} className="flex-1 overflow-y-auto">
          <div className="max-w-3xl mx-auto px-8 py-10">
            {/* Hero */}
            <div className="mb-12 animate-slideUp">
              <div className="flex items-center gap-3 mb-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl text-[18px] font-bold text-white" style={{ backgroundColor: bb.primary_color }}>
                  {bb.name.charAt(0)}
                </div>
                <div>
                  <h1 className="text-[24px] font-bold text-foreground" style={{ letterSpacing: "-0.02em" }}>{bb.name}</h1>
                  <p className="text-[13px] text-muted-foreground">Brand Guidelines</p>
                </div>
              </div>
            </div>

            {/* Sections */}
            {chapters.map((ch) => (
              <div key={ch.id} className="mb-12">
                <h2 className="text-[18px] font-bold text-foreground mb-6 flex items-center gap-2" style={{ letterSpacing: "-0.01em" }}>
                  <span className="text-[16px]">{ch.icon}</span> {ch.title}
                </h2>
                {ch.sections.map((sec) => (
                  <section
                    key={sec.id}
                    data-sid={sec.id}
                    className="mb-8 animate-slideUp"
                  >
                    <div className="flex items-center gap-2 mb-3">
                      <div className="h-[5px] w-[5px] rounded-full" style={{ backgroundColor: sec.approved ? "hsl(var(--success))" : "hsl(var(--border))" }} />
                      <h3 className="text-[15px] font-semibold text-foreground">{sec.title}</h3>
                    </div>
                    {/* Placeholder content */}
                    <div className="rounded-xl border border-border bg-card p-6">
                      <div className="flex items-center justify-center h-32 text-muted-foreground/30">
                        <div className="text-center">
                          <div className="text-[28px] mb-2">{ch.icon}</div>
                          <p className="text-[12px] text-muted-foreground">Contenu de "{sec.title}"</p>
                          <p className="text-[11px] text-muted-foreground/50">Section éditable — P-07</p>
                        </div>
                      </div>
                    </div>
                  </section>
                ))}
              </div>
            ))}
          </div>
        </main>

        {/* Conditional panels */}
        {showComments && <CommentsPanel onClose={() => setShowComments(false)} />}
        {showPublish && (
          <PublishPanel
            brandBookId={bb.id}
            shareToken={bb.share_token}
            currentStatus={bb.status}
            onClose={() => setShowPublish(false)}
            onStatusChange={(s) => setBrandBook({ ...bb, status: s })}
          />
        )}
      </div>

      {/* Presentation mode overlay */}
      {presenting && (
        <div className="fixed inset-0 z-[300] bg-foreground flex items-center justify-center">
          <div className="text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl mx-auto mb-4 text-[28px] font-bold text-foreground" style={{ backgroundColor: bb.primary_color + "33", color: bb.primary_color }}>
              {bb.name.charAt(0)}
            </div>
            <h1 className="text-[28px] font-bold text-background mb-2">{bb.name}</h1>
            <p className="text-[14px] text-background/50 mb-8">Brand Guidelines</p>
            <button
              onClick={() => setPresenting(false)}
              className="text-[12px] text-background/40 hover:text-background transition-colors"
            >
              Appuyer sur Échap ou cliquer pour quitter
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default BrandViewerPage;
