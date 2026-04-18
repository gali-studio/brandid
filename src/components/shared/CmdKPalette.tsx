import { useState, useRef, useEffect, useCallback, useMemo } from "react";
import { useNavigate, useLocation, useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useUser } from "@/hooks/useUser";
import {
  Search, LayoutDashboard, Plus, Settings, Bell, CreditCard,
  FolderOpen, FileText, Hash, ArrowRight,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface CmdKPaletteProps {
  open: boolean;
  onClose: () => void;
}

type ResultGroup = "Actions" | "Projets" | "Chapitres" | "Contenus";

interface CmdResult {
  id: string;
  group: ResultGroup;
  icon: React.ReactNode;
  label: string;
  hint?: string;
  match?: { before: string; mark: string; after: string };
  action: () => void;
}

interface BrandChapter { id: string; title: string }
interface BrandBlockHit {
  id: string;
  section_id: string;
  chapter_title: string;
  excerpt: { before: string; mark: string; after: string };
}

// Extract all readable text out of a block.content JSON blob
function extractBlockText(content: any): string {
  if (!content) return "";
  if (typeof content === "string") return content;
  const parts: string[] = [];
  const walk = (v: any) => {
    if (v == null) return;
    if (typeof v === "string") {
      // strip basic HTML tags from rich text blocks
      parts.push(v.replace(/<[^>]+>/g, " "));
    } else if (Array.isArray(v)) {
      v.forEach(walk);
    } else if (typeof v === "object") {
      Object.values(v).forEach(walk);
    }
  };
  walk(content);
  return parts.join(" ").replace(/\s+/g, " ").trim();
}

function buildExcerpt(text: string, q: string) {
  const lc = text.toLowerCase();
  const idx = lc.indexOf(q.toLowerCase());
  if (idx === -1) return null;
  const start = Math.max(0, idx - 30);
  const end = Math.min(text.length, idx + q.length + 60);
  return {
    before: (start > 0 ? "…" : "") + text.slice(start, idx),
    mark: text.slice(idx, idx + q.length),
    after: text.slice(idx + q.length, end) + (end < text.length ? "…" : ""),
  };
}

const CmdKPalette = ({ open, onClose }: CmdKPaletteProps) => {
  const navigate = useNavigate();
  const location = useLocation();
  const params = useParams();
  const { workspace } = useUser();

  const [query, setQuery] = useState("");
  const [debounced, setDebounced] = useState("");
  const [projects, setProjects] = useState<{ slug: string; name: string }[]>([]);
  const [activeIdx, setActiveIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  // Detect brand-book context from the current URL even if useParams() is empty
  const brandSlug = useMemo(() => {
    if (params.slug) return params.slug as string;
    const m = location.pathname.match(/^\/brand\/([^/]+)/);
    return m ? m[1] : null;
  }, [params.slug, location.pathname]);

  const [brandBookId, setBrandBookId] = useState<string | null>(null);
  const [chapters, setChapters] = useState<BrandChapter[]>([]);
  const [blockHits, setBlockHits] = useState<BrandBlockHit[]>([]);

  // ─── Reset on open ───────────────────────────────────────
  useEffect(() => {
    if (open) {
      setQuery("");
      setDebounced("");
      setActiveIdx(0);
      setBlockHits([]);
      setTimeout(() => inputRef.current?.focus(), 30);
    }
  }, [open]);

  // ─── Debounce query ──────────────────────────────────────
  useEffect(() => {
    const t = setTimeout(() => setDebounced(query.trim()), 150);
    return () => clearTimeout(t);
  }, [query]);

  // ─── Fetch top projects when palette opens ───────────────
  useEffect(() => {
    if (!open || !workspace) return;
    supabase
      .from("brand_books")
      .select("slug, name")
      .eq("workspace_id", workspace.id)
      .order("updated_at", { ascending: false })
      .limit(10)
      .then(({ data }) => setProjects(data || []));
  }, [open, workspace]);

  // ─── Fetch brand book context (chapters) when on /brand/:slug ────
  useEffect(() => {
    if (!open || !brandSlug || !workspace) {
      setBrandBookId(null);
      setChapters([]);
      return;
    }
    (async () => {
      const { data: bb } = await supabase
        .from("brand_books")
        .select("id")
        .eq("slug", brandSlug)
        .eq("workspace_id", workspace.id)
        .maybeSingle();
      if (!bb) return;
      setBrandBookId((bb as any).id);
      const { data: chs } = await supabase
        .from("chapters")
        .select("id, title")
        .eq("brand_book_id", (bb as any).id)
        .order("sort_order");
      setChapters((chs as any) || []);
    })();
  }, [open, brandSlug, workspace]);

  // ─── Search inside block contents (when in brand-book context) ────
  useEffect(() => {
    if (!brandBookId || !debounced || debounced.length < 2) {
      setBlockHits([]);
      return;
    }
    let cancelled = false;
    (async () => {
      // Get chapters → sections → section_blocks
      const { data: secs } = await supabase
        .from("sections")
        .select("id, chapter_id")
        .in("chapter_id", chapters.map((c) => c.id));
      const sectionList = (secs as any) || [];
      if (sectionList.length === 0) { setBlockHits([]); return; }

      const { data: blocks } = await supabase
        .from("section_blocks")
        .select("id, section_id, content")
        .in("section_id", sectionList.map((s: any) => s.id))
        .limit(500);

      if (cancelled) return;

      const chapterById = new Map<string, string>(chapters.map((c) => [c.id, c.title]));
      const chapterBySection = new Map<string, string>(
        sectionList.map((s: any) => [s.id as string, chapterById.get(s.chapter_id) || ""])
      );

      const hits: BrandBlockHit[] = [];
      (blocks || []).forEach((b: any) => {
        const text = extractBlockText(b.content);
        const excerpt = buildExcerpt(text, debounced);
        if (excerpt) {
          hits.push({
            id: b.id,
            section_id: b.section_id,
            chapter_title: chapterBySection.get(b.section_id) || "",
            excerpt,
          });
        }
      });
      setBlockHits(hits.slice(0, 8));
    })();
    return () => { cancelled = true; };
  }, [debounced, brandBookId, chapters]);

  // ─── Navigation helpers ──────────────────────────────────
  const go = useCallback((path: string) => { navigate(path); onClose(); }, [navigate, onClose]);

  const scrollToSection = useCallback((sectionId: string) => {
    onClose();
    setTimeout(() => {
      const el = document.querySelector(`[data-sid="${sectionId}"]`);
      el?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 80);
  }, [onClose]);

  const scrollToChapterFirstSection = useCallback(async (chapterId: string) => {
    const { data: secs } = await supabase
      .from("sections")
      .select("id")
      .eq("chapter_id", chapterId)
      .order("sort_order")
      .limit(1);
    const first = (secs as any)?.[0];
    if (first) scrollToSection(first.id);
    else onClose();
  }, [scrollToSection, onClose]);

  // ─── Build flat result list ──────────────────────────────
  const results: CmdResult[] = useMemo(() => {
    const q = debounced.toLowerCase();
    const list: CmdResult[] = [];

    // Brand-book chapters & contents (context-only, prioritized)
    if (brandBookId && q.length >= 1) {
      chapters
        .filter((c) => c.title.toLowerCase().includes(q))
        .forEach((c) => list.push({
          id: `ch-${c.id}`,
          group: "Chapitres",
          icon: <Hash className="h-3.5 w-3.5" />,
          label: c.title,
          hint: "Aller au chapitre",
          action: () => scrollToChapterFirstSection(c.id),
        }));

      blockHits.forEach((h) => list.push({
        id: `bl-${h.id}`,
        group: "Contenus",
        icon: <FileText className="h-3.5 w-3.5" />,
        label: h.chapter_title,
        match: h.excerpt,
        action: () => scrollToSection(h.section_id),
      }));
    }

    // Global actions
    const actions: CmdResult[] = [
      { id: "a-dash", group: "Actions", icon: <LayoutDashboard className="h-3.5 w-3.5" />, label: "Dashboard", action: () => go("/dashboard") },
      { id: "a-new", group: "Actions", icon: <Plus className="h-3.5 w-3.5" />, label: "Nouveau projet", action: () => go("/brand/new") },
      { id: "a-set", group: "Actions", icon: <Settings className="h-3.5 w-3.5" />, label: "Paramètres", action: () => go("/settings") },
      { id: "a-not", group: "Actions", icon: <Bell className="h-3.5 w-3.5" />, label: "Notifications", action: () => go("/notifications") },
      { id: "a-pri", group: "Actions", icon: <CreditCard className="h-3.5 w-3.5" />, label: "Plans & Tarifs", action: () => go("/pricing") },
    ];
    actions
      .filter((a) => !q || a.label.toLowerCase().includes(q))
      .forEach((a) => list.push(a));

    // Projects
    projects
      .filter((p) => !q || p.name.toLowerCase().includes(q))
      .slice(0, 6)
      .forEach((p) => list.push({
        id: `p-${p.slug}`,
        group: "Projets",
        icon: <FolderOpen className="h-3.5 w-3.5" />,
        label: p.name,
        hint: "Ouvrir",
        action: () => go(`/brand/${p.slug}`),
      }));

    return list;
  }, [debounced, brandBookId, chapters, blockHits, projects, go, scrollToSection, scrollToChapterFirstSection]);

  // Reset highlight when results change
  useEffect(() => { setActiveIdx(0); }, [debounced, results.length]);

  // ─── Keyboard navigation ─────────────────────────────────
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") { onClose(); return; }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIdx((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIdx((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      results[activeIdx]?.action();
    }
  };

  // Scroll active item into view
  useEffect(() => {
    const node = listRef.current?.querySelector<HTMLElement>(`[data-idx="${activeIdx}"]`);
    node?.scrollIntoView({ block: "nearest" });
  }, [activeIdx]);

  if (!open) return null;

  // ─── Group results for display ───────────────────────────
  const groupOrder: ResultGroup[] = ["Chapitres", "Contenus", "Actions", "Projets"];
  const grouped = groupOrder
    .map((g) => ({ group: g, items: results.filter((r) => r.group === g) }))
    .filter((g) => g.items.length > 0);

  let runningIdx = -1;

  return (
    <div className="fixed inset-0 z-[300] flex items-start justify-center pt-[15vh]">
      <div className="absolute inset-0 bg-foreground/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-[560px] mx-4 rounded-2xl bg-white shadow-[0_24px_64px_rgba(0,0,0,0.18)] animate-scaleIn overflow-hidden">
        {/* Search input */}
        <div className="flex items-center gap-3 px-5 py-4 bg-[#F5F4F2]">
          <Search className="h-4 w-4 text-muted-foreground shrink-0" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={brandBookId ? "Rechercher dans ce brand book…" : "Rechercher une action ou un projet…"}
            className="flex-1 bg-transparent text-[14px] text-foreground placeholder:text-muted-foreground focus:outline-none"
          />
          <kbd className="hidden sm:inline-flex h-5 items-center rounded-md bg-white px-1.5 text-[10px] font-medium text-muted-foreground">
            Esc
          </kbd>
        </div>

        {/* Results */}
        <div ref={listRef} className="max-h-[420px] overflow-y-auto py-2">
          {grouped.length === 0 && (
            <div className="px-5 py-8 text-center text-[13px] text-muted-foreground">
              {debounced ? <>Aucun résultat pour <span className="text-foreground font-medium">"{debounced}"</span></> : "Tapez pour rechercher"}
            </div>
          )}

          {grouped.map(({ group, items }) => (
            <div key={group} className="pb-2">
              <div className="px-5 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/60">
                {group}
              </div>
              {items.map((r) => {
                runningIdx += 1;
                const idx = runningIdx;
                const active = idx === activeIdx;
                return (
                  <button
                    key={r.id}
                    data-idx={idx}
                    onMouseEnter={() => setActiveIdx(idx)}
                    onClick={r.action}
                    className={cn(
                      "group flex w-full items-center gap-3 px-5 py-2 text-left transition-colors",
                      active ? "bg-secondary" : "hover:bg-secondary/60",
                    )}
                  >
                    <span className="flex h-6 w-6 items-center justify-center rounded-md bg-white text-muted-foreground shrink-0">
                      {r.icon}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="text-[13px] text-foreground truncate">{r.label}</div>
                      {r.match && (
                        <div className="text-[11px] text-muted-foreground truncate mt-0.5">
                          {r.match.before}
                          <mark className="bg-primary/15 text-primary rounded px-0.5">{r.match.mark}</mark>
                          {r.match.after}
                        </div>
                      )}
                    </div>
                    {(r.hint || active) && (
                      <span className="flex items-center gap-1 text-[10px] text-muted-foreground shrink-0">
                        {r.hint || "Ouvrir"} <ArrowRight className="h-3 w-3" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between bg-[#F5F4F2] px-5 py-2 text-[10px] text-muted-foreground">
          <span>↑↓ naviguer · ↵ ouvrir · Esc fermer</span>
          {brandBookId && <span>Recherche intra-brand book activée</span>}
        </div>
      </div>
    </div>
  );
};

export default CmdKPalette;
