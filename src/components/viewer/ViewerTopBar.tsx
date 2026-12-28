import { readableOn } from "@/lib/color-utils";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft, BarChart3, FolderOpen, MessageCircle, Play, ExternalLink,
  Settings, Search, CircleHelp, FileCode, FileJson, Printer, Send, MoreHorizontal, Moon, Sun, ListTree,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import Tip from "@/components/onboarding/Tip";
import { replayTour } from "@/lib/tours";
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
  onPrint: () => void;
  onSendReview?: () => void;
  onEditStructure?: () => void;
  viewerTheme?: ViewerTheme;
  onViewerThemeChange?: (theme: ViewerTheme) => void;
}

const safeName = (n: string) =>
  n.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "tokens";

const ViewerTopBar = ({
  slug, brandBookId, projectName, primaryColor, approvedCount, totalSections,
  commentCount, showComments, onToggleComments, showPublish, onTogglePublish, onPresent, onPrint, onSendReview, onEditStructure,
  viewerTheme, onViewerThemeChange,
}: ViewerTopBarProps) => {
  const navigate = useNavigate();
  const pct = totalSections > 0 ? Math.round((approvedCount / totalSections) * 100) : 0;
  const [exporting, setExporting] = useState<null | "css" | "json">(null);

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

  return (
    <header className="z-30 h-[56px] shrink-0 border-b border-line bg-white no-print">
      <div className="flex h-full items-center gap-2 px-2 md:gap-4 md:px-4">
        <button
          onClick={() => navigate("/dashboard")}
          aria-label="Mes marques"
          className="flex h-11 min-w-11 shrink-0 items-center justify-center gap-1.5 text-sm text-ink-soft transition-colors hover:text-ink md:justify-start"
        >
          <ArrowLeft className="h-4 w-4 md:h-3.5 md:w-3.5" aria-hidden /> <span className="hidden md:inline">Mes marques</span>
        </button>
        <div className="hidden h-5 w-px shrink-0 bg-black/10 md:block" />

        <div className="flex min-w-0 flex-1 items-center gap-3">
          <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-xs font-bold" style={{ backgroundColor: primaryColor, color: readableOn(primaryColor) }}>
            {projectName.charAt(0)}
          </div>
          <h1 className="truncate text-sm font-semibold text-ink">{projectName}</h1>
          <div className="hidden shrink-0 items-center gap-2 lg:flex" title="Sections validées">
            <div className="h-1.5 w-20 overflow-hidden rounded-full bg-line">
              <div className="h-full rounded-full bg-success transition-all duration-500" style={{ width: `${pct}%` }} />
            </div>
            <span className="text-xs text-ink-soft">{approvedCount}/{totalSections} validées</span>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <Tip label="Revoir la visite">
            <button onClick={replayTour} aria-label="Revoir la visite guidée" className="hidden h-9 w-9 items-center justify-center rounded-full text-ink-soft transition-colors hover:bg-inset md:flex">
              <CircleHelp className="h-4 w-4" aria-hidden />
            </button>
          </Tip>
          <Tip label="Rechercher (⌘K)">
          <button
            onClick={() => window.dispatchEvent(new CustomEvent("brandid:open-cmdk"))}
            className="flex h-11 w-11 items-center justify-center rounded-full text-ink-soft md:h-9 md:w-9 hover:bg-black/[0.05] transition-colors"
            aria-label="Rechercher"
          >
            <Search className="h-4 w-4" />
          </button>
          </Tip>
          <Tip label="Commentaires du client">
          <button
            data-tour="commentaires"
            onClick={onToggleComments}
            aria-label={commentCount > 0 ? `Commentaires, ${commentCount} à traiter` : "Commentaires"}
            aria-pressed={showComments}
            className={`relative flex h-11 w-11 items-center md:h-9 md:w-9 justify-center rounded-full transition-colors ${showComments ? "bg-ink text-white" : "text-ink-soft hover:bg-black/[0.05]"}`}
          >
            <MessageCircle className="h-4 w-4" />
            {commentCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-destructive text-xs font-bold text-destructive-foreground">
                {commentCount}
              </span>
            )}
          </button>
          </Tip>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                aria-label="Plus d'actions"
                title="Plus d'actions"
                className="flex h-11 w-11 items-center justify-center rounded-full text-ink-soft md:h-9 md:w-9 hover:bg-black/[0.05] transition-colors"
              >
                <MoreHorizontal className="h-4 w-4" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-60">
              {onEditStructure && (
                <DropdownMenuItem onClick={onEditStructure}>
                  <ListTree className="mr-2 h-3.5 w-3.5" /> Modifier le plan
                </DropdownMenuItem>
              )}
              <DropdownMenuItem onClick={() => window.setTimeout(replayTour, 200)} className="md:hidden">
                <CircleHelp className="mr-2 h-3.5 w-3.5" /> Revoir la visite
              </DropdownMenuItem>
              <DropdownMenuItem onClick={onPresent}>
                <Play className="mr-2 h-3.5 w-3.5" /> Présenter
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => navigate(`/brand/${slug}/assets`)}>
                <FolderOpen className="mr-2 h-3.5 w-3.5" /> Fichiers
              </DropdownMenuItem>
              {FEATURES.analytics && (
                <DropdownMenuItem onClick={() => navigate(`/brand/${slug}/analytics`)}>
                  <BarChart3 className="mr-2 h-3.5 w-3.5" /> Analytics
                </DropdownMenuItem>
              )}
              {viewerTheme && onViewerThemeChange && (
                <DropdownMenuItem onClick={() => onViewerThemeChange(viewerTheme === "dark" ? "light" : "dark")}>
                  {viewerTheme === "dark" ? <Sun className="mr-2 h-3.5 w-3.5" /> : <Moon className="mr-2 h-3.5 w-3.5" />}
                  {viewerTheme === "dark" ? "Aperçu en mode clair" : "Aperçu en mode sombre"}
                </DropdownMenuItem>
              )}
              <DropdownMenuSeparator />
              <DropdownMenuLabel className="text-label uppercase tracking-wider text-muted-foreground">Exporter</DropdownMenuLabel>
              <DropdownMenuItem onClick={onPrint}>
                <Printer className="mr-2 h-3.5 w-3.5" /> PDF (imprimer)
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleExportCSS} disabled={!brandBookId || exporting === "css"}>
                <FileCode className="mr-2 h-3.5 w-3.5" /> Variables CSS
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleExportJSON} disabled={!brandBookId || exporting === "json"}>
                <FileJson className="mr-2 h-3.5 w-3.5" /> Tokens JSON
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => navigate(`/brand/${slug}/settings`)}>
                <Settings className="mr-2 h-3.5 w-3.5" /> Identité et paramètres
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {onSendReview && (
            <Button data-tour="revue" variant="ghost" size="sm" onClick={onSendReview} className="ml-1 hidden md:inline-flex">
              <Send className="h-3.5 w-3.5" /> Envoyer en revue
            </Button>
          )}
          <Button data-tour="publier" variant={showPublish ? "black" : "default"} size="sm" onClick={onTogglePublish} className="hidden md:inline-flex">
            <ExternalLink className="h-3.5 w-3.5" /> Publier
          </Button>
        </div>
      </div>
    </header>
  );
};

export default ViewerTopBar;
