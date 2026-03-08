import { useParams, Link } from "react-router-dom";
import TopBar from "@/components/shared/TopBar";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Upload, Image, FileText, Download, Grid3X3, List } from "lucide-react";
import { useState } from "react";

const mockAssets = [
  { id: "1", name: "logo-primary.svg", type: "Logo", size: "24 KB", updated: "Il y a 2h" },
  { id: "2", name: "logo-white.png", type: "Logo", size: "48 KB", updated: "Il y a 3h" },
  { id: "3", name: "brand-pattern.svg", type: "Pattern", size: "12 KB", updated: "Hier" },
  { id: "4", name: "social-banner.png", type: "Social", size: "320 KB", updated: "Il y a 2j" },
  { id: "5", name: "icon-set.zip", type: "Icons", size: "1.2 MB", updated: "Il y a 3j" },
  { id: "6", name: "brand-guidelines.pdf", type: "Document", size: "4.5 MB", updated: "Il y a 5j" },
];

const BrandAssetsPage = () => {
  const { slug } = useParams();
  const [view, setView] = useState<"grid" | "list">("grid");

  return (
    <div className="min-h-screen bg-background">
      <TopBar />
      <main className="mx-auto max-w-5xl px-4 py-8 lg:px-6">
        <Link to={`/brand/${slug}`} className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6">
          <ArrowLeft className="h-4 w-4" /> Retour à la marque
        </Link>

        <div className="flex items-center justify-between mb-8 animate-slideUp">
          <div>
            <h1 className="font-display text-2xl font-bold text-foreground">Assets</h1>
            <p className="text-sm text-muted-foreground">{mockAssets.length} fichiers</p>
          </div>
          <div className="flex gap-2">
            <div className="flex rounded-lg border border-border overflow-hidden">
              <button onClick={() => setView("grid")} className={`p-2 ${view === "grid" ? "bg-secondary" : "bg-card"}`}>
                <Grid3X3 className="h-4 w-4 text-muted-foreground" />
              </button>
              <button onClick={() => setView("list")} className={`p-2 ${view === "list" ? "bg-secondary" : "bg-card"}`}>
                <List className="h-4 w-4 text-muted-foreground" />
              </button>
            </div>
            <Button variant="premium" className="gap-2">
              <Upload className="h-4 w-4" /> Uploader
            </Button>
          </div>
        </div>

        {view === "grid" ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {mockAssets.map((asset, i) => (
              <div
                key={asset.id}
                className="group rounded-xl border border-border bg-card p-4 hover:border-primary/30 transition-all animate-slideUp cursor-pointer"
                style={{ animationDelay: `${i * 50}ms` }}
              >
                <div className="flex h-24 items-center justify-center rounded-lg bg-secondary mb-3">
                  {asset.type === "Document" ? (
                    <FileText className="h-8 w-8 text-muted-foreground" />
                  ) : (
                    <Image className="h-8 w-8 text-muted-foreground" />
                  )}
                </div>
                <p className="text-sm font-medium text-foreground truncate">{asset.name}</p>
                <div className="flex items-center justify-between mt-1">
                  <span className="text-xs text-muted-foreground">{asset.size}</span>
                  <button className="opacity-0 group-hover:opacity-100 transition-opacity">
                    <Download className="h-3.5 w-3.5 text-muted-foreground hover:text-foreground" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-border bg-card divide-y divide-border">
            {mockAssets.map((asset, i) => (
              <div
                key={asset.id}
                className="flex items-center gap-4 px-4 py-3 hover:bg-secondary/50 transition-colors animate-slideUp"
                style={{ animationDelay: `${i * 40}ms` }}
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-secondary shrink-0">
                  {asset.type === "Document" ? (
                    <FileText className="h-5 w-5 text-muted-foreground" />
                  ) : (
                    <Image className="h-5 w-5 text-muted-foreground" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">{asset.name}</p>
                  <p className="text-xs text-muted-foreground">{asset.type}</p>
                </div>
                <span className="text-xs text-muted-foreground">{asset.size}</span>
                <span className="text-xs text-muted-foreground">{asset.updated}</span>
                <Button variant="ghost" size="sm">
                  <Download className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default BrandAssetsPage;
