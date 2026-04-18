import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft, BarChart3, Diamond, MessageCircle, Play, ExternalLink,
  Settings, Search, Download, FileCode, FileJson, Printer,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
  DropdownMenuLabel, DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import {
  fetchBrandBookTokens,
  generateCSS,
  generateStyleDictionaryJSON,
  downloadFile,
} from "@/lib/exportTokens";
import ThemeToggle from "@/components/viewer/ThemeToggle";
import type { ViewerTheme } from "@/hooks/useViewerTheme";

interface ViewerTopBarProps {
  slug: string;
  brandBookId?: string;
  projectName: string;
  primaryColor: string;
  approvedCount: number;
  totalSections: number;
  commentCount: number;
  showComments: boolean;
  onToggleComments: () => void;
  showPublish: boolean;
  onTogglePublish: () => void;
  onPresent: () => void;
  viewerTheme?: ViewerTheme;
  onViewerThemeChange?: (theme: ViewerTheme) => void;
}

const safeName = (n: string) =>
  n.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "tokens";

const ViewerTopBar = ({
  slug, brandBookId, projectName, primaryColor, approvedCount, totalSections,
  commentCount, showComments, onToggleComments, showPublish, onTogglePublish, onPresent,
  viewerTheme, onViewerThemeChange,
}: ViewerTopBarProps) => {
  const navigate = useNavigate();
  const pct = totalSections > 0 ? Math.round((approvedCount / totalSections) * 100) : 0;
  const [exporting, setExporting] = useState<null | "css" | "json" | "pdf">(null);

  const handleExportCSS = async () => {
    if (!brandBookId) return;
    setExporting("css");
    try {
      const tokens = await fetchBrandBookTokens(brandBookId);
      const total =
        tokens.layers.reference.length +
        tokens.layers.semantic.length +
        tokens.layers.component.length;
      if (total === 0) {
        toast.error("Aucun token trouvé dans ce brand book.");
        return;
      }
      downloadFile(`${safeName(projectName)}-tokens.css`, "text/css", generateCSS(tokens));
      toast.success(`Export CSS · ${total} variables`);
    } catch (e: any) {
      toast.error("Erreur export CSS : " + (e?.message ?? "inconnue"));
    } finally {
      setExporting(null);
    }
  };

  const handleExportJSON = async () => {
    if (!brandBookId) return;
    setExporting("json");
    try {
      const tokens = await fetchBrandBookTokens(brandBookId);
      const total =
        tokens.layers.reference.length +
        tokens.layers.semantic.length +
        tokens.layers.component.length;
      if (total === 0) {
        toast.error("Aucun token trouvé dans ce brand book.");
        return;
      }
      downloadFile(
        `${safeName(projectName)}-tokens.json`,
        "application/json",
        generateStyleDictionaryJSON(tokens),
      );
      toast.success(`Export JSON · ${total} tokens (Style Dictionary)`);
    } catch (e: any) {
      toast.error("Erreur export JSON : " + (e?.message ?? "inconnue"));
    } finally {
      setExporting(null);
    }
  };

  const handleExportPDF = () => {
    setExporting("pdf");
    // Give the browser a tick to dismiss the dropdown before opening print dialog
    setTimeout(() => {
      window.print();
      setExporting(null);
    }, 150);
  };

  return (
    <header className="sticky top-0 z-[100] h-[56px] bg-background no-print" data-print-hide="true">
      <div className="flex h-full items-center px-4">
        {/* Left */}
        <div className="flex w-[240px] items-center gap-3 shrink-0">
          <button onClick={() => navigate("/dashboard")} className="flex items-center gap-1.5 text-[12px] text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft className="h-3.5 w-3.5" /> Retour
          </button>
          <div className="h-4 w-px bg-surface-container-highest" />
          <span className="text-[16px] font-bold text-foreground" style={{ letterSpacing: "-0.01em" }}>
            brand<span className="text-primary">id</span>
          </span>
        </div>

        {/* Center */}
        <div className="flex flex-1 items-center justify-center gap-3">
          <div className="flex h-[22px] w-[22px] items-center justify-center rounded-md text-[9px] font-bold text-white" style={{ backgroundColor: primaryColor }}>
            {projectName.charAt(0)}
          </div>
          <span className="text-[13px] font-semibold text-foreground">{projectName}</span>
          <span className="text-[12px] text-muted-foreground">· Brand Guidelines</span>
          <div className="flex items-center gap-2 ml-2">
            <div className="w-[52px] h-1 rounded-full bg-surface-container-highest overflow-hidden">
              <div className="h-full rounded-full bg-success transition-all duration-500" style={{ width: `${pct}%` }} />
            </div>
            <span className="text-[11px] text-muted-foreground">{approvedCount}/{totalSections}</span>
          </div>
        </div>

        {/* Right */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => window.dispatchEvent(new CustomEvent("brandid:open-cmdk"))}
            className="hidden sm:inline-flex h-7 items-center gap-1.5 rounded-full bg-surface-container-high/60 px-3 text-[11px] text-muted-foreground hover:text-foreground transition-colors"
            title="Recherche (⌘K)"
          >
            <Search className="h-3 w-3" />
            <span>Rechercher</span>
            <kbd className="ml-1 rounded bg-white px-1 py-px text-[9px] font-medium text-muted-foreground">⌘K</kbd>
          </button>
          <Button variant="ghost" size="sm" onClick={() => navigate(`/brand/${slug}/analytics`)} className="h-7 gap-1 text-[11px] text-muted-foreground hover:bg-surface-container-high">
            <BarChart3 className="h-3 w-3" /> Analytics
          </Button>
          <Button variant="ghost" size="sm" onClick={() => navigate(`/brand/${slug}/assets`)} className="h-7 gap-1 text-[11px] text-muted-foreground hover:bg-surface-container-high">
            <Diamond className="h-3 w-3" /> Assets
          </Button>

          {/* Export dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="h-7 gap-1 text-[11px] text-muted-foreground hover:bg-surface-container-high"
                title="Exporter"
              >
                <Download className="h-3 w-3" /> Exporter
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-60">
              <DropdownMenuLabel className="text-[10px] uppercase tracking-wider text-muted-foreground">
                Design tokens
              </DropdownMenuLabel>
              <DropdownMenuItem onClick={handleExportCSS} disabled={!brandBookId || exporting === "css"}>
                <FileCode className="mr-2 h-3.5 w-3.5" />
                <div className="flex flex-col">
                  <span className="text-[12px]">CSS variables</span>
                  <span className="text-[10px] text-muted-foreground">:root {"{ --token: value }"}</span>
                </div>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleExportJSON} disabled={!brandBookId || exporting === "json"}>
                <FileJson className="mr-2 h-3.5 w-3.5" />
                <div className="flex flex-col">
                  <span className="text-[12px]">JSON · Style Dictionary</span>
                  <span className="text-[10px] text-muted-foreground">Compatible Theo / Figma Tokens</span>
                </div>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuLabel className="text-[10px] uppercase tracking-wider text-muted-foreground">
                Document
              </DropdownMenuLabel>
              <DropdownMenuItem onClick={handleExportPDF} disabled={exporting === "pdf"}>
                <Printer className="mr-2 h-3.5 w-3.5" />
                <div className="flex flex-col">
                  <span className="text-[12px]">PDF · Imprimer</span>
                  <span className="text-[10px] text-muted-foreground">Vue print du brand book</span>
                </div>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <button
            onClick={onToggleComments}
            className={`relative flex h-7 w-7 items-center justify-center rounded-[14px] transition-colors ${showComments ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-surface-container-high"}`}
          >
            <MessageCircle className="h-3.5 w-3.5" />
            {commentCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-destructive text-[8px] font-bold text-destructive-foreground">
                {commentCount}
              </span>
            )}
          </button>
          {viewerTheme && onViewerThemeChange && (
            <ThemeToggle theme={viewerTheme} onChange={onViewerThemeChange} />
          )}
          <Button variant="ghost" size="sm" onClick={onPresent} className="h-7 gap-1 text-[11px] text-muted-foreground hover:bg-surface-container-high">
            <Play className="h-3 w-3" /> Présenter
          </Button>
          <Button variant="ghost" size="icon" onClick={() => navigate(`/brand/${slug}/settings`)} className="h-7 w-7 text-muted-foreground hover:bg-surface-container-high" title="Paramètres">
            <Settings className="h-3.5 w-3.5" />
          </Button>
          <Button
            size="sm"
            onClick={onTogglePublish}
            className={`h-8 gap-1 text-[11px] rounded-full px-4 ${showPublish ? "bg-foreground text-background" : "bg-primary text-primary-foreground hover:bg-[#E55A00]"}`}
          >
            <ExternalLink className="h-3 w-3" /> Publier
          </Button>
        </div>
      </div>
    </header>
  );
};

export default ViewerTopBar;
