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
  description?: string | null;
  chapters_count: number;
  assets_count: number;
  members_count: number;
  unresolved_comments: number;
  share_token?: string | null;
  updated_at: string;
  tags?: string[];
}

interface ProjectCardProps {
  project: Project;
  onShare?: (project: Project) => void;
  onDelete?: (project: Project) => void;
}

const ProjectCard = forwardRef<HTMLAnchorElement, ProjectCardProps>(({ project, onShare, onDelete }, ref) => {
  const [menuOpen, setMenuOpen] = useState(false);

  // Soft, non-aggressive score colors
  const scoreFill =
    project.score >= 81 ? "bg-[#FF6600]"
    : project.score >= 61 ? "bg-[#4ade80]"
    : project.score >= 31 ? "bg-[#fbbf24]"
    : "bg-[#f87171]";
  const scoreText =
    project.score >= 81 ? "text-[#FF6600]"
    : project.score >= 61 ? "text-[#16a34a]"
    : project.score >= 31 ? "text-[#d97706]"
    : "text-[#f87171]";

  return (
    <Link ref={ref} to={`/brand/${project.slug}`} className="block group">
      <div className="relative rounded-[20px] bg-white overflow-hidden card-hover animate-slideUp transition-colors hover:bg-[#FAFAF9]">
        <div className="p-4 sm:p-5">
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
                {project.description && (
                  <p className="text-[11px] text-[#9E9A97] mt-0.5 line-clamp-1">
                    {project.description.slice(0, 60)}
                    {project.description.length > 60 ? "…" : ""}
                  </p>
                )}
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

          {/* Stats */}
          <div className="flex items-center gap-2 sm:gap-3 text-[11px] text-[#9E9A97] mb-3 flex-wrap">
            <span>{project.chapters_count} chapitres</span>
            <span>·</span>
            <span>{project.assets_count} assets</span>
            <span>·</span>
            <span>{project.members_count} membres</span>
          </div>

          {/* Alerts */}
          {(project.score < 40 || project.unresolved_comments > 0) && (
            <div className="flex items-center gap-2 flex-wrap mb-3">
              {project.score < 40 && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[rgba(251,191,36,0.1)] px-2 py-0.5 text-[10px] font-medium text-[#d97706]">
                  <AlertTriangle className="h-3 w-3" /> Score faible
                </span>
              )}
              {project.unresolved_comments > 0 && (
                <span className="inline-flex items-center gap-1 rounded-full bg-black/[0.05] px-2 py-0.5 text-[10px] font-medium text-[#6B6967]">
                  <MessageCircle className="h-3 w-3" /> {project.unresolved_comments}
                </span>
              )}
            </div>
          )}

          {/* Tags */}
          {project.tags && project.tags.length > 0 && (
            <div className="mt-2 mb-3 flex flex-wrap gap-1">
              {project.tags.slice(0, 3).map((t) => (
                <span
                  key={t}
                  className="rounded-full bg-black/[0.04] px-2 py-0.5 text-[10px] text-[#9E9A97]"
                >
                  {t}
                </span>
              ))}
              {project.tags.length > 3 && (
                <span className="rounded-full bg-black/[0.04] px-2 py-0.5 text-[10px] text-[#9E9A97]">
                  +{project.tags.length - 3}
                </span>
              )}
            </div>
          )}

          {/* Score bar — bottom */}
          <div className="flex items-center gap-2.5">
            <div className="h-1.5 flex-1 rounded-full bg-black/[0.06] overflow-hidden">
              <div
                className={`h-full rounded-full ${scoreFill} score-bar-animate`}
                style={{ width: `${project.score}%` }}
              />
            </div>
            <span className={`text-xs font-medium tabular-nums ${scoreText}`}>
              {project.score}%
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
});

ProjectCard.displayName = "ProjectCard";

export default ProjectCard;
