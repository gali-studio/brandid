import { forwardRef, useState } from "react";
import { Link } from "react-router-dom";
import { MoreHorizontal, Trash2, Share2, AlertTriangle, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

export interface Project {
  id: string;
  name: string;
  slug: string;
  primary_color: string;
  status: string;
  score: number;
  sector?: string | null;
  country?: string | null;
  chapters_count: number;
  assets_count: number;
  members_count: number;
  unresolved_comments: number;
  share_token?: string | null;
  updated_at: string;
}

interface ProjectCardProps {
  project: Project;
  onShare?: (project: Project) => void;
  onDelete?: (project: Project) => void;
}

const ProjectCard = forwardRef<HTMLAnchorElement, ProjectCardProps>(({ project, onShare, onDelete }, ref) => {
  const [menuOpen, setMenuOpen] = useState(false);

  const scoreColor =
    project.score >= 80 ? "bg-success" : project.score >= 50 ? "bg-warning" : "bg-destructive";
  const scoreTextColor =
    project.score >= 80 ? "text-success" : project.score >= 50 ? "text-warning" : "text-destructive";

  return (
    <Link ref={ref} to={`/brand/${project.slug}`} className="block group">
      <div className="relative rounded-[14px] bg-surface-container-lowest shadow-[0_12px_40px_rgba(28,27,27,0.04)] overflow-hidden card-hover animate-slideUp">
        {/* Color band */}
        <div className="h-[3px]" style={{ backgroundColor: project.primary_color }} />

        <div className="p-3.5 sm:p-4">
          {/* Header */}
          <div className="flex items-start justify-between mb-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className="flex h-9 w-9 sm:h-[30px] sm:w-[30px] items-center justify-center rounded-[14px] text-[13px] sm:text-[12px] font-bold shrink-0"
                style={{ backgroundColor: project.primary_color + "18", color: project.primary_color }}
              >
                {project.name.charAt(0)}
              </div>
              <div className="min-w-0">
                <h3 className="text-[14px] sm:text-[13px] font-semibold text-foreground group-hover:text-primary transition-colors truncate">
                  {project.name}
                </h3>
                <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                  {project.sector && (
                    <span className="inline-flex items-center rounded-full bg-surface-container-high px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                      {project.sector}
                    </span>
                  )}
                  {project.country && (
                    <span className="inline-flex items-center rounded-full bg-surface-container-high px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                      {project.country}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="relative shrink-0">
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 text-muted-foreground sm:opacity-0 sm:group-hover:opacity-100 transition-opacity"
                onClick={(e) => { e.preventDefault(); e.stopPropagation(); setMenuOpen(!menuOpen); }}
              >
                <MoreHorizontal className="h-4 w-4" />
              </Button>
              {menuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={(e) => { e.preventDefault(); e.stopPropagation(); setMenuOpen(false); }}
                  />
                  <div
                    className="absolute right-0 top-8 z-50 w-40 rounded-[14px] bg-surface-container-lowest shadow-[0_12px_40px_rgba(28,27,27,0.04)] animate-scaleIn origin-top-right"
                    onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}
                  >
                    <button
                      onClick={() => { onShare?.(project); setMenuOpen(false); }}
                      className="flex w-full items-center gap-2 px-3 py-2.5 text-[12px] text-foreground hover:bg-surface-container-low transition-colors rounded-t-[14px]"
                    >
                      <Share2 className="h-3.5 w-3.5" /> Partager
                    </button>
                    <button
                      onClick={() => { onDelete?.(project); setMenuOpen(false); }}
                      className="flex w-full items-center gap-2 px-3 py-2.5 text-[12px] text-destructive hover:bg-destructive/5 transition-colors rounded-b-[14px]"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Supprimer
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Score bar */}
          <div className="flex items-center gap-2.5 mb-3">
            <div className="h-1.5 flex-1 rounded-full bg-surface-container-high overflow-hidden">
              <div
                className={`h-full rounded-full ${scoreColor} score-bar-animate`}
                style={{ width: `${project.score}%` }}
              />
            </div>
            <span className={`text-[12px] font-bold tabular-nums ${scoreTextColor}`}>
              {project.score}%
            </span>
          </div>

          {/* Stats footer */}
          <div className="flex items-center gap-2 sm:gap-3 text-[11px] text-muted-foreground mb-2 flex-wrap">
            <span>{project.chapters_count} chapitres</span>
            <span className="text-on-surface-variant">·</span>
            <span>{project.assets_count} assets</span>
            <span className="text-on-surface-variant">·</span>
            <span>{project.members_count} membres</span>
          </div>

          {/* Alerts */}
          <div className="flex items-center gap-2 flex-wrap">
            {project.score < 40 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-warning/10 px-2 py-0.5 text-[10px] font-medium text-warning">
                <AlertTriangle className="h-3 w-3" /> Score faible
              </span>
            )}
            {project.unresolved_comments > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-info/10 px-2 py-0.5 text-[10px] font-medium text-info">
                <MessageCircle className="h-3 w-3" /> {project.unresolved_comments}
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
});

ProjectCard.displayName = "ProjectCard";

export default ProjectCard;
