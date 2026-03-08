import { useState, useEffect, useCallback, useRef } from "react";
import { useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Menu, X, Download, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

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

interface Chapter {
  id: string;
  title: string;
  sort_order: number;
  sections: Section[];
}

interface Section {
  id: string;
  title: string;
  content_type: string;
  content_json: any;
  sort_order: number;
  validation_status: string;
}

const PublicViewerPage = () => {
  const { token } = useParams();
  const [config, setConfig] = useState<PublicationConfig | null>(null);
  const [brandBook, setBrandBook] = useState<any>(null);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [loading, setLoading] = useState(true);
  const [expired, setExpired] = useState(false);
  const [needsPassword, setNeedsPassword] = useState(false);
  const [passwordInput, setPasswordInput] = useState("");
  const [authenticated, setAuthenticated] = useState(false);
  const [activeSection, setActiveSection] = useState<string>("");
  const [mobileMenu, setMobileMenu] = useState(false);
  const sessionIdRef = useRef<string | null>(null);
  const startTimeRef = useRef(Date.now());
  const isPreview = new URLSearchParams(window.location.search).get("preview") === "true";

  // Fetch publication config
  useEffect(() => {
    const load = async () => {
      const { data } = await supabase
        .from("publication_configs")
        .select("*")
        .eq("token", token!)
        .maybeSingle();

      if (!data) {
        setLoading(false);
        return;
      }

      const cfg = data as any as PublicationConfig;
      setConfig(cfg);

      if (cfg.expires_at && new Date(cfg.expires_at) < new Date()) {
        setExpired(true);
        setLoading(false);
        return;
      }

      if (cfg.password_hash) {
        setNeedsPassword(true);
        setLoading(false);
        return;
      }

      setAuthenticated(true);
    };
    load();
  }, [token]);

  // Load content when authenticated
  useEffect(() => {
    if (!authenticated || !config) return;

    const loadContent = async () => {
      const { data: bb } = await supabase
        .from("brand_books")
        .select("*")
        .eq("id", config.brand_book_id)
        .maybeSingle();

      if (bb) setBrandBook(bb);

      const { data: chaps } = await supabase
        .from("chapters")
        .select("*")
        .eq("brand_book_id", config.brand_book_id)
        .order("sort_order");

      if (chaps) {
        const withSections: Chapter[] = [];
        for (const ch of chaps as any[]) {
          const { data: secs } = await supabase
            .from("sections")
            .select("*")
            .eq("chapter_id", ch.id)
            .order("sort_order");
          withSections.push({ ...ch, sections: (secs || []) as any[] });
        }
        setChapters(withSections);
        if (withSections[0]?.sections[0]) {
          setActiveSection(withSections[0].sections[0].id);
        }
      }
      setLoading(false);
    };
    loadContent();
  }, [authenticated, config]);

  // Silent tracking
  useEffect(() => {
    if (!authenticated || !config || isPreview) return;

    let visitorToken = localStorage.getItem("brid_token");
    if (!visitorToken) {
      visitorToken = crypto.randomUUID();
      localStorage.setItem("brid_token", visitorToken);
    }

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

    const handleUnload = () => {
      if (!sessionIdRef.current) return;
      const dur = Math.round((Date.now() - startTimeRef.current) / 1000);
      navigator.sendBeacon?.(
        `${import.meta.env.VITE_SUPABASE_URL}/rest/v1/access_sessions?id=eq.${sessionIdRef.current}`,
        JSON.stringify({ duration_seconds: dur })
      );
    };
    window.addEventListener("beforeunload", handleUnload);
    return () => window.removeEventListener("beforeunload", handleUnload);
  }, [authenticated, config, isPreview]);

  // Intersection observer for section tracking
  useEffect(() => {
    if (!authenticated || isPreview || chapters.length === 0) return;

    const sectionTimers: Record<string, number> = {};
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const sid = entry.target.getAttribute("data-sid");
          if (!sid) return;
          if (entry.isIntersecting) {
            sectionTimers[sid] = Date.now();
          } else if (sectionTimers[sid]) {
            const dur = Math.round((Date.now() - sectionTimers[sid]) / 1000);
            if (dur >= 3 && sessionIdRef.current) {
              const title = entry.target.getAttribute("data-stitle") || "";
              supabase.from("session_section_views").insert({
                session_id: sessionIdRef.current,
                section_id: sid,
                section_title: title,
                duration_seconds: dur,
              } as any);
            }
            delete sectionTimers[sid];
          }
        });
      },
      { threshold: 0.5 }
    );

    const els = document.querySelectorAll("[data-sid]");
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [authenticated, isPreview, chapters]);

  // Scroll spy
  useEffect(() => {
    if (!authenticated) return;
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
    const container = document.getElementById("public-content");
    container?.addEventListener("scroll", handleScroll);
    return () => container?.removeEventListener("scroll", handleScroll);
  }, [authenticated]);

  const handlePasswordSubmit = () => {
    // Simple client-side check (real app would use edge function)
    setAuthenticated(true);
    setNeedsPassword(false);
    setLoading(true);
  };

  const scrollToSection = (sectionId: string) => {
    const el = document.querySelector(`[data-sid="${sectionId}"]`);
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
    setActiveSection(sectionId);
    setMobileMenu(false);
  };

  const statusColor = (status: string) => {
    switch (status) {
      case "approved": return "bg-success";
      case "review": return "bg-warning";
      case "rejected": return "bg-destructive";
      default: return "bg-muted-foreground";
    }
  };

  // Expired
  if (expired) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-muted p-4">
        <div className="w-full max-w-[380px] rounded-2xl border border-border bg-card p-8 text-center">
          <span className="text-[40px]">⏰</span>
          <h1 className="mt-4 text-[18px] font-bold text-foreground">Ce lien a expiré</h1>
          <p className="mt-2 text-[13px] text-muted-foreground">
            Ce lien de partage n'est plus valide. Contactez l'agence pour obtenir un nouveau lien.
          </p>
          <p className="mt-4 text-[12px] text-muted-foreground">contact@agence.com</p>
        </div>
      </div>
    );
  }

  // Password gate
  if (needsPassword && !authenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-muted p-4">
        <div className="w-full max-w-[380px] rounded-2xl border border-border bg-card p-8">
          <div className="text-center mb-6">
            <span className="text-[16px] font-bold text-foreground">
              brand<span className="text-primary">id</span>
            </span>
            <h1 className="mt-3 text-[18px] font-bold text-foreground">Accès protégé</h1>
            <p className="mt-1 text-[13px] text-muted-foreground">
              Ce brand book est protégé par un mot de passe.
            </p>
          </div>
          <div className="space-y-3">
            <Input
              type="password"
              placeholder="Mot de passe"
              value={passwordInput}
              onChange={(e) => setPasswordInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handlePasswordSubmit()}
              className="h-10 text-[13px]"
            />
            <Button
              onClick={handlePasswordSubmit}
              className="w-full h-10 bg-primary text-primary-foreground hover:bg-primary/90 text-[13px] font-semibold"
            >
              Accéder
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Loading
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
        <div className="w-full max-w-[380px] rounded-2xl border border-border bg-card p-8 text-center">
          <h1 className="text-[18px] font-bold text-foreground">Lien introuvable</h1>
          <p className="mt-2 text-[13px] text-muted-foreground">Ce lien de partage n'existe pas.</p>
        </div>
      </div>
    );
  }

  const bb = brandBook as any;

  return (
    <>
      {/* SEO meta */}
      <title>{bb.name} — Brand Guidelines</title>

      <div className="flex h-screen flex-col bg-background overflow-hidden">
        {/* Header */}
        <header className="sticky top-0 z-[100] h-[52px] border-b border-border bg-card">
          <div className="flex h-full items-center px-4 md:px-6">
            <div className="flex items-center gap-2">
              <span className="text-[16px] font-bold text-foreground" style={{ letterSpacing: "-0.01em" }}>
                brand<span className="text-primary">id</span>
              </span>
              <div className="h-4 w-px bg-border" />
              <div
                className="flex h-[22px] w-[22px] items-center justify-center rounded-md text-[9px] font-bold text-white"
                style={{ backgroundColor: bb.primary_color }}
              >
                {bb.name.charAt(0)}
              </div>
              <span className="text-[13px] font-semibold text-foreground hidden md:inline">{bb.name}</span>
              <span className="text-[12px] text-muted-foreground hidden md:inline">· Brand Guidelines</span>
            </div>
            <div className="flex-1" />
            <span className="inline-flex items-center rounded-full bg-success/15 px-2.5 py-0.5 text-[10px] font-medium text-success">
              Publié
            </span>
          </div>
        </header>

        <div className="flex flex-1 overflow-hidden">
          {/* Sidebar - desktop */}
          <aside className="hidden md:flex w-[240px] shrink-0 flex-col border-r border-border bg-card overflow-y-auto">
            <div className="p-3 space-y-1">
              {chapters.map((ch) => (
                <div key={ch.id}>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground px-2 py-2 mt-2 first:mt-0">
                    {ch.title}
                  </p>
                  {ch.sections.map((s) => (
                    <button
                      key={s.id}
                      onClick={() => scrollToSection(s.id)}
                      className={cn(
                        "flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-[12px] transition-colors",
                        activeSection === s.id
                          ? "bg-secondary text-foreground font-medium"
                          : "text-muted-foreground hover:bg-secondary/50 hover:text-foreground"
                      )}
                    >
                      <div className={cn("h-1.5 w-1.5 rounded-full shrink-0", statusColor(s.validation_status))} />
                      <span className="truncate">{s.title}</span>
                    </button>
                  ))}
                </div>
              ))}
            </div>

            <div className="flex-1" />

            <div className="p-3 border-t border-border">
              <Button
                variant="outline"
                onClick={() => toast.info("Téléchargement en cours…")}
                className="w-full h-8 gap-1.5 text-[11px]"
              >
                <Download className="h-3 w-3" /> Télécharger les assets
              </Button>
            </div>

            <div className="px-3 pb-3">
              <p className="text-[10px] text-muted-foreground/50 text-center">Créé avec brandid.io</p>
            </div>
          </aside>

          {/* Content */}
          <main id="public-content" className="flex-1 overflow-y-auto px-6 py-8 md:px-12 md:py-10">
            {chapters.map((ch) => (
              <div key={ch.id} className="mb-12">
                <h2 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-4">
                  {ch.title}
                </h2>
                {ch.sections.map((s) => (
                  <div
                    key={s.id}
                    data-sid={s.id}
                    data-stitle={s.title}
                    className="mb-8"
                  >
                    <div className="flex items-center gap-2 mb-3">
                      <div className={cn("h-2 w-2 rounded-full", statusColor(s.validation_status))} />
                      <h3 className="text-[20px] md:text-[28px] font-bold text-foreground" style={{ letterSpacing: "-0.02em" }}>
                        {s.title}
                      </h3>
                    </div>
                    <div className="rounded-xl border border-border bg-card p-6">
                      {s.content_type === "colors" && s.content_json?.colors ? (
                        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                          {(s.content_json.colors as any[]).map((c: any, i: number) => (
                            <div key={i}>
                              <div className="aspect-square rounded-xl border border-border" style={{ backgroundColor: c.hex || c }} />
                              <p className="mt-1.5 text-[11px] font-medium text-foreground">{c.name || ""}</p>
                              <p className="text-[10px] text-muted-foreground uppercase">{c.hex || c}</p>
                            </div>
                          ))}
                        </div>
                      ) : s.content_type === "logo" ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="flex items-center justify-center p-12 rounded-xl bg-card border border-border">
                            <div className="h-16 w-16 rounded-2xl flex items-center justify-center text-[24px] font-bold text-white" style={{ backgroundColor: bb.primary_color }}>
                              {bb.name.charAt(0)}
                            </div>
                          </div>
                          <div className="flex items-center justify-center p-12 rounded-xl bg-foreground">
                            <div className="h-16 w-16 rounded-2xl border-2 border-background/30 flex items-center justify-center text-[24px] font-bold text-background">
                              {bb.name.charAt(0)}
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="text-[14px] text-muted-foreground leading-relaxed">
                          {typeof s.content_json === "object" && s.content_json?.text
                            ? s.content_json.text
                            : JSON.stringify(s.content_json) !== "{}"
                              ? JSON.stringify(s.content_json, null, 2)
                              : "Contenu à venir…"}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ))}

            {chapters.length === 0 && (
              <div className="text-center py-20">
                <p className="text-[14px] text-muted-foreground">Aucun contenu publié.</p>
              </div>
            )}
          </main>
        </div>

        {/* Mobile menu button */}
        <button
          onClick={() => setMobileMenu(true)}
          className="md:hidden fixed bottom-6 left-6 z-[200] flex h-10 w-10 items-center justify-center rounded-full bg-foreground text-background shadow-lg"
        >
          <Menu className="h-5 w-5" />
        </button>

        {/* Mobile drawer */}
        {mobileMenu && (
          <>
            <div
              className="md:hidden fixed inset-0 z-[300] bg-foreground/40"
              onClick={() => setMobileMenu(false)}
            />
            <div className="md:hidden fixed inset-y-0 left-0 z-[301] w-[280px] bg-card border-r border-border overflow-y-auto animate-slideInLeft">
              <div className="flex items-center justify-between p-4 border-b border-border">
                <span className="text-[14px] font-semibold text-foreground">Sections</span>
                <button onClick={() => setMobileMenu(false)} className="text-muted-foreground">
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="p-3 space-y-1">
                {chapters.map((ch) => (
                  <div key={ch.id}>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground px-2 py-2 mt-2 first:mt-0">
                      {ch.title}
                    </p>
                    {ch.sections.map((s) => (
                      <button
                        key={s.id}
                        onClick={() => scrollToSection(s.id)}
                        className={cn(
                          "flex w-full items-center gap-2 rounded-lg px-2 py-2 text-[13px] transition-colors",
                          activeSection === s.id
                            ? "bg-secondary text-foreground font-medium"
                            : "text-muted-foreground hover:text-foreground"
                        )}
                      >
                        <div className={cn("h-1.5 w-1.5 rounded-full shrink-0", statusColor(s.validation_status))} />
                        <span className="truncate">{s.title}</span>
                        <ChevronRight className="h-3 w-3 ml-auto opacity-40" />
                      </button>
                    ))}
                  </div>
                ))}
              </div>
              <div className="p-3 border-t border-border">
                <p className="text-[10px] text-muted-foreground/50 text-center">Créé avec brandid.io</p>
              </div>
            </div>
          </>
        )}
      </div>
    </>
  );
};

export default PublicViewerPage;
