import { useState, useEffect, useCallback, useRef, useMemo, type CSSProperties } from "react";
import { PDF_EVENT, printWhenReady } from "@/lib/printWhenReady";
import { useChapterKeys } from "@/hooks/useChapterKeys";
import ChapterKeyHint from "@/components/viewer/ChapterKeyHint";
import { numberChapters, withDownloads } from "@/lib/brandFiles";
import { useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { List } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import PlanchesView from "@/components/viewer/PlanchesView";
import { useBrandFont } from "@/lib/brandFont";
import { toLayout, type PublicationLayout } from "@/lib/publication";
import Logo from "@/components/brand/Logo";
import PublicMessage from "@/components/public/PublicMessage";
import { readableOn, safeBrandColor } from "@/lib/color-utils";
import { isBlockEmpty } from "@/lib/blocks";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { usePageMeta } from "@/hooks/usePageMeta";
import ThemeToggle from "@/components/viewer/ThemeToggle";
import { useViewerTheme } from "@/hooks/useViewerTheme";
import { FEATURES } from "@/config/features";
import { ReadOnlyBlock, type Section, type Chapter } from "@/components/viewer/ReadOnlyBlock";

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
  layout: PublicationLayout;
}

const sectionHasContent = (s: Section) =>
  s.blocks.some((b) => !isBlockEmpty(b)) || (s.blocks.length === 0 && !!(s.content_json?.text || s.content_json?.colors?.length));

