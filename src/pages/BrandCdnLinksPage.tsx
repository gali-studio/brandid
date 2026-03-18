import { useParams, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { ArrowLeft, Plus, Link2, Copy, Check, ChevronDown, ChevronUp, BarChart3, Trash2, X, AlertTriangle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useUser } from "@/hooks/useUser";
import { toast } from "sonner";
import PlanGate from "@/components/shared/PlanGate";

interface CdnLink {
  id: string;
  slug: string;
  format: string;
  hits: number;
  referers: any[];
  created_at: string;
}

const FORMATS = ["svg", "png", "pdf", "auto"];
const ASSET_TYPES = ["Logo", "Symbole", "Favicon", "Typographie", "Autre"];

const BrandCdnLinksPage = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { workspace, subscription } = useUser();

  const [brandBook, setBrandBook] = useState<any>(null);
  const [links, setLinks] = useState<CdnLink[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  // Form state
  const [newSlug, setNewSlug] = useState("");
  const [newFormat, setNewFormat] = useState("auto");
  const [newType, setNewType] = useState("Logo");
  const [creating, setCreating] = useState(false);

  const isStarter = subscription?.plan === "starter";

  useEffect(() => {
    const fetch = async () => {
      if (!workspace) return;
      const { data: bb } = await supabase
        .from("brand_books")
        .select("*")
        .eq("slug", slug!)
        .eq("workspace_id", workspace.id)
        .maybeSingle();
      if (!bb) { setLoading(false); return; }
      setBrandBook(bb);

      const { data } = await supabase
        .from("live_cdn_links")
        .select("*")
        .eq("brand_book_id", (bb as any).id)
        .order("created_at", { ascending: false });
      setLinks((data as CdnLink[]) || []);
      setLoading(false);
    };
    fetch();
  }, [workspace, slug]);

  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;

  const handleCreate = async () => {
    if (!newSlug.trim() || !brandBook) return;
    setCreating(true);
    const cleanSlug = newSlug.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");

    const { data, error } = await supabase
      .from("live_cdn_links")
      .insert({
        brand_book_id: (brandBook as any).id,
        slug: cleanSlug,
        format: newFormat === "auto" ? "svg" : newFormat,
      } as any)
      .select()
      .single();

    if (error) { toast.error(error.message); }
    else {
      toast.success("Lien créé ✓");
      setLinks(prev => [data as CdnLink, ...prev]);
      setNewSlug("");
      setNewType("Logo");
      setNewFormat("auto");
      setShowForm(false);
    }
    setCreating(false);
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from("live_cdn_links").delete().eq("id", id);
    if (error) { toast.error(error.message); return; }
    toast.success("Lien supprimé");
    setLinks(prev => prev.filter(l => l.id !== id));
    setConfirmDelete(null);
  };

  const handleCopy = async (url: string, id: string) => {
    await navigator.clipboard.writeText(url);
    setCopied(id);
    toast.success("Copié ✓");
    setTimeout(() => setCopied(null), 1500);
  };

  const totalHits = links.reduce((s, l) => s + l.hits, 0);
  const uniqueReferers = new Set(links.flatMap(l => (l.referers || []).map((r: any) => r.source || r))).size;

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
        <button onClick={() => navigate("/dashboard")} className="text-[12px] text-primary hover:underline">Retour</button>
      </div>
    );
  }

  const pageContent = (
    <div className="flex flex-col h-screen bg-background overflow-hidden">
      {/* Header */}
      <header className="h-[52px] shrink-0 flex items-center justify-between px-4 border-b border-border bg-card">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(`/brand/${slug}`)} className="flex items-center gap-1.5 text-[12px] text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft className="h-3.5 w-3.5" /> Viewer
          </button>
          <div className="h-4 w-px bg-border" />
          <span className="text-[13px] font-semibold text-foreground">Live CDN Links</span>
          <span className="rounded-full bg-accent px-2 py-0.5 text-[10px] font-bold text-accent-foreground">✦ Pro</span>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-[11px] font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
        >
          <Plus className="h-3.5 w-3.5" /> Nouveau lien
        </button>
      </header>

      <main className="flex-1 overflow-y-auto p-6 space-y-6 max-w-4xl mx-auto w-full">
        {/* Stats */}
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: "Liens actifs", value: links.length },
            { label: "Accès total ce mois", value: totalHits },
            { label: "Domaines sources", value: uniqueReferers },
          ].map(stat => (
            <div key={stat.label} className="rounded-xl border border-border bg-card p-4">
              <p className="text-[11px] text-muted-foreground uppercase font-semibold">{stat.label}</p>
              <p className="text-[28px] font-bold text-foreground tracking-tight">{stat.value}</p>
            </div>
          ))}
        </div>

        {/* New link form */}
        {showForm && (
          <div className="rounded-xl border-2 border-primary bg-accent p-5 space-y-4 animate-in fade-in-0 slide-in-from-top-2 duration-200">
            <div className="flex items-center justify-between">
              <h3 className="text-[13px] font-semibold text-foreground">Nouveau Live Link</h3>
              <button onClick={() => setShowForm(false)} className="text-muted-foreground hover:text-foreground"><X className="h-4 w-4" /></button>
            </div>
            <div className="grid grid-cols-[1fr_140px_120px] gap-3">
              <div>
                <label className="text-[11px] text-muted-foreground mb-1 block">Nom du lien</label>
                <input
                  value={newSlug}
                  onChange={(e) => setNewSlug(e.target.value.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, ""))}
                  placeholder="logo-principal"
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-[12px] focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>
              <div>
                <label className="text-[11px] text-muted-foreground mb-1 block">Type d'asset</label>
                <select
                  value={newType}
                  onChange={(e) => setNewType(e.target.value)}
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-[12px] focus:outline-none focus:ring-1 focus:ring-primary"
                >
                  {ASSET_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="text-[11px] text-muted-foreground mb-1 block">Format</label>
                <select
                  value={newFormat}
                  onChange={(e) => setNewFormat(e.target.value)}
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-[12px] focus:outline-none focus:ring-1 focus:ring-primary uppercase"
                >
                  {FORMATS.map(f => <option key={f} value={f}>{f === "auto" ? "Auto (recommandé)" : f.toUpperCase()}</option>)}
                </select>
              </div>
            </div>

            {/* URL preview */}
            {newSlug && (
              <div className="rounded-lg bg-foreground px-3.5 py-2.5">
                <p className="text-[12px] font-mono text-background break-all">
                  {supabaseUrl}/storage/v1/object/public/assets/{(brandBook as any).id}/{newSlug}
                </p>
                <p className="text-[10px] text-muted-foreground mt-1 italic">
                  Cette URL ne changera jamais, même si vous remplacez l'asset.
                </p>
              </div>
            )}

            <div className="flex gap-2 justify-end">
              <button onClick={() => setShowForm(false)} className="rounded-lg border border-border px-4 py-2 text-[12px] text-foreground hover:bg-secondary transition-colors">
                Annuler
              </button>
              <button
                onClick={handleCreate}
                disabled={!newSlug.trim() || creating}
                className="rounded-lg bg-primary px-4 py-2 text-[12px] font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-40 transition-colors"
              >
                {creating ? "Création…" : "Créer le lien"}
              </button>
            </div>
          </div>
        )}

        {/* Links list */}
        {links.length === 0 ? (
          <div className="text-center py-16">
            <span className="text-[64px]">🔗</span>
            <p className="text-[16px] font-semibold text-foreground mt-3 mb-1">Aucun Live Link créé</p>
            <p className="text-[13px] text-muted-foreground mb-4">
              Créez votre premier lien stable pour logo, favicon ou typographie.
            </p>
            <button
              onClick={() => setShowForm(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-[12px] font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
            >
              <Plus className="h-3.5 w-3.5" /> Créer un lien
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            {links.map(link => {
              const url = `${supabaseUrl}/storage/v1/object/public/assets/${(brandBook as any).id}/${link.slug}`;
              const isExpanded = expanded === link.id;
              const referers = (link.referers || []) as { source: string; count: number }[];

              return (
                <div key={link.id} className="rounded-xl border border-border bg-card overflow-hidden transition-all">
                  {/* Compact */}
                  <button
                    onClick={() => setExpanded(isExpanded ? null : link.id)}
                    className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-secondary/30 transition-colors"
                  >
                    <Link2 className="h-4 w-4 text-muted-foreground shrink-0" />
                    <span className="text-[13px] font-mono font-medium text-foreground flex-1 truncate">/{link.slug}</span>
                    <span className="rounded-full bg-secondary px-2 py-0.5 text-[10px] font-medium text-muted-foreground uppercase">{link.format}</span>
                    <span className="text-[11px] text-muted-foreground">{link.hits} accès</span>
                    <span className="text-[10px] text-muted-foreground">{new Date(link.created_at).toLocaleDateString("fr-FR")}</span>
                    {isExpanded ? <ChevronUp className="h-3.5 w-3.5 text-muted-foreground" /> : <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />}
                  </button>

                  {/* Expanded */}
                  {isExpanded && (
                    <div className="px-4 pb-4 pt-1 space-y-3 border-t border-border animate-in fade-in-0 slide-in-from-top-1 duration-150">
                      {/* URL + copy */}
                      <div className="flex items-center gap-2">
                        <input readOnly value={url} className="flex-1 rounded-lg border border-border bg-secondary/30 px-3 py-2 text-[11px] font-mono text-foreground" />
                        <button
                          onClick={() => handleCopy(url, link.id)}
                          className={`shrink-0 rounded-lg px-3 py-2 text-[11px] font-medium transition-colors ${
                            copied === link.id ? "bg-success/10 text-success" : "bg-secondary text-foreground hover:bg-secondary/80"
                          }`}
                        >
                          {copied === link.id ? <Check className="h-3.5 w-3.5" /> : <><Copy className="h-3.5 w-3.5 inline mr-1" />Copier</>}
                        </button>
                      </div>

                      {/* Note */}
                      <p className="text-[12px] italic text-muted-foreground">
                        Se met à jour automatiquement quand vous marquez un nouvel asset comme actuel
                      </p>

                      {/* Referers */}
                      {referers.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {referers.slice(0, 3).map((ref, i) => (
                            <span key={i} className="inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-1 text-[10px] font-medium text-muted-foreground">
                              🔗 {ref.source}
                              {ref.count > 0 && <span className="text-foreground font-semibold">{ref.count}</span>}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Actions */}
                      <div className="flex gap-2">
                        <button
                          onClick={() => navigate(`/brand/${slug}/analytics`)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-[11px] font-medium text-foreground hover:bg-secondary transition-colors"
                        >
                          <BarChart3 className="h-3.5 w-3.5" /> Voir les accès
                        </button>
                        <button
                          onClick={() => setConfirmDelete(link.id)}
                          className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[11px] font-medium text-destructive hover:bg-destructive/10 transition-colors"
                          style={{ backgroundColor: "hsl(0 86% 97%)" }}
                        >
                          <Trash2 className="h-3.5 w-3.5" /> Supprimer
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Delete confirm modal */}
      {confirmDelete && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-foreground/50 backdrop-blur-sm">
          <div className="w-[320px] rounded-xl border border-border bg-card p-5 space-y-3">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-destructive" />
              <h3 className="text-[14px] font-semibold text-foreground">Supprimer ce lien ?</h3>
            </div>
            <p className="text-[12px] text-muted-foreground">
              Cette action est irréversible. L'URL cessera de fonctionner immédiatement.
            </p>
            <div className="flex gap-2 justify-end">
              <button onClick={() => setConfirmDelete(null)} className="rounded-lg border border-border px-3 py-1.5 text-[12px] text-foreground hover:bg-secondary transition-colors">
                Annuler
              </button>
              <button
                onClick={() => handleDelete(confirmDelete)}
                className="rounded-lg bg-destructive px-3 py-1.5 text-[12px] font-semibold text-destructive-foreground hover:bg-destructive/90 transition-colors"
              >
                Supprimer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  if (isStarter) {
    return (
      <PlanGate plan="Pro" onUpgrade={() => navigate("/pricing")}>
        {pageContent}
      </PlanGate>
    );
  }

  return pageContent;
};

export default BrandCdnLinksPage;
