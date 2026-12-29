import { usePageMeta } from "@/hooks/usePageMeta";
import { readableOn } from "@/lib/color-utils";
import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useDropzone } from "react-dropzone";
import { supabase } from "@/integrations/supabase/client";
import { userAssetPath } from "@/lib/storagePath";
import { useUser } from "@/hooks/useUser";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  ArrowLeft, Download, Link2, BarChart3, Upload, Copy,
  Check, AlertTriangle, CalendarIcon, RefreshCw, GitCompare,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns/format";
import { fr } from "date-fns/locale";
import RenewalModal from "@/components/dashboard/RenewalModal";
import VersionSlider from "@/components/viewer/VersionSlider";
import { FEATURES } from "@/config/features";
import { downloadBrandPack } from "@/lib/brandPack";
import { downloadAsset } from "@/lib/downloadAsset";
import { ASSET_TYPES, guessAssetType, isLightArtwork } from "@/lib/assetType";

interface Asset {
  id: string;
  name: string;
  type: string;
  format: string;
  size_bytes: number;
  file_url: string | null;
  cdn_url: string | null;
  hits: number;
  expires_at: string | null;
  created_at: string;
}

const tabs = ["Tous", ...ASSET_TYPES.map((t) => t.tab)];

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} o`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} Ko`;
  return `${(bytes / (1024 * 1024)).toFixed(1).replace(".", ",")} Mo`;
}

function daysUntil(date: string) {
  return Math.ceil((new Date(date).getTime() - Date.now()) / 86400000);
}