const PublicViewerPage = () => {
  const { token } = useParams();
  const [config, setConfig] = useState<PublicationConfig | null>(null);
  const [brandBook, setBrandBook] = useState<any>(null);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorState, setErrorState] = useState<"not_found" | "expired" | "licence_expired" | null>(null);
  const [agency, setAgency] = useState<{ name: string; contact: string | null } | null>(null);
  const [needsPassword, setNeedsPassword] = useState(false);
  const [passwordInput, setPasswordInput] = useState("");
  const [authenticated, setAuthenticated] = useState(false);
  const [activeSection, setActiveSection] = useState("");
  const [mobileMenu, setMobileMenu] = useState(false);
  const sessionIdRef = useRef<string | null>(null);
  const startTimeRef = useRef(Date.now());
  const isPreview = new URLSearchParams(window.location.search).get("preview") === "true";
  const { theme: viewerTheme, setTheme: setViewerTheme } = useViewerTheme("light");

  // ─── Load published content (verified server-side) ─────────
  // Une seule fonction serveur : get_public_content vérifie le jeton, la révocation,
  // l'expiration, le statut publié et le déverrouillage. Aucune table lue en direct.
  const unlockKey = `brid_unlock_${token}`;

  const loadPublic = useCallback(async (unlock: string | null) => {
    const { data, error } = await (supabase as any).rpc("get_public_content", {
      p_token: token!,
      p_unlock: unlock,
    });
    const res = (data ?? null) as any;

    if (error || !res || res.error === "not_found") {
      setErrorState("not_found");
      setLoading(false);
      return;
    }
    if (res.error === "licence_expired") {
      setBrandBook(res.brand);
      setAgency(res.agency ?? null);
      setErrorState("licence_expired");
      setLoading(false);
      return;
    }
    if (res.error === "expired") {
      setConfig({ expires_at: res.expires_at } as PublicationConfig);
      setErrorState("expired");
      setLoading(false);
      return;
    }
    if (res.locked) {
      if (unlock) sessionStorage.removeItem(unlockKey);
      setBrandBook(res.brand);
      setNeedsPassword(true);
      setLoading(false);
      return;
    }

    const cfg = res.config;
    setConfig({
      id: cfg.id,
      brand_book_id: res.brand_book.id,
      token: token!,
      scope: cfg.scope,
      selected_ids: cfg.selected_ids ?? [],
      password_hash: cfg.protected ? "__protected__" : null,
      expires_at: cfg.expires_at,
      link_name: cfg.link_name,
      layout: toLayout(cfg.layout),
    });
    setBrandBook(res.brand_book);

    const result = (res.chapters ?? []) as Chapter[];
    setChapters(result);
    if (result[0]?.sections[0]) setActiveSection(result[0].sections[0].id);

    setNeedsPassword(false);
    setAuthenticated(true);
    setLoading(false);
  }, [token, unlockKey]);

  useEffect(() => {
    loadPublic(sessionStorage.getItem(unlockKey));
  }, [loadPublic, unlockKey]);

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
      if (data?.error === "too_many_attempts") {
        toast.error("Trop de tentatives. Réessayez dans 15 minutes.");
        return;
      }
      if (error || !data?.ok || !data?.unlock_token) {
        toast.error("Mot de passe incorrect");
        return;
      }
      sessionStorage.setItem(unlockKey, data.unlock_token);
      setLoading(true);
      await loadPublic(data.unlock_token);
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


  // ─── SEO ────────────────────────────────────────────────────
  const bb = brandBook as any;
  const ogImage = token
    ? `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/og-image?token=${token}`
    : undefined;
  usePageMeta({
    title: bb ? `${bb.name} · Brand book` : "Brand book",
    description: bb?.description || (bb ? `Brand book de ${bb.name}` : ""),
    robots: "noindex, nofollow",
    ogImage,
  });

  // Le lecteur ne voit que ce qui est rempli : ni section vide, ni statut de validation interne.
  const visible = useMemo(
    () =>
      chapters
        .map((ch) => ({ ...ch, sections: ch.sections.filter(sectionHasContent) }))
        .filter((ch) => ch.sections.length > 0),
    [chapters],
  );
  const brandFont = useBrandFont(visible);
  const brandName = (brandBook as any)?.name ?? "";
  const displayed = useMemo(() => numberChapters(withDownloads(visible, brandName)), [visible, brandName]);

  const usesPlates = toLayout(new URLSearchParams(window.location.search).get("rendu") ?? config?.layout) === "planches";
  const typed = useChapterKeys(authenticated && !usesPlates ? displayed.length : 0, (i) => scrollToSection(displayed[i].sections[0].id));

  // PDF : le rendu « Planches » imprimé, sans le chapitre des téléchargements.
  const [printing, setPrinting] = useState(false);
  // Le nom demandé avant le PDF reste dans cette page : il n'est ni envoyé ni conservé.
  const [asking, setAsking] = useState(false);
  const [who, setWho] = useState("");
  useEffect(() => {
    const ask = () => setAsking(true);
    window.addEventListener(PDF_EVENT, ask);
    return () => window.removeEventListener(PDF_EVENT, ask);
  }, []);
  useEffect(() => {
    if (!printing) return;
    const done = () => setPrinting(false);
    window.addEventListener("afterprint", done);
    // En planches, la page s'imprime telle quelle ; sinon on imprime la vue préparée par-dessus.
    printWhenReady(usesPlates ? "main" : ".print-overlay").then(() => usesPlates && done());
    return () => window.removeEventListener("afterprint", done);
  }, [printing, usesPlates]);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-page" role="status" aria-label="Chargement">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand border-t-transparent" />
      </div>
    );
  }

  if (errorState === "licence_expired") {
    return (
      <PublicMessage title={bb?.name ? `Le brand book ${bb.name} est indisponible` : "Brand book indisponible"}>
        <p>Sa licence de publication a expiré. Contactez {agency?.name ?? "l'agence qui l'a réalisé"} pour le consulter à nouveau.</p>
        {agency?.contact && (
          <a href={`mailto:${agency.contact}?subject=${encodeURIComponent(`Brand book ${bb?.name ?? ""}`)}`} className="btn-black mt-2 max-w-full justify-center">
            <span className="truncate">Écrire à {agency.name}</span>
          </a>
        )}
      </PublicMessage>
    );
  }

  if (errorState === "expired") {
    return (
      <PublicMessage title="Ce lien a expiré">
        <p>
          {config?.expires_at && <>Il était valable jusqu'au {new Date(config.expires_at).toLocaleDateString("fr-FR")}. </>}
          Demandez un nouveau lien à l'agence.
        </p>
      </PublicMessage>
    );
  }

  if (needsPassword && !authenticated) {
    return (
      <PublicMessage title={bb?.name ? `Brand book ${bb.name}` : "Accès protégé"}>
        <p>Ce brand book est protégé. Saisissez le mot de passe transmis par l'agence.</p>
        <form
          className="space-y-3 pt-2 text-left"
          onSubmit={(e) => {
            e.preventDefault();
            handlePasswordSubmit();
          }}
        >
          <label htmlFor="access-password" className="block text-small font-medium text-ink">Mot de passe</label>
          <Input
            id="access-password"
            type="password"
            autoComplete="off"
            value={passwordInput}
            onChange={(e) => setPasswordInput(e.target.value)}
          />
          <Button type="submit" disabled={!passwordInput} className="h-12 w-full">Ouvrir le brand book</Button>
        </form>
      </PublicMessage>
    );
  }

  if (errorState === "not_found" || !config || !bb) {
    return (
      <PublicMessage title="Lien introuvable">
        <p>Ce lien n'existe pas ou n'est plus partagé. Vérifiez l'adresse ou contactez l'agence.</p>
      </PublicMessage>
    );
  }

  const brandColor = safeBrandColor(bb.primary_color);
  const onBrand = readableOn(brandColor);

  const navigation = (
    <nav aria-label="Sommaire" className="space-y-4">
      {displayed.map((ch) => (
        <div key={ch.id}>
          <button type="button" onClick={() => scrollToSection(ch.sections[0].id)} className="flex min-h-11 w-full items-center rounded-md px-3 text-left text-small font-semibold text-ink hover:bg-inset md:min-h-8">{ch.title}</button>
          <ul className="mt-1">
            {ch.sections.map((s) => (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={() => scrollToSection(s.id)}
                  aria-current={activeSection === s.id ? "true" : undefined}
                  className={cn(
                    "flex min-h-11 w-full items-center rounded-md px-3 text-left text-small transition-colors md:min-h-8",
                    activeSection === s.id ? "relative bg-inset font-semibold text-ink before:absolute before:left-0 before:h-5 before:w-0.5 before:bg-[var(--marque)]" : "text-ink-soft hover:bg-inset hover:text-ink",
                  )}
                >
                  {s.title}
                </button>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );

  const signature = (
    <a href="/" className="inline-flex min-h-11 items-center gap-1.5 text-xs text-ink-faint hover:text-ink">
      Powered by <Logo to={null} size="sm" className="text-small" />
    </a>
  );

  const askName = asking && (
        <Dialog open onOpenChange={setAsking}>
          <DialogContent className="viewer-card no-print">
            <DialogHeader>
              <DialogTitle>Télécharger le PDF</DialogTitle>
              <DialogDescription>Votre nom, la version et la date sont inscrits en pied de chaque page.</DialogDescription>
            </DialogHeader>
            <form
              className="space-y-4"
              onSubmit={(e) => {
                e.preventDefault();
                if (!who.trim()) return;
                setAsking(false);
                setPrinting(true);
              }}
            >
              <div className="space-y-2">
                <label htmlFor="downloader" className="block text-small font-medium text-ink">Votre nom</label>
                <Input id="downloader" autoComplete="name" maxLength={80} value={who} onChange={(e) => setWho(e.target.value)} className="h-11" />
              </div>
              <button type="submit" disabled={!who.trim()} className="btn-black w-full justify-center disabled:opacity-50">Préparer le PDF</button>
            </form>
          </DialogContent>
        </Dialog>
  );

  // ?rendu= montre l'autre rendu sans changer le réglage : utilisé par l'aperçu du panneau « Publier ».
  const layout = toLayout(new URLSearchParams(window.location.search).get("rendu") ?? config.layout);
  if (layout === "planches") {
    return (
      <>
        <PlanchesView
          downloadedBy={who.trim()}
          name={bb.name}
          description={bb.description}
          color={brandColor}
          chapters={displayed}
          hash
          actions={<ThemeToggle theme={viewerTheme} onChange={setViewerTheme} />}
          signature={signature}
          fallback={(s) => <LegacyContent section={s} />}
        />
        {askName}
      </>
    );
  }

  return (
    <div className="print-flow viewer-themed flex h-[100dvh] flex-col overflow-hidden" style={{ "--marque": brandColor } as CSSProperties}>
      <ChapterKeyHint typed={typed} />
      {askName}
      {printing && (
        <div className="print-overlay fixed inset-0 z-[60] bg-page">
          <PlanchesView name={bb.name} description={bb.description} color={brandColor} downloadedBy={who.trim()} chapters={numberChapters(visible)} fallback={(s) => <LegacyContent section={s} />} />
        </div>
      )}
      <header className="no-print viewer-card flex h-14 shrink-0 items-center gap-3 border-b border-line px-4 md:px-6">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-small font-bold" style={{ background: brandColor, color: onBrand }} aria-hidden>
          {bb.name.charAt(0)}
        </span>
        <p className="min-w-0 flex-1 truncate text-sm font-semibold">{bb.name}</p>
        <ThemeToggle theme={viewerTheme} onChange={setViewerTheme} />
      </header>

      <div className="print-flow flex min-h-0 flex-1">
        {visible.length > 0 && (
          <aside className="no-print viewer-card hidden w-[264px] shrink-0 flex-col border-r border-line md:flex">
            <div className="flex-1 overflow-y-auto px-3 py-5">{navigation}</div>
            <div className="px-6 pb-3">{signature}</div>
          </aside>
        )}

        <main id="public-content" style={brandFont} className="print-flow relative flex-1 overflow-y-auto pb-24 md:pb-10">
          <section className="flex min-h-[260px] flex-col justify-end p-6 md:min-h-[380px] md:p-12" style={{ background: brandColor, color: onBrand }}>
            <h1 className="max-w-3xl break-words text-4xl font-semibold leading-none tracking-[-0.03em] md:text-7xl">{bb.name}</h1>
            {bb.description && <p className="mt-4 max-w-xl text-base">{bb.description}</p>}
          </section>

          {displayed.map((ch) => (
            <div key={ch.id} className="mx-auto max-w-5xl px-4 pt-12 md:px-12 md:pt-16">
              <h2 className="mb-5 text-object font-semibold">{ch.title}</h2>
              <div className="viewer-card overflow-hidden rounded-card border border-line">
              {ch.sections.map((s) => (
                <section key={s.id} data-sid={s.id} data-stitle={s.title} className="print-whole scroll-mt-3 border-t border-line p-5 first:border-t-0 md:p-10">
                  <h3 className="text-heading font-semibold">{s.title}</h3>
                  <div className="mt-6 space-y-6">
                    {s.blocks.length > 0
                      ? s.blocks.map((block) => <ReadOnlyBlock key={block.id} block={block} />)
                      : <LegacyContent section={s} />}
                  </div>
                </section>
              ))}
              </div>
            </div>
          ))}

          {visible.length === 0 && (
            <p className="viewer-card m-4 border border-line rounded-card px-6 py-16 text-center text-sm text-ink-soft">
              L'agence prépare encore ce brand book. Revenez bientôt.
            </p>
          )}
          <div className="flex justify-center py-4 md:hidden">{signature}</div>
        </main>
      </div>

      {visible.length > 0 && (
        <button
          type="button"
          onClick={() => setMobileMenu(true)}
          className="fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] left-1/2 z-40 flex h-12 -translate-x-1/2 items-center gap-2 rounded-full bg-night px-6 text-sm font-semibold text-white shadow-float md:hidden"
        >
          <List className="h-4 w-4" aria-hidden /> Sommaire
        </button>
      )}

      <Dialog open={mobileMenu} onOpenChange={setMobileMenu}>
        <DialogContent className="viewer-card">
          <DialogHeader className="text-left">
            <DialogTitle>Sommaire</DialogTitle>
            <DialogDescription className="sr-only">Chapitres et sections de {bb.name}</DialogDescription>
          </DialogHeader>
          {navigation}
        </DialogContent>
      </Dialog>
    </div>
  );
};

/** Contenu des sections créées avant l'éditeur par blocs. */
const LegacyContent = ({ section }: { section: Section }) => {
  const c = section.content_json ?? {};
  if (Array.isArray(c.colors)) {
    return (
      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
        {c.colors.map((x: any, i: number) => (
          <div key={i}>
            <div className="aspect-square rounded-xl" style={{ backgroundColor: x.hex || x }} />
            <p className="mt-1.5 text-xs font-medium">{x.name || ""}</p>
            <p className="font-mono text-xs">{x.hex || x}</p>
          </div>
        ))}
      </div>
    );
  }
  return <p className="text-sm leading-relaxed">{c.text}</p>;
};

export default PublicViewerPage;
