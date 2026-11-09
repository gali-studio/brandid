import { useState, useEffect, useCallback, useRef, useMemo } from "react";
import { useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Menu, X, Download, ChevronDown, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { usePageMeta } from "@/hooks/usePageMeta";
import ComponentCardBlock from "@/components/blocks/ComponentCardBlock";
import PatternCardBlock from "@/components/blocks/PatternCardBlock";
import ThemeToggle from "@/components/viewer/ThemeToggle";
import { useViewerTheme } from "@/hooks/useViewerTheme";
import { sanitizeHtml } from "@/lib/sanitize";
import { FEATURES } from "@/config/features";

// ─── Types ────────────────────────────────────────────────────
interface PublicationConfig {
  id: string;
  brand_book_id: string;
  token: string;
  scope: string;
  selected_ids: string[];
  password_hash: string | null;
  expires_at: string | null;
  link_name: string | null;
}

interface Block {
  id: string;
  section_id: string;
  block_type: string;
  position: number;
  content: any;
}

interface Section {
  id: string;
  title: string;
  content_type: string;
  content_json: any;
  sort_order: number;
  validation_status: string;
  blocks: Block[];
}

interface Chapter {
  id: string;
  title: string;
  sort_order: number;
  sections: Section[];
}

// ─── SHA-256 helper ──────────────────────────────────────────
async function sha256(text: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(text);
  const hash = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hash)).map(b => b.toString(16).padStart(2, "0")).join("");
}

