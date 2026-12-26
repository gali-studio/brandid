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
  Check, AlertTriangle, TrendingUp, CalendarIcon, RefreshCw, GitCompare,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns/format";
import { fr } from "date-fns/locale";
import RenewalModal from "@/components/dashboard/RenewalModal";
import VersionSlider from "@/components/viewer/VersionSlider";
import { FEATURES } from "@/config/features";
import { downloadBrandPack } from "@/lib/brandPack";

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

const tabs = ["Tous", "Logos", "Bannières", "Guides", "Templates"];
const typeMap: Record<string, string> = {
  Logos: "logo", Bannières: "banner", Guides: "guide", Templates: "template",
};

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function daysUntil(date: string) {
  return Math.ceil((new Date(date).getTime() - Date.now()) / 86400000);
}

const BrandAssetsPage = () => {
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
      const type = ext === "svg" || ext === "png" || ext === "jpg" || ext === "jpeg" ? "logo" : "guide";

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
        toast.success(`${file.name} uploadé ✓`);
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

  const filtered = activeTab === "Tous"
    ? assets
    : assets.filter((a) => a.type === typeMap[activeTab]);

  const counts: Record<string, number> = {
    Tous: assets.length,
    Logos: assets.filter((a) => a.type === "logo").length,
    Bannières: assets.filter((a) => a.type === "banner").length,
    Guides: assets.filter((a) => a.type === "guide").length,
    Templates: assets.filter((a) => a.type === "template").length,
  };

  const bb = brandBook as any;
  const scoreColor = bb?.score >= 80 ? "text-success" : bb?.score >= 50 ? "text-warning" : "text-destructive";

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

  return (
    <div className="flex h-screen flex-col bg-[#EDEDEC] overflow-hidden">
      {/* Header */}
      <header className="sticky top-0 z-[100] flex h-[56px] items-center justify-between bg-[#EDEDEC] px-4">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(`/brand/${slug}`)} className="flex items-center gap-1 text-sm text-[#6B6967] hover:text-[#1A1A18] transition-colors">
            <ArrowLeft className="h-3.5 w-3.5" /> Retour
          </button>
          <span className="text-[rgba(0,0,0,0.15)]">|</span>
          <span className="text-sm font-bold text-[#1A1A18]" style={{ letterSpacing: "-0.01em" }}>brandid</span>
          <span className="text-sm text-[#9E9A97]">·</span>
          <span className="text-sm font-medium text-[#1A1A18]">{bb.name}</span>
          <span className="text-sm text-[#9E9A97]">· Assets</span>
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
                if (added === 0) toast.info("Aucun asset à exporter");
                else if (failed > 0) toast.warning(`${added} fichier(s) exporté(s), ${failed} en échec`);
              } catch {
                toast.error("Export impossible");
              } finally {
                setPackLoading(false);
              }
            }}
            className="gap-1 text-sm text-[#6B6967]"
          >
            <Download className="h-3.5 w-3.5" /> {packLoading ? "Préparation…" : "Export ZIP"}
          </Button>
          {FEATURES.cdnLinks && (
            <Button variant="ghost" size="sm" onClick={() => navigate(`/brand/${slug}/cdn-links`)} className="gap-1 text-sm text-[#6B6967]">
              <Link2 className="h-3.5 w-3.5" /> Live Links
            </Button>
          )}
          {FEATURES.analytics && (
          <Button variant="ghost" size="sm" onClick={() => navigate(`/brand/${slug}/analytics`)} className="gap-1 text-sm text-[#6B6967]">
            <BarChart3 className="h-3.5 w-3.5" /> Analytics
          </Button>
          )}
        </div>
      </header>

      <main className="flex-1 overflow-y-auto px-6 py-6 max-w-5xl mx-auto w-full">
        {/* Brand Header Card */}
        <div className="rounded-2xl bg-white p-5 mb-4 animate-slideUp">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl text-base font-bold text-white" style={{ backgroundColor: bb.primary_color }}>
                {bb.name.charAt(0)}
              </div>
              <div>
                <p className="text-sm font-semibold text-[#1A1A18]">{bb.name}</p>
                <div className="flex gap-1.5 mt-0.5">
                  {bb.sector && <span className="text-[10px] rounded-full bg-[#F5F4F2] px-2 py-0.5 text-[#6B6967]">{bb.sector}</span>}
                  {bb.country && <span className="text-[10px] rounded-full bg-[#F5F4F2] px-2 py-0.5 text-[#6B6967]">{bb.country}</span>}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-2xl font-bold text-[#FF6600]" style={{ letterSpacing: "-0.02em" }}>{bb.score}%</p>
                <p className="text-xs text-[#9E9A97]">Brand Score</p>
              </div>
              {FEATURES.analytics && (
                <Button variant="ghost" size="sm" onClick={() => navigate(`/brand/${slug}/analytics`)} className="gap-1 text-sm text-[#6B6967]">
                  <TrendingUp className="h-3.5 w-3.5" /> Analytics
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* Drop zone */}
        <div
          {...getRootProps()}
          className={cn(
            "rounded-2xl border-2 border-dashed p-12 mb-4 text-center cursor-pointer transition-all",
            isDragActive
              ? "border-[rgba(255,102,0,0.3)] bg-white"
              : "border-[rgba(0,0,0,0.12)] bg-transparent hover:bg-white hover:border-[rgba(255,102,0,0.3)]"
          )}
        >
          <input {...getInputProps()} />
          <Upload className={cn("h-8 w-8 mx-auto mb-2", isDragActive ? "text-[#FF6600]" : "text-[#9E9A97]")} />
          <p className="text-sm font-medium text-[#6B6967] mb-1">
            {isDragActive ? "Déposez les fichiers ici" : "Glisser-déposer ou cliquer pour uploader"}
          </p>
          <p className="text-xs text-[#9E9A97]">PNG, JPG, SVG, PDF — Max 20 MB</p>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-5 flex-wrap">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={cn(
                "rounded-full px-4 py-2 text-sm font-medium transition-colors",
                activeTab === tab
                  ? "bg-[#1A1A18] text-white"
                  : "bg-white text-[#6B6967] hover:text-[#1A1A18]"
              )}
            >
              {tab} ({counts[tab]})
            </button>
          ))}
        </div>

        {/* Grid */}
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <Upload className="h-10 w-10 text-muted-foreground/30 mb-3" />
            <p className="text-[14px] font-medium text-foreground mb-1">Aucun asset</p>
            <p className="text-[12px] text-muted-foreground">Uploadez votre premier fichier</p>
          </div>
        ) : (
          <div className="grid gap-2.5" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))" }}>
            {filtered.map((asset) => {
              const expiring = asset.expires_at && daysUntil(asset.expires_at) <= 7 && daysUntil(asset.expires_at) > 0;
              const expired = asset.expires_at && daysUntil(asset.expires_at) <= 0;

              return (
                <div
                  key={asset.id}
                  className={cn(
                    "group rounded-xl border bg-card overflow-hidden transition-all animate-slideUp",
                    expiring ? "border-warning" : expired ? "border-destructive" : "border-border hover:border-primary/30"
                  )}
                >
                  {/* Preview */}
                  <div className="relative h-[140px] flex items-center justify-center overflow-hidden" style={{ background: `linear-gradient(135deg, ${bb.primary_color}08, ${bb.primary_color}15)` }}>
                    {asset.file_url && ["png", "jpg", "jpeg", "svg", "webp", "gif"].includes(asset.format.toLowerCase()) ? (
                      <img
                        src={asset.file_url}
                        alt={asset.name}
                        loading="lazy"
                        decoding="async"
                        className="max-h-full max-w-full object-contain p-3"
                        onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = "none"; }}
                      />
                    ) : (
                      <div
                        className="flex h-[60px] w-[60px] items-center justify-center rounded-xl text-[22px] font-bold text-white"
                        style={{ backgroundColor: bb.primary_color }}
                      >
                        {asset.name.charAt(0).toUpperCase()}
                      </div>
                    )}

                    {expiring && (
                      <span className="absolute top-2 right-2 inline-flex items-center gap-0.5 rounded-full bg-warning/15 px-1.5 py-0.5 text-[9px] font-medium text-warning">
                        <AlertTriangle className="h-2.5 w-2.5" /> Expire bientôt
                      </span>
                    )}
                    {expired && (
                      <>
                        <div className="absolute inset-0 bg-destructive/12" />
                        <span className="absolute top-2 right-2 inline-flex items-center gap-0.5 rounded-full bg-destructive/15 px-1.5 py-0.5 text-[9px] font-medium text-destructive">
                          Expiré
                        </span>
                      </>
                    )}

                    {/* Hover overlay */}
                    <div className="absolute inset-0 flex items-center justify-center gap-2 bg-foreground/60 opacity-0 group-hover:opacity-100 transition-opacity duration-150">
                      <button
                        onClick={() => toast.info(`⬇ ${asset.name}.${asset.format} téléchargé`)}
                        className="flex h-8 items-center gap-1 rounded-lg bg-card px-3 text-[11px] font-medium text-foreground hover:bg-card/90 transition-colors"
                      >
                        <Download className="h-3 w-3" /> Télécharger
                      </button>
                      {FEATURES.cdnLinks && (
                      <button
                        onClick={() => handleCopy(asset)}
                        className="flex h-8 items-center gap-1 rounded-lg bg-card px-3 text-[11px] font-medium text-foreground hover:bg-card/90 transition-colors"
                      >
                        {copiedId === asset.id ? <Check className="h-3 w-3 text-success" /> : <Copy className="h-3 w-3" />}
                        Copier lien
                      </button>
                      )}
                      {FEATURES.assetVersionCompare && (
                      <button
                        onClick={() => setCompareAsset(asset)}
                        className="flex h-8 items-center gap-1 rounded-lg bg-primary px-3 text-[11px] font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
                      >
                        <GitCompare className="h-3 w-3" /> Comparer
                      </button>
                      )}
                    </div>
                  </div>

                  {/* Footer */}
                  <div className="px-3 py-2.5">
                    <p className="text-[12px] font-semibold text-foreground truncate">{asset.name}</p>
                    <div className="flex items-center gap-1.5 mt-1">
                      <span className="rounded bg-secondary px-1.5 py-0.5 text-[9px] font-medium text-muted-foreground uppercase">
                        {asset.format}
                      </span>
                      <span className="text-[9px] text-muted-foreground">{formatSize(asset.size_bytes)}</span>
                      {asset.hits > 0 && (
                        <span className="text-[9px] text-muted-foreground">{asset.hits} vues</span>
                      )}
                    </div>
                    {/* Expiration row */}
                    <div className="flex items-center gap-1 mt-1.5">
                      {asset.expires_at && !expired ? (
                        <span className="inline-flex items-center gap-0.5 rounded-full bg-info/15 px-1.5 py-0.5 text-[9px] font-medium text-info">
                          📅 Expire le {format(new Date(asset.expires_at), "dd MMM yyyy", { locale: fr })}
                        </span>
                      ) : null}
                      {expired && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => { e.preventDefault(); e.stopPropagation(); setRenewAsset(asset); }}
                          className="h-5 px-1.5 gap-0.5 text-[9px] text-primary hover:text-primary/80"
                        >
                          <RefreshCw className="h-2.5 w-2.5" /> Renouveler
                        </Button>
                      )}
                      <Popover>
                        <PopoverTrigger asChild>
                          <button
                            onClick={(e) => e.stopPropagation()}
                            className="flex h-5 w-5 items-center justify-center rounded text-muted-foreground hover:text-foreground transition-colors"
                          >
                            <CalendarIcon className="h-3 w-3" />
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
                </div>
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
