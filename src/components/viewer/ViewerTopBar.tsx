import { Link } from "react-router-dom";
import { ArrowLeft, BarChart3, ExternalLink, MessageCircle, Play, Search, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import Tip from "@/components/onboarding/Tip";
import HelpMenu from "@/components/layout/HelpMenu";
import type { ViewerTheme } from "@/hooks/useViewerTheme";
import { FEATURES } from "@/config/features";
import BrandTitleMenu from "./BrandTitleMenu";

interface ViewerTopBarProps {
  slug: string;
  brandBookId: string;
  projectName: string;
  primaryColor: string;
  published: boolean;
  approvedCount: number;
  totalSections: number;
  commentCount: number;
  showComments: boolean;
  onToggleComments: () => void;
  showPublish: boolean;
  onTogglePublish: () => void;
  onPresent: () => void;
  onPrint: () => void;
  onSendReview: () => void;
  onEditStructure: () => void;
  viewerTheme: ViewerTheme;
  onViewerThemeChange: (theme: ViewerTheme) => void;
}

const tool = "relative flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-ink-soft transition-colors hover:bg-inset hover:text-ink md:h-9 md:w-9";

/** À gauche, la marque et son menu. À droite, les outils, puis les deux gestes du parcours. */
const ViewerTopBar = ({
  slug, brandBookId, projectName, primaryColor, published, approvedCount, totalSections,
  commentCount, showComments, onToggleComments, showPublish, onTogglePublish, onPresent, onPrint, onSendReview, onEditStructure,
  viewerTheme, onViewerThemeChange,
}: ViewerTopBarProps) => {
  const pct = totalSections > 0 ? Math.round((approvedCount / totalSections) * 100) : 0;

  return (
    <header className="no-print z-30 flex h-14 shrink-0 items-center gap-1 border-b border-line bg-white px-2 md:px-3">
      <Tip label="Mes marques">
        <Link to="/dashboard" aria-label="Revenir à mes marques" className={tool}><ArrowLeft className="h-4 w-4" aria-hidden /></Link>
      </Tip>

      <div className="flex min-w-0 flex-1 items-center gap-3">
        <BrandTitleMenu
          brand={{ id: brandBookId, slug, name: projectName, color: primaryColor, published }}
          theme={viewerTheme}
          onThemeChange={onViewerThemeChange}
          onEditStructure={onEditStructure}
          onPresent={onPresent}
          onPrint={onPrint}
        />
        <div className="hidden shrink-0 items-center gap-2 lg:flex">
          <div className="h-1.5 w-20 overflow-hidden rounded-full bg-line" aria-hidden>
            <div className="h-full rounded-full bg-success transition-all duration-500" style={{ width: `${pct}%` }} />
          </div>
          <span className="text-xs tabular-nums text-ink-soft">{approvedCount}/{totalSections} validées</span>
        </div>
      </div>

      <div className="hidden md:block"><HelpMenu /></div>
      <Tip label="Rechercher">
        <button type="button" onClick={() => window.dispatchEvent(new CustomEvent("brandid:open-cmdk"))} aria-label="Rechercher" className={tool}><Search className="h-4 w-4" aria-hidden /></button>
      </Tip>
      {FEATURES.analytics && (
        <Tip label="Analytics"><Link to={`/brand/${slug}/analytics`} aria-label="Analytics" className={tool}><BarChart3 className="h-4 w-4" aria-hidden /></Link></Tip>
      )}
      <Tip label="Présenter">
        <button type="button" onClick={onPresent} aria-label="Présenter" className={`${tool} max-md:hidden`}><Play className="h-4 w-4" aria-hidden /></button>
      </Tip>
      <Tip label="Commentaires du client">
        <button
          type="button"
          data-tour="commentaires"
          onClick={onToggleComments}
          aria-label={commentCount > 0 ? `Commentaires, ${commentCount} à traiter` : "Commentaires"}
          aria-pressed={showComments}
          className={showComments ? `${tool} bg-inset text-ink` : tool}
        >
          <MessageCircle className="h-4 w-4" aria-hidden />
          {commentCount > 0 && (
            <span aria-hidden className="absolute right-0 top-0 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-brand-ink px-1 text-xs font-semibold leading-none text-white">{commentCount > 9 ? "9+" : commentCount}</span>
          )}
        </button>
      </Tip>

      <Button data-tour="revue" variant="outline" size="sm" onClick={onSendReview} className="ml-2 hidden md:inline-flex">
        <Send className="h-3.5 w-3.5" aria-hidden /> Envoyer en revue
      </Button>
      <Button data-tour="publier" variant={showPublish ? "black" : "default"} size="sm" onClick={onTogglePublish} className="ml-1 hidden md:inline-flex">
        <ExternalLink className="h-3.5 w-3.5" aria-hidden /> Publier
      </Button>
    </header>
  );
};

export default ViewerTopBar;