// ─── Code highlight ─────────────────────────────────────────
function highlightCode(code: string): string {
  let html = code.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  html = html.replace(/(["'`])(?:(?=(\\?))\2.)*?\1/g, '<span style="color:#CE9178">$&</span>');
  html = html.replace(/(\/\/.*$)/gm, '<span style="color:#6A9955">$&</span>');
  html = html.replace(/(\/\*[\s\S]*?\*\/)/g, '<span style="color:#6A9955">$&</span>');
  html = html.replace(/\b(const|let|var|return|if|else|for|while|function|class|import|export|from|default|new|this|async|await|try|catch|throw)\b/g, '<span style="color:#569CD6">$&</span>');
  return html;
}

function getFileIcon(ext: string) {
  if (["pdf"].includes(ext)) return "📄";
  if (["zip", "rar", "7z"].includes(ext)) return "🗜";
  if (["fig", "sketch", "ai", "psd"].includes(ext)) return "🎨";
  if (["xls", "xlsx", "csv"].includes(ext)) return "📊";
  return "📝";
}

function formatBytes(bytes: number) {
  if (bytes < 1024) return bytes + " o";
  if (bytes < 1048576) return (bytes / 1024).toFixed(1) + " Ko";
  return (bytes / 1048576).toFixed(1) + " Mo";
}

const LANG_COLORS: Record<string, string> = {
  jsx: "#61DAFB", tsx: "#3178C6", js: "#F7DF1E", ts: "#3178C6",
  html: "#E34F26", css: "#264DE4", python: "#3776AB",
};

// ─── Status colors ──────────────────────────────────────────
const statusDot = (status: string) => {
  switch (status) {
    case "approved": return "bg-success";
    case "review": return "bg-warning";
    case "rejected": return "bg-destructive";
    default: return "bg-muted-foreground/40";
  }
};

// ═══════════════════════════════════════════════════════════════
// BLOCK RENDERER (read-only)
// ═══════════════════════════════════════════════════════════════
function ReadOnlyBlock({ block }: { block: Block }) {
  const c = block.content || {};

  switch (block.block_type) {
    case "text":
      return (
        <div
          className="text-[14px] text-foreground leading-[1.7] prose prose-sm max-w-none"
          style={{ fontFamily: c.fontFamily }}
          dangerouslySetInnerHTML={{ __html: sanitizeHtml(c.html) }}
        />
      );

    case "heading": {
      const Tag = c.level === "h3" ? "h3" : "h2";
      const cls = c.level === "h3"
        ? "text-[16px] font-semibold text-muted-foreground"
        : "text-[22px] font-bold text-foreground tracking-tight";
      return <Tag className={cls} style={{ fontFamily: c.fontFamily }}>{c.text || ""}</Tag>;
    }

    case "image":
      if (!c.url) return null;
      return (
        <div style={{ textAlign: c.align || "left" }}>
          <img
            src={c.url}
            alt={c.caption || ""}
            className="rounded-lg"
            style={{ maxWidth: c.size === "small" ? 240 : c.size === "medium" ? 480 : "100%" }}
          />
          {c.caption && <p className="mt-1.5 text-[12px] italic text-muted-foreground">{c.caption}</p>}
        </div>
      );

    case "video":
      if (c.youtubeId) {
        return (
          <div>
            <iframe
              src={`https://www.youtube.com/embed/${c.youtubeId}`}
              className="w-full rounded-lg aspect-video"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
            {c.caption && <p className="mt-1.5 text-[12px] italic text-muted-foreground">{c.caption}</p>}
          </div>
        );
      }
      if (!c.url) return null;
      return (
        <div>
          <video controls preload="metadata" className="w-full rounded-lg" src={c.url} />
          {c.caption && <p className="mt-1.5 text-[12px] italic text-muted-foreground">{c.caption}</p>}
        </div>
      );

    case "audio":
      if (!c.url) return null;
      return (
        <div className="rounded-[10px] bg-secondary p-3">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-[32px]">🎵</span>
            <div>
              <p className="text-[13px] font-semibold text-foreground">{c.fileName || "Audio"}</p>
              {c.fileSize && <p className="text-[11px] text-muted-foreground">{formatBytes(c.fileSize)}</p>}
            </div>
          </div>
          <audio controls className="w-full" src={c.url} />
        </div>
      );

    case "file":
      if (!c.url) return null;
      return (
        <div className="flex items-center gap-3 rounded-[10px] border border-border bg-muted p-3.5">
          <span className="text-[24px]">{getFileIcon(c.ext || "")}</span>
          <div className="flex-1 min-w-0">
            <p className="text-[13px] font-semibold text-foreground truncate">{c.fileName || "Fichier"}</p>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="rounded bg-border px-1.5 py-0.5 text-[10px] font-medium uppercase text-muted-foreground">{c.ext || "?"}</span>
              {c.fileSize && <span className="text-[12px] text-muted-foreground">{formatBytes(c.fileSize)}</span>}
            </div>
          </div>
          <button
            onClick={() => window.open(c.url, "_blank")}
            className="shrink-0 rounded-md bg-secondary px-3 py-1.5 text-[12px] font-medium text-foreground hover:bg-secondary/80 transition-colors"
          >
            ⬇ Télécharger
          </button>
        </div>
      );

    case "code": {
      const lang = c.language || "plaintext";
      const langColor = LANG_COLORS[lang] || "#9CA3AF";
      return (
        <div className="rounded-[10px] overflow-hidden">
          <div className="flex items-center justify-between bg-[#2D2D2D] px-3.5 py-2 rounded-t-[10px]">
            <span className="text-[11px] font-medium" style={{ color: langColor }}>{lang.toUpperCase()}</span>
            <CopyCodeBtn code={c.code || ""} />
          </div>
          <pre className="bg-[#1E1E1E] p-4 overflow-x-auto text-[13px] leading-[1.6] rounded-b-[10px]" style={{ fontFamily: "'Courier New', monospace" }}>
            <code dangerouslySetInnerHTML={{ __html: highlightCode(c.code || "") }} />
          </pre>
        </div>
      );
    }

    case "color_swatch":
      if (!c.colors || !Array.isArray(c.colors)) return null;
      return (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {c.colors.map((color: any, i: number) => (
            <div key={i}>
              <div className="aspect-square rounded-xl border border-border" style={{ backgroundColor: color.hex || color }} />
              <p className="mt-1.5 text-[11px] font-medium text-foreground">{color.name || ""}</p>
              <p className="text-[10px] text-muted-foreground uppercase">{color.hex || color}</p>
            </div>
          ))}
        </div>
      );

    case "component_card":
      return (
        <ComponentCardBlock
          blockId={block.id}
          content={block.content || {}}
          canEdit={false}
          onChange={() => {}}
        />
      );

    case "pattern_card":
      return (
        <PatternCardBlock
          blockId={block.id}
          content={block.content || {}}
          canEdit={false}
          onChange={() => {}}
        />
      );

    case "divider":
      return <hr className="border-none border-t border-border my-2" />;

    default:
      return null;
  }
}

function CopyCodeBtn({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      onClick={() => { navigator.clipboard.writeText(code); setCopied(true); setTimeout(() => setCopied(false), 1500); }}
      className="text-[11px] text-[#9CA3AF] hover:text-white transition-colors"
    >
      {copied ? "✓ Copié" : "⎘ Copier"}
    </button>
  );
}

// ═══════════════════════════════════════════════════════════════
// MAIN PAGE
// ═══════════════════════════════════════════════════════════════
const PublicViewerPage = () => {
  const { token } = useParams();
  const [config, setConfig] = useState<PublicationConfig | null>(null);
  const [brandBook, setBrandBook] = useState<any>(null);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorState, setErrorState] = useState<"not_found" | "expired" | null>(null);
  const [needsPassword, setNeedsPassword] = useState(false);
  const [passwordInput, setPasswordInput] = useState("");
  const [authenticated, setAuthenticated] = useState(false);
  const [activeSection, setActiveSection] = useState("");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const sessionIdRef = useRef<string | null>(null);
  const startTimeRef = useRef(Date.now());
  const isPreview = new URLSearchParams(window.location.search).get("preview") === "true";
  const { theme: viewerTheme, setTheme: setViewerTheme } = useViewerTheme("dark");

  // ─── Fetch publication config ────────────────────────────────
  useEffect(() => {
    const load = async () => {
      // Do NOT select password_hash — fetch only non-sensitive fields
      const { data } = await supabase
        .from("publication_configs")
        .select("id, brand_book_id, scope, selected_ids, link_name, expires_at, token, created_at, updated_at")
        .eq("token", token!)
        .maybeSingle();

      if (!data) { setErrorState("not_found"); setLoading(false); return; }

      // Probe password protection WITHOUT exposing the hash:
      // count rows matching this token AND password_hash IS NOT NULL.
      const { count: protectedCount } = await supabase
        .from("publication_configs")
        .select("id", { count: "exact", head: true })
        .eq("token", token!)
        .not("password_hash", "is", null);
      const hasPassword = (protectedCount ?? 0) > 0;

      const cfg = { ...(data as any), password_hash: hasPassword ? "__protected__" : null } as PublicationConfig;
      setConfig(cfg);

      if (cfg.expires_at && new Date(cfg.expires_at) < new Date()) {
        setErrorState("expired"); setLoading(false); return;
      }

      // Check password
      if (hasPassword) {
        const unlocked = sessionStorage.getItem(`brid_unlocked_${token}`);
        if (unlocked === "1") {
          setAuthenticated(true);
        } else {
          setNeedsPassword(true);
          setLoading(false);
          return;
        }
      } else {
        setAuthenticated(true);
      }
    };
    load();
  }, [token]);

  // ─── Load content ───────────────────────────────────────────
  useEffect(() => {
    if (!authenticated || !config) return;

    const loadContent = async () => {
      const { data: bbRows } = await supabase
        .rpc("get_brand_book_by_publication_token", { p_token: token! });
      const bb = Array.isArray(bbRows) ? bbRows[0] : null;

      if (bb) setBrandBook(bb as any);

      const { data: chaps } = await supabase
        .from("chapters")
        .select("*")
        .eq("brand_book_id", config.brand_book_id)
        .order("sort_order");

      if (chaps && chaps.length > 0) {
        // Filter by selected_ids if scope is not 'full'
        const filteredChaps = config.scope !== "full" && config.selected_ids.length > 0
          ? (chaps as any[]).filter(ch => config.selected_ids.includes(ch.id))
          : (chaps as any[]);

        const chapterIds = filteredChaps.map((c: any) => c.id);

        const { data: secs } = await supabase
          .from("sections")
          .select("*")
          .in("chapter_id", chapterIds)
          .order("sort_order");

        // Fetch all blocks for all sections
        const sectionIds = (secs || []).map((s: any) => s.id);
        let allBlocks: Block[] = [];
        if (sectionIds.length > 0) {
          const { data: blocks } = await (supabase as any)
            .from("section_blocks")
            .select("*")
            .in("section_id", sectionIds)
            .order("position");
          allBlocks = (blocks || []) as Block[];
        }

        const blocksBySectionId: Record<string, Block[]> = {};
        allBlocks.forEach(b => {
          if (!blocksBySectionId[b.section_id]) blocksBySectionId[b.section_id] = [];
          blocksBySectionId[b.section_id].push(b);
        });

        const sectionsMap: Record<string, Section[]> = {};
        (secs || []).forEach((s: any) => {
          if (!sectionsMap[s.chapter_id]) sectionsMap[s.chapter_id] = [];
          sectionsMap[s.chapter_id].push({ ...s, blocks: blocksBySectionId[s.id] || [] });
        });

        const result: Chapter[] = filteredChaps.map((ch: any) => ({
          ...ch,
          sections: sectionsMap[ch.id] || [],
        }));

        setChapters(result);
        setExpanded(Object.fromEntries(result.map(c => [c.id, true])));
        if (result[0]?.sections[0]) setActiveSection(result[0].sections[0].id);
      }
      setLoading(false);
    };
    loadContent();
  }, [authenticated, config]);

  // ─── Tracking ───────────────────────────────────────────────
  useEffect(() => {
    if (!FEATURES.readerTracking || !authenticated || !config || isPreview) return;

    let visitorToken = localStorage.getItem("brid_v");
    if (!visitorToken) { visitorToken = crypto.randomUUID(); localStorage.setItem("brid_v", visitorToken); }

    const createSession = async () => {
      const { data } = await supabase
        .from("access_sessions")
        .insert({
          brand_book_id: config.brand_book_id,
          visitor_name: visitorToken,
          referrer: document.referrer || null,
          device: /Mobi|Android/i.test(navigator.userAgent) ? "mobile" : "desktop",
        } as any)
        .select("id")
        .maybeSingle();
      if (data) sessionIdRef.current = (data as any).id;
    };
    createSession();
    startTimeRef.current = Date.now();
  }, [authenticated, config, isPreview]);

  // ─── Section tracking via IntersectionObserver ─────────────
  useEffect(() => {
    if (!FEATURES.readerTracking || !authenticated || isPreview || chapters.length === 0) return;
    const sectionTimers: Record<string, number> = {};
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        const sid = entry.target.getAttribute("data-sid");
        if (!sid) return;
        if (entry.isIntersecting) { sectionTimers[sid] = Date.now(); }
        else if (sectionTimers[sid]) {
          const dur = Math.round((Date.now() - sectionTimers[sid]) / 1000);
          if (dur >= 3 && sessionIdRef.current) {
            supabase.from("session_section_views").insert({
              session_id: sessionIdRef.current,
              section_id: sid,
              section_title: entry.target.getAttribute("data-stitle") || "",
              duration_seconds: dur,
            } as any);
          }
          delete sectionTimers[sid];
        }
      });
    }, { threshold: 0.5 });

    const timer = setTimeout(() => {
      document.querySelectorAll("[data-sid]").forEach(el => observer.observe(el));
    }, 200);
    return () => { clearTimeout(timer); observer.disconnect(); };
  }, [authenticated, isPreview, chapters]);

  // ─── Scroll spy ─────────────────────────────────────────────
  useEffect(() => {
    if (!authenticated) return;
    const container = document.getElementById("public-content");
    const handleScroll = () => {
      const els = document.querySelectorAll("[data-sid]");
      for (const el of els) {
        const rect = el.getBoundingClientRect();
        if (rect.top >= 0 && rect.top < window.innerHeight / 2) {
          setActiveSection(el.getAttribute("data-sid") || "");
          break;
        }
      }
    };
    container?.addEventListener("scroll", handleScroll);
    return () => container?.removeEventListener("scroll", handleScroll);
  }, [authenticated]);

  // ─── Password submit (verified server-side) ───────────────
  const handlePasswordSubmit = async () => {
    if (!passwordInput) return;
    try {
      const { data, error } = await supabase.functions.invoke("verify-publication-password", {
        body: { token, password: passwordInput },
      });
      if (error || !data?.ok) {
        toast.error("Mot de passe incorrect");
        return;
      }
      sessionStorage.setItem(`brid_unlocked_${token}`, "1");
      setAuthenticated(true);
      setNeedsPassword(false);
      setLoading(true);
    } catch {
      toast.error("Erreur de vérification");
    }
  };

  const scrollToSection = (sectionId: string) => {
    const el = document.querySelector(`[data-sid="${sectionId}"]`);
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
    setActiveSection(sectionId);
    setMobileMenu(false);
  };

  const toggleChapter = (id: string) => setExpanded(prev => ({ ...prev, [id]: !prev[id] }));

  // ─── SEO ────────────────────────────────────────────────────
  const bb = brandBook as any;
  const ogImage = token
    ? `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/og-image?token=${token}`
    : undefined;
  usePageMeta({
    title: bb ? `${bb.name} — Partagé via BrandId` : "Brand Guidelines",
    description: bb?.description || (bb ? `Brand Book officiel de ${bb.name}` : ""),
    robots: "noindex, nofollow",
    ogImage,
  });

  // ─── Score ──────────────────────────────────────────────────
  const allSections = useMemo(() => chapters.flatMap(ch => ch.sections), [chapters]);
  const approvedCount = allSections.filter(s => s.validation_status === "approved").length;
  const scorePct = allSections.length > 0 ? Math.round((approvedCount / allSections.length) * 100) : 0;

  // ─── Error: not found ──────────────────────────────────────
  if (errorState === "not_found") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-muted p-4">
        <div className="w-full max-w-[400px] rounded-2xl border border-border bg-card p-8 text-center">
          <span className="text-[40px]">🔍</span>
          <h1 className="mt-4 text-[18px] font-bold text-foreground">Lien introuvable</h1>
          <p className="mt-2 text-[13px] text-muted-foreground leading-relaxed">
            Ce lien de partage n'existe pas ou a été supprimé.
          </p>
        </div>
      </div>
    );
  }

  // ─── Error: expired ────────────────────────────────────────
  if (errorState === "expired") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-muted p-4">
        <div className="w-full max-w-[400px] rounded-2xl border border-border bg-card p-8 text-center">
          <span className="text-[40px]">⏰</span>
          <h1 className="mt-4 text-[18px] font-bold text-foreground">Ce lien a expiré</h1>
          <p className="mt-2 text-[13px] text-muted-foreground leading-relaxed">
            Ce lien de partage n'est plus valide.
            {config?.expires_at && (
              <span className="block mt-1">Expiré le {new Date(config.expires_at).toLocaleDateString("fr-FR")}</span>
            )}
          </p>
          <p className="mt-4 text-[12px] text-muted-foreground">Contactez l'agence pour obtenir un nouveau lien.</p>
        </div>
      </div>
    );
  }

  // ─── Password gate ─────────────────────────────────────────
  if (needsPassword && !authenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-muted p-4">
        <div className="w-full max-w-[400px] rounded-2xl border border-border bg-card p-8">
          <div className="text-center mb-6">
            <span className="text-[16px] font-bold text-foreground">
              brand<span className="text-primary">id</span>
            </span>
            <div className="mt-6 mb-2">
              <h1 className="text-[20px] font-bold text-foreground">Accès protégé</h1>
            </div>
            <p className="text-[13px] text-muted-foreground">
              Ce brand book est protégé par un mot de passe.
            </p>
          </div>
          <div className="space-y-3">
            <div>
              <label className="text-[12px] font-medium text-foreground mb-1.5 block">Mot de passe d'accès</label>
              <Input
                type="password"
                placeholder="Entrez le mot de passe"
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handlePasswordSubmit()}
                className="h-10 text-[13px] focus-visible:ring-primary"
              />
            </div>
            <Button
              onClick={handlePasswordSubmit}
              className="w-full h-10 bg-primary text-primary-foreground hover:bg-primary/90 text-[13px] font-semibold"
            >
              Accéder →
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // ─── Loading ───────────────────────────────────────────────
  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="h-8 w-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!config || !brandBook) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-muted p-4">
        <div className="w-full max-w-[400px] rounded-2xl border border-border bg-card p-8 text-center">
          <h1 className="text-[18px] font-bold text-foreground">Lien introuvable</h1>
          <p className="mt-2 text-[13px] text-muted-foreground">Ce lien de partage n'existe pas.</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="flex h-screen flex-col bg-background overflow-hidden">
        {/* ─── TOPBAR ───────────────────────────────────────── */}
        <header className="sticky top-0 z-[100] h-[56px] bg-background">
          <div className="flex h-full items-center px-4 md:px-8">
            {/* Left */}
            <div className="flex items-center gap-2">
              <span className="text-[16px] font-bold text-foreground" style={{ letterSpacing: "-0.01em" }}>
                brand<span className="text-primary">id</span>
              </span>
              {bb.primary_color && (
                <>
                  <span className="text-muted-foreground/40 mx-1">·</span>
                  <div
                    className="flex h-[22px] w-[22px] items-center justify-center rounded-full text-[9px] font-bold text-white"
                    style={{ backgroundColor: bb.primary_color }}
                  >
                    {bb.name.charAt(0)}
                  </div>
                </>
              )}
            </div>

            {/* Center */}
            <div className="flex-1 flex items-center justify-center gap-1.5">
              <span className="text-[14px] font-semibold text-foreground hidden md:inline">{bb.name}</span>
              <span className="text-[14px] text-muted-foreground hidden md:inline">· Brand Guidelines</span>
            </div>

            {/* Right */}
            <div className="flex items-center gap-2">
              <ThemeToggle theme={viewerTheme} onChange={setViewerTheme} />
              <span className="badge-orange">Publié</span>
            </div>
          </div>
        </header>

        <div className="flex flex-1 overflow-hidden">
          {/* ─── SIDEBAR ──────────────────────────────────── */}
          <aside className="hidden md:flex w-[260px] shrink-0 flex-col bg-white m-3 rounded-[24px] overflow-y-auto max-h-[calc(100vh-80px)]">
            <nav className="flex-1 p-2 space-y-0.5">
              {chapters.map(ch => (
                <div key={ch.id}>
                  <button
                    onClick={() => toggleChapter(ch.id)}
                    className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-[12px] font-semibold text-foreground hover:bg-secondary/50 transition-colors"
                  >
                    <span>{ch.title}</span>
                    {expanded[ch.id] ? <ChevronDown className="h-3 w-3 text-muted-foreground" /> : <ChevronRight className="h-3 w-3 text-muted-foreground" />}
                  </button>
                  {expanded[ch.id] && (
                    <div className="ml-3 space-y-0.5">
                      {ch.sections.map(s => (
                        <button
                          key={s.id}
                          onClick={() => scrollToSection(s.id)}
                          className={cn(
                            "flex w-full items-center gap-2 rounded-r-lg px-2.5 py-1.5 text-[12px] transition-colors",
                            activeSection === s.id
                              ? "border-l-2 border-primary bg-primary/[0.06] font-semibold text-primary"
                              : "border-l-2 border-transparent text-foreground/70 hover:text-foreground hover:bg-secondary/30"
                          )}
                        >
                          <div className={cn("h-[5px] w-[5px] rounded-full shrink-0", statusDot(s.validation_status))} />
                          <span className="flex-1 text-left truncate">{s.title}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </nav>

            {/* Score bar */}
            <div className="p-3 mt-2">
              <p className="text-[10px] font-medium text-muted-foreground mb-1.5">Score du brand book</p>
              <div className="flex items-center gap-2">
                <div className="flex-1 h-1.5 rounded-full bg-secondary overflow-hidden">
                  <div className="h-full rounded-full bg-primary transition-all duration-500" style={{ width: `${scorePct}%` }} />
                </div>
                <span className="text-[11px] font-semibold text-foreground">{scorePct}%</span>
              </div>
            </div>

            <div className="px-3 pb-3">
              <p className="text-[10px] text-muted-foreground/50 text-center">Créé avec brandid.online</p>
            </div>
          </aside>

          {/* ─── CONTENT ──────────────────────────────────── */}
          <main id="public-content" className="flex-1 overflow-y-auto p-3 viewer-themed">
            {chapters.map(ch => (
              <div key={ch.id} className="mb-3">
                {/* Chapter card */}
                <div className="bg-white rounded-[24px] p-8 md:p-10 mb-3">
                  <h2 className="text-[26px] font-bold text-foreground" style={{ letterSpacing: "-0.02em" }}>
                    {ch.title}
                  </h2>
                  <div className="flex items-center gap-2 mt-2">
                    <div className="flex gap-1">
                      {ch.sections.map(s => (
                        <div key={s.id} className={cn("h-[3px] w-6 rounded-sm", statusDot(s.validation_status))} />
                      ))}
                    </div>
                    <span className="text-[11px] text-muted-foreground">
                      {ch.sections.filter(s => s.validation_status === "approved").length}/{ch.sections.length} validées
                    </span>
                  </div>
                </div>

                {/* Sections — chacune une carte blanche flottante */}
                {ch.sections.map(s => (
                  <section key={s.id} data-sid={s.id} data-stitle={s.title} className="bg-white rounded-[24px] p-8 md:p-10 mb-3">
                    <div className="mb-6">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/50 mb-1">{ch.title}</p>
                      <div className="flex items-center gap-3">
                        <h3 className="text-[22px] font-bold text-foreground" style={{ letterSpacing: "-0.01em" }}>
                          {s.title}
                        </h3>
                        <div className={cn("h-2 w-2 rounded-full shrink-0", statusDot(s.validation_status))} />
                      </div>
                    </div>

                    {/* Blocks */}
                    {s.blocks.length > 0 ? (
                      <div className="space-y-3">
                        {s.blocks.map(block => (
                          <div key={block.id} className="rounded-[16px] bg-[#F5F4F2] p-4">
                            <ReadOnlyBlock block={block} />
                          </div>
                        ))}
                      </div>
                    ) : (
                      /* Fallback to content_json */
                      <div className="rounded-[16px] bg-[#F5F4F2] p-6">
                        {s.content_type === "colors" && s.content_json?.colors ? (
                          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                            {(s.content_json.colors as any[]).map((c: any, i: number) => (
                              <div key={i}>
                                <div className="aspect-square rounded-[16px]" style={{ backgroundColor: c.hex || c }} />
                                <p className="mt-1.5 text-[11px] font-medium text-foreground">{c.name || ""}</p>
                                <p className="text-[10px] text-muted-foreground uppercase">{c.hex || c}</p>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="text-[14px] text-muted-foreground leading-relaxed">
                            {typeof s.content_json === "object" && s.content_json?.text
                              ? s.content_json.text
                              : "Contenu à venir…"}
                          </div>
                        )}
                      </div>
                    )}
                  </section>
                ))}
              </div>
            ))}

            {chapters.length === 0 && (
              <div className="text-center py-20 bg-white rounded-[24px]">
                <p className="text-[14px] text-muted-foreground">Aucun contenu publié.</p>
              </div>
            )}
          </main>
        </div>

        {/* ─── MOBILE MENU BUTTON ──────────────────────────── */}
        <button
          onClick={() => setMobileMenu(true)}
          className="md:hidden fixed bottom-6 left-6 z-[200] flex h-10 w-10 items-center justify-center rounded-full bg-foreground text-background shadow-lg"
        >
          <Menu className="h-5 w-5" />
        </button>

        {/* Mobile drawer */}
        {mobileMenu && (
          <div className="md:hidden fixed inset-0 z-[300] bg-background/80 backdrop-blur-sm" onClick={() => setMobileMenu(false)}>
            <div className="absolute inset-y-0 left-0 w-[280px] bg-card border-r border-border p-4 overflow-y-auto animate-slideInLeft" onClick={e => e.stopPropagation()}>
              <div className="flex items-center justify-between mb-4">
                <span className="text-[14px] font-bold text-foreground">{bb.name}</span>
                <button onClick={() => setMobileMenu(false)}><X className="h-4 w-4 text-muted-foreground" /></button>
              </div>
              {chapters.map(ch => (
                <div key={ch.id} className="mb-2">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground px-2 py-2">{ch.title}</p>
                  {ch.sections.map(s => (
                    <button
                      key={s.id}
                      onClick={() => scrollToSection(s.id)}
                      className={cn(
                        "flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-[12px]",
                        activeSection === s.id ? "bg-secondary text-foreground font-medium" : "text-muted-foreground hover:text-foreground"
                      )}
                    >
                      <div className={cn("h-1.5 w-1.5 rounded-full shrink-0", statusDot(s.validation_status))} />
                      <span className="truncate">{s.title}</span>
                    </button>
                  ))}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default PublicViewerPage;