const BrandAssetsPage = () => {
  usePageMeta({ title: "Fichiers", robots: "noindex, nofollow" });
  const { slug } = useParams();
  const navigate = useNavigate();
  const { workspace } = useUser();

  const [brandBook, setBrandBook] = useState<any>(null);
  const [assets, setAssets] = useState<Asset[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("Tous");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [renewAsset, setRenewAsset] = useState<Asset | null>(null);
  const [compareAsset, setCompareAsset] = useState<Asset | null>(null);
  const [packLoading, setPackLoading] = useState(false);

  const fetchData = useCallback(async () => {
    if (!workspace) return;
    const { data: bb } = await supabase
      .from("brand_books")
      .select("*")
      .eq("slug", slug!)
      .eq("workspace_id", workspace.id)
      .maybeSingle();

    if (!bb) { setLoading(false); return; }
    setBrandBook(bb);

    const { data: a } = await supabase
      .from("assets")
      .select("*")
      .eq("brand_book_id", (bb as any).id)
      .order("created_at", { ascending: false });

    setAssets((a || []) as any);
    setLoading(false);
  }, [workspace, slug]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    if (!brandBook || !workspace) return;
    const bb = brandBook as any;

    for (const file of acceptedFiles) {
      const ext = file.name.split(".").pop()?.toLowerCase() || "png";
      const type = guessAssetType(file.name);

      // 1. Upload binary to Storage
      const path = await userAssetPath(`${workspace.id}/${bb.id}/${Date.now()}-${file.name}`);
      const { error: uploadError } = await supabase.storage
        .from("assets")
        .upload(path, file, { cacheControl: "3600", upsert: false });

      if (uploadError) {
        toast.error(`${file.name}: ${uploadError.message}`);
        continue;
      }

      // 2. Get public URL
      const { data: { publicUrl } } = supabase.storage.from("assets").getPublicUrl(path);

      // 3. Create DB record
      const { error } = await supabase.from("assets").insert({
        brand_book_id: bb.id,
        name: file.name.replace(/\.[^.]+$/, ""),
        type,
        format: ext,
        size_bytes: file.size,
        file_url: publicUrl,
      } as any);

      if (error) {
        toast.error(error.message);
        // Clean up storage on DB failure
        await supabase.storage.from("assets").remove([path]);
      } else {
        toast.success(`${file.name} ajouté`);
      }
    }
    fetchData();
  }, [brandBook, workspace, fetchData]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "image/*": [".png", ".jpg", ".jpeg", ".svg", ".webp"], "application/pdf": [".pdf"] },
  });

  const handleCopy = async (asset: Asset) => {
    const url = asset.cdn_url || `${window.location.origin}/cdn/${asset.id}`;
    await navigator.clipboard.writeText(url);
    setCopiedId(asset.id);
    toast.success("Lien CDN copié !");
    setTimeout(() => setCopiedId(null), 1500);
  };

  const typeOfTab = ASSET_TYPES.find((t) => t.tab === activeTab)?.value;
  const filtered = typeOfTab ? assets.filter((a) => a.type === typeOfTab) : assets;
  const counts: Record<string, number> = { Tous: assets.length };
  for (const t of ASSET_TYPES) counts[t.tab] = assets.filter((a) => a.type === t.value).length;

  const changeType = async (asset: Asset, type: string) => {
    setAssets((prev) => prev.map((a) => (a.id === asset.id ? { ...a, type } : a)));
    const { error } = await supabase.from("assets").update({ type } as any).eq("id", asset.id);
    if (error) {
      setAssets((prev) => prev.map((a) => (a.id === asset.id ? { ...a, type: asset.type } : a)));
      toast.error("Type non enregistré. Réessayez.");
    }
  };

  const bb = brandBook as any;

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
        <button onClick={() => navigate("/dashboard")} className="text-xs text-brand-ink hover:underline">Retour</button>
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col bg-page overflow-hidden">
      {/* Header */}
      <header className="sticky top-0 z-[100] flex h-[56px] shrink-0 items-center justify-between border-b border-line bg-white px-4">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(`/brand/${slug}`)} className="flex items-center gap-1 text-sm text-ink-soft hover:text-ink transition-colors">
            <ArrowLeft className="h-3.5 w-3.5" /> {bb.name}
          </button>
          <div className="h-5 w-px bg-black/10" />
          <span className="text-sm font-semibold text-ink">Fichiers</span>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            disabled={packLoading || !brandBook}
            onClick={async () => {
              if (!brandBook) return;
              setPackLoading(true);
              try {
                const { added, failed } = await downloadBrandPack(brandBook.id, brandBook.name);
                if (added === 0) toast.info("Aucun fichier à télécharger");
                else if (failed > 0) toast.warning(`${added} fichier(s) téléchargé(s), ${failed} en échec`);
              } catch {
                toast.error("Téléchargement impossible");
              } finally {
                setPackLoading(false);
              }
            }}
            className="gap-1 text-sm text-ink-soft"
          >
            <Download className="h-3.5 w-3.5" /> {packLoading ? "Préparation…" : "Tout télécharger"}
          </Button>
          {FEATURES.cdnLinks && (
            <Button variant="ghost" size="sm" onClick={() => navigate(`/brand/${slug}/cdn-links`)} className="gap-1 text-sm text-ink-soft">
              <Link2 className="h-3.5 w-3.5" /> Live Links
            </Button>
          )}
          {FEATURES.analytics && (
          <Button variant="ghost" size="sm" onClick={() => navigate(`/brand/${slug}/analytics`)} className="gap-1 text-sm text-ink-soft">
            <BarChart3 className="h-3.5 w-3.5" /> Analytics
          </Button>
          )}
        </div>
      </header>

      <main className="flex-1 overflow-y-auto px-6 py-6 max-w-5xl mx-auto w-full">
        <h1 className="text-object font-semibold text-ink">Fichiers de {bb.name}</h1>
        <p className="mt-1 text-sm text-ink-soft">Logos, visuels et guides, prêts à télécharger.</p>

        {/* Dépôt : une ligne, pour laisser la place aux fichiers */}
        <div
          {...getRootProps()}
          className={cn(
            "mt-6 flex min-h-16 cursor-pointer items-center gap-3 rounded-xl border border-dashed px-5 py-3 transition-colors",
            isDragActive ? "border-brand bg-brand-soft" : "border-line-strong hover:bg-white",
          )}
        >
          <input {...getInputProps()} />
          <Upload className="h-5 w-5 shrink-0 text-ink-soft" aria-hidden />
          <p className="text-sm font-semibold text-ink">
            {isDragActive ? "Déposez les fichiers ici" : "Ajouter des fichiers"}
            <span className="block text-small font-normal text-ink-soft sm:ml-2 sm:inline">Glissez-les ici ou cliquez. PNG, JPG, SVG, WebP ou PDF.</span>
          </p>
        </div>

        <div className="mb-5 mt-6 flex gap-6 overflow-x-auto border-b border-line">
          {tabs.map((tab) => (
            <button key={tab} type="button" aria-pressed={activeTab === tab} onClick={() => setActiveTab(tab)} className="tab-line">
              {tab} <span className="ml-1.5 text-ink-faint">{counts[tab]}</span>
            </button>
          ))}
        </div>

        {/* Grid */}
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <Upload className="h-10 w-10 text-ink-faint mb-3" />
            <p className="text-sm font-medium text-foreground mb-1">Aucun fichier</p>
            <p className="text-xs text-muted-foreground">Déposez votre premier fichier ci-dessus</p>
          </div>
        ) : (
          <div className="cells grid-cols-2 lg:grid-cols-3">
            {filtered.map((asset) => {
              const expiring = asset.expires_at && daysUntil(asset.expires_at) <= 7 && daysUntil(asset.expires_at) > 0;
              const expired = asset.expires_at && daysUntil(asset.expires_at) <= 0;

              return (
                <article key={asset.id} className="flex flex-col">
                  {/* Preview */}
                  <div className={cn("relative flex h-36 items-center justify-center overflow-hidden border-b border-line sm:h-48", isLightArtwork(asset.name) ? "bg-night" : "bg-inset")}>
                    {asset.file_url && ["png", "jpg", "jpeg", "svg", "webp", "gif"].includes(asset.format.toLowerCase()) ? (
                      <img
                        src={asset.file_url}
                        alt={asset.name}
                        loading="lazy"
                        decoding="async"
                        className="max-h-full max-w-full object-contain p-6"
                        onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = "none"; }}
                      />
                    ) : (
                      <div
                        className="flex h-[60px] w-[60px] items-center justify-center rounded-xl text-heading font-bold text-white"
                        style={{ backgroundColor: bb.primary_color }}
                      >
                        {asset.name.charAt(0).toUpperCase()}
                      </div>
                    )}

                    {expiring && (
                      <span className="absolute top-2 right-2 inline-flex items-center gap-0.5 rounded-full bg-warning/15 px-1.5 py-0.5 text-xs font-medium text-warning">
                        <AlertTriangle className="h-2.5 w-2.5" /> Expire bientôt
                      </span>
                    )}
                    {expired && (
                      <>
                        <div className="absolute inset-0 bg-destructive/12" />
                        <span className="absolute top-2 right-2 inline-flex items-center gap-0.5 rounded-full bg-destructive/15 px-1.5 py-0.5 text-xs font-medium text-danger">
                          Expiré
                        </span>
                      </>
                    )}

                  </div>

                  {/* Footer */}
                  <div className="flex flex-1 flex-col p-4 sm:p-5">
                    <div className="meta flex items-center gap-1">
                      <select
                        value={asset.type}
                        onChange={(e) => void changeType(asset, e.target.value)}
                        aria-label={`Type de ${asset.name}`}
                        className="-ml-1 min-h-11 cursor-pointer rounded-md bg-transparent px-1 hover:bg-inset md:min-h-7"
                      >
                        {ASSET_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                      </select>
                      <span>· {asset.format.toUpperCase()} · {formatSize(asset.size_bytes)}</span>
                    </div>
                    <h2 className="mt-0.5 truncate text-base font-semibold text-ink">{asset.name}</h2>
                    <div className="mt-auto flex flex-wrap items-center gap-x-4 pt-2">
                      <button
                        type="button"
                        className="action-link"
                        aria-label={`Télécharger ${asset.name}`}
                        onClick={() => downloadAsset(asset).catch(() => toast.error(`${asset.name} : téléchargement impossible`))}
                      >
                        Télécharger <Download className="h-4 w-4" aria-hidden />
                      </button>
                      {FEATURES.cdnLinks && (
                        <button type="button" className="action-link" onClick={() => handleCopy(asset)}>
                          {copiedId === asset.id ? <Check className="h-4 w-4 text-success" aria-hidden /> : <Copy className="h-4 w-4" aria-hidden />} Copier le lien
                        </button>
                      )}
                      {FEATURES.assetVersionCompare && (
                        <button type="button" className="action-link" onClick={() => setCompareAsset(asset)}>
                          <GitCompare className="h-4 w-4" aria-hidden /> Comparer
                        </button>
                      )}
                      {asset.expires_at && !expired ? (
                        <span className="inline-flex items-center gap-0.5 rounded-full bg-info/15 px-1.5 py-0.5 text-xs font-medium text-info">
                          Expire le {format(new Date(asset.expires_at), "dd MMM yyyy", { locale: fr })}
                        </span>
                      ) : null}
                      {expired && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => { e.preventDefault(); e.stopPropagation(); setRenewAsset(asset); }}
                          className="h-5 px-1.5 gap-0.5 text-xs text-brand-ink hover:text-primary/80"
                        >
                          <RefreshCw className="h-2.5 w-2.5" /> Renouveler
                        </Button>
                      )}
                      <Popover>
                        <PopoverTrigger asChild>
                          <button
                            onClick={(e) => e.stopPropagation()}
                            aria-label={`Date de fin de ${asset.name}`}
                            title="Définir une date de fin"
                            className="ml-auto flex h-11 w-11 items-center justify-center rounded-full text-ink-faint transition-colors hover:bg-inset hover:text-ink md:h-8 md:w-8"
                          >
                            <CalendarIcon className="h-4 w-4" />
                          </button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={asset.expires_at ? new Date(asset.expires_at) : undefined}
                            onSelect={async (date) => {
                              if (!date) return;
                              await supabase.from("assets").update({ expires_at: date.toISOString() } as any).eq("id", asset.id);
                              toast.success("Date d'expiration mise à jour ✓");
                              fetchData();
                            }}
                            className="p-3 pointer-events-auto"
                          />
                        </PopoverContent>
                      </Popover>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      <RenewalModal
        open={!!renewAsset}
        onClose={() => setRenewAsset(null)}
        asset={renewAsset}
        onUpdated={fetchData}
      />

      {FEATURES.assetVersionCompare && compareAsset && (
        <VersionSlider
          assetName={compareAsset.name}
          oldVersion={{
            label: "v1",
            date: format(new Date(compareAsset.created_at), "dd MMM yyyy", { locale: fr }),
            size: formatSize(compareAsset.size_bytes),
            uploader: "Équipe",
            color: bb.primary_color,
          }}
          newVersion={{
            label: "v2",
            date: format(new Date(), "dd MMM yyyy", { locale: fr }),
            size: formatSize(compareAsset.size_bytes),
            uploader: "Équipe",
            color: bb.primary_color,
          }}
          onClose={() => setCompareAsset(null)}
          onRestore={() => { toast.success("Version restaurée"); setCompareAsset(null); }}
          onKeep={() => { toast.success("Version actuelle conservée"); setCompareAsset(null); }}
        />
      )}
    </div>
  );
};

export default BrandAssetsPage;
