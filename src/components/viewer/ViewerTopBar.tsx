import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft, BarChart3, Diamond, MessageCircle, Play, ExternalLink,
  Settings, Search, Download, FileCode, FileJson, Printer, Send,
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
import { FEATURES } from "@/config/features";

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
  onSendReview?: () => void;
  viewerTheme?: ViewerTheme;
  onViewerThemeChange?: (theme: ViewerTheme) => void;
}

const safeName = (n: string) =>
  n.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "tokens";

const ViewerTopBar = ({
  slug, brandBookId, projectName, primaryColor, approvedCount, totalSections,
  commentCount, showComments, onToggleComments, showPublish, onTogglePublish, onPresent, onSendReview,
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
    <header className="sticky top-0 z-[100] h-[56px] bg-[#EDEDEC] no-print" data-print-hide="true">
      <div className="flex h-full items-center px-4">
        {/* Left */}
        <div className="flex w-[240px] items-center gap-3 shrink-0">
          <button onClick={() => navigate("/dashboard")} className="flex items-center gap-1 text-sm text-[#6B6967] hover:text-[#1A1A18] transition-colors">
            <ArrowLeft className="h-3.5 w-3.5" /> Retour
          </button>
          <span className="text-[rgba(0,0,0,0.15)]">|</span>
          <span className="text-sm font-bold text-[#1A1A18]" style={{ letterSpacing: "-0.01em" }}>
            brandid
          </span>
        </div>

        {/* Center */}
        <div className="flex flex-1 items-center justify-center gap-3">
          <div className="flex h-6 w-6 items-center justify-center rounded-md text-[10px] font-bold text-white" style={{ backgroundColor: primaryColor }}>
            {projectName.charAt(0)}
          </div>
          <span className="text-sm font-semibold text-[#1A1A18]">{projectName}</span>
          <span className="text-sm text-[#9E9A97]">· Brand Guidelines</span>
          <div className="flex items-center gap-2 ml-2">
            <div className="w-32 h-1.5 rounded-full bg-black/[0.08] overflow-hidden">
              <div className="h-full rounded-full bg-[#FF6600] transition-all duration-500" style={{ width: `${pct}%` }} />
            </div>
            <span className="text-xs text-[#6B6967]">{approvedCount}/{totalSections}</span>
          </div>
        </div>

        {/* Right */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={() => window.dispatchEvent(new CustomEvent("brandid:open-cmdk"))}
            className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs text-[#6B6967] hover:text-[#1A1A18] transition-colors"
            title="Recherche (⌘K)"
          >
            <Search className="h-3.5 w-3.5" />
            <span>Rechercher</span>
            <kbd className="ml-1 rounded bg-[#F5F4F2] px-1 py-px text-[9px] font-medium text-[#9E9A97]">⌘K</kbd>
          </button>

          <div className="mx-1 h-5 w-px bg-black/10" />

          {FEATURES.analytics && (
            <Button variant="ghost" size="sm" onClick={() => navigate(`/brand/${slug}/analytics`)} className="gap-1 text-sm text-[#6B6967]">
              <BarChart3 className="h-3.5 w-3.5" /> Analytics
            </Button>
          )}
          <Button variant="ghost" size="sm" onClick={() => navigate(`/brand/${slug}/assets`)} className="gap-1 text-sm text-[#6B6967]">
            <Diamond className="h-3.5 w-3.5" /> Assets
          </Button>

          {/* Export dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="gap-1 text-sm text-[#6B6967]"
                title="Exporter"
              >
                <Download className="h-3.5 w-3.5" /> Exporter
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
            className={`relative flex h-8 w-8 items-center justify-center rounded-full transition-colors ${showComments ? "bg-[#FF6600] text-white" : "text-[#6B6967] hover:bg-black/[0.05]"}`}
          >
            <MessageCircle className="h-4 w-4" />
            {commentCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-destructive text-[8px] font-bold text-destructive-foreground">
                {commentCount}
              </span>
            )}
          </button>

          <div className="mx-1 h-5 w-px bg-black/10" />

          <Button variant="ghost" size="sm" onClick={onPresent} className="gap-1 text-sm text-[#6B6967]">
            <Play className="h-3.5 w-3.5" /> Présenter
          </Button>

          {viewerTheme && onViewerThemeChange && (
            <ThemeToggle theme={viewerTheme} onChange={onViewerThemeChange} />
          )}

          <div className="mx-1 h-5 w-px bg-black/10" />

          <Button variant="ghost" size="icon" onClick={onTogglePublish} className="h-9 w-9 text-[#6B6967]" title="Paramètres du projet">
            <Settings className="h-4 w-4" />
          </Button>
          {onSendReview && (
            <Button variant="ghost" size="sm" onClick={onSendReview} className="gap-1 text-sm text-[#6B6967]">
              <Send className="h-3.5 w-3.5" /> Envoyer en revue
            </Button>
          )}
          <Button
            variant={showPublish ? "black" : "default"}
            size="sm"
            onClick={onTogglePublish}
            className="gap-1"
          >
            <ExternalLink className="h-3.5 w-3.5" /> Publier
          </Button>
        </div>
      </div>
    </header>
  );
};

export default ViewerTopBar;
