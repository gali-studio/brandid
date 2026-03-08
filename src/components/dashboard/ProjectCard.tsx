import { useState } from "react";
import { Link } from "react-router-dom";
import { MoreHorizontal, ExternalLink, Trash2, Share2, AlertTriangle, MessageCircle } from "lucide-react";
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

const ProjectCard = ({ project, onShare, onDelete }: ProjectCardProps) => {
  const [menuOpen, setMenuOpen] = useState(false);

  const scoreColor =
    project.score >= 80 ? "bg-success" : project.score >= 50 ? "bg-warning" : "bg-destructive";

  return (
    <Link to={`/brand/${project.slug}`} className="block group">
      <div className="relative rounded-xl border border-border bg-card overflow-hidden transition-all duration-150 hover:border-primary hover:shadow-[0_4px_16px_rgba(255,102,0,0.08)] animate-slideUp">
        {/* Color band */}
        <div className="h-[3px]" style={{ backgroundColor: project.primary_color }} />

        <div className="p-4">
          {/* Header */}
          <div className="flex items-start justify-between mb-3">
            <div className="flex items-center gap-2.5">
              <div
                className="flex h-[30px] w-[30px] items-center justify-center rounded-lg text-[12px] font-bold shrink-0"
                style={{ backgroundColor: project.primary_color + "22", color: project.primary_color }}
              >
                {project.name.charAt(0)}
              </div>
              <div>
                <h3 className="text-[13px] font-semibold text-foreground group-hover:text-primary transition-colors">
                  {project.name}
                </h3>
                <div className="flex items-center gap-1.5 mt-0.5">
                  {project.sector && (
                    <span className="inline-flex items-center rounded-full bg-secondary px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                      {project.sector}
                    </span>
                  )}
                  {project.country && (
                    <span className="inline-flex items-center rounded-full bg-secondary px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                      {project.country}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="relative">
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={(e) => { e.preventDefault(); e.stopPropagation(); setMenuOpen(!menuOpen); }}
              >
                <MoreHorizontal className="h-4 w-4" />
              </Button>
              {menuOpen && (
                <div
                  className="absolute right-0 top-8 z-50 w-36 rounded-lg border border-border bg-card shadow-lg animate-scaleIn origin-top-right"
                  onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}
                >
                  <button
                    onClick={() => { onShare?.(project); setMenuOpen(false); }}
                    className="flex w-full items-center gap-2 px-3 py-2 text-[12px] text-foreground hover:bg-secondary/50 transition-colors"
                  >
                    <Share2 className="h-3.5 w-3.5" /> Partager
                  </button>
                  <button
                    onClick={() => { onDelete?.(project); setMenuOpen(false); }}
                    className="flex w-full items-center gap-2 px-3 py-2 text-[12px] text-destructive hover:bg-destructive/5 transition-colors"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Supprimer
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Score bar */}
          <div className="flex items-center gap-2 mb-3">
            <div className="h-[3px] flex-1 rounded-full bg-border overflow-hidden">
              <div
                className={`h-full rounded-full ${scoreColor}`}
                style={{ width: `${project.score}%`, transition: "width 0.6s ease" }}
              />
            </div>
            <span
              className={`text-[12px] font-bold ${
                project.score >= 80 ? "text-success" : project.score >= 50 ? "text-warning" : "text-destructive"
              }`}
            >
              {project.score}%
            </span>
          </div>

          {/* Stats footer */}
          <div className="flex items-center gap-3 text-[11px] text-muted-foreground mb-2">
            <span>{project.chapters_count} chapitres</span>
            <span>·</span>
            <span>{project.assets_count} assets</span>
            <span>·</span>
            <span>{project.members_count} membres</span>
          </div>

          {/* Alerts */}
          <div className="flex items-center gap-2">
            {project.score < 40 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#FFFBEB] px-2 py-0.5 text-[10px] font-medium text-warning">
                <AlertTriangle className="h-3 w-3" /> Score faible
              </span>
            )}
            {project.unresolved_comments > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#EFF6FF] px-2 py-0.5 text-[10px] font-medium text-info">
                <MessageCircle className="h-3 w-3" /> {project.unresolved_comments}
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
};

export default ProjectCard;
