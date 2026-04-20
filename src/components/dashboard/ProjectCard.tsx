import { forwardRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  MoreHorizontal,
  Trash2,
  Share2,
  AlertTriangle,
  MessageCircle,
  ExternalLink,
  Copy,
  Pencil,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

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
  workspace_id?: string;
}

interface ProjectCardProps {
  project: Project;
  onShare?: (project: Project) => void;
  onDelete?: (project: Project) => void;
  onDuplicated?: () => void;
  onRenamed?: (newName: string) => void;
}

const ProjectCard = forwardRef<HTMLAnchorElement, ProjectCardProps>(
  ({ project, onShare, onDelete, onDuplicated, onRenamed }, ref) => {
    const navigate = useNavigate();
    const [menuOpen, setMenuOpen] = useState(false);
    const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
    const [renameOpen, setRenameOpen] = useState(false);
    const [renameValue, setRenameValue] = useState(project.name);
    const [busy, setBusy] = useState(false);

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

    const stop = (e: React.SyntheticEvent) => {
      e.preventDefault();
      e.stopPropagation();
    };

    const handleDuplicate = async () => {
      if (busy) return;
      setBusy(true);
      try {
        const newSlug =
          (project.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") || "projet") +
          "-" +
          Math.random().toString(36).slice(2, 6);

        const { data: bb, error } = await supabase
          .from("brand_books")
          .insert({
            workspace_id: project.workspace_id!,
            name: `${project.name} (copie)`,
            slug: newSlug,
            primary_color: project.primary_color,
            sector: project.sector ?? null,
            country: project.country ?? null,
            description: project.description ?? "",
            chapters_count: project.chapters_count,
            members_count: 1,
          } as any)
          .select()
          .single();

        if (error || !bb) throw error ?? new Error("insert failed");

        // Copier les chapitres + sections + blocks
        const { data: chapters } = await supabase
          .from("chapters")
          .select("*")
          .eq("brand_book_id", project.id);

        if (chapters && chapters.length > 0) {
          for (const ch of chapters as any[]) {
            const { data: newCh } = await supabase
              .from("chapters")
              .insert({
                brand_book_id: (bb as any).id,
                title: ch.title,
                sort_order: ch.sort_order,
                status: ch.status,
              } as any)
              .select()
              .single();
            if (!newCh) continue;

            const { data: sections } = await supabase
              .from("sections")
              .select("*")
              .eq("chapter_id", ch.id);

            if (sections) {
              for (const s of sections as any[]) {
                const { data: newSec } = await supabase
                  .from("sections")
                  .insert({
                    chapter_id: (newCh as any).id,
                    title: s.title,
                    sort_order: s.sort_order,
                    content_type: s.content_type,
                    content_json: s.content_json,
                  } as any)
                  .select()
                  .single();
                if (!newSec) continue;

                const { data: blocks } = await supabase
                  .from("section_blocks")
                  .select("*")
                  .eq("section_id", s.id);

                if (blocks && blocks.length > 0) {
                  await supabase.from("section_blocks").insert(
                    (blocks as any[]).map((b) => ({
                      section_id: (newSec as any).id,
                      block_type: b.block_type,
                      content: b.content,
                      position: b.position,
                      width: b.width,
                      height: b.height,
                    })) as any,
                  );
                }
              }
            }
          }
        }

        toast.success("Brand book dupliqué ✓");
        onDuplicated?.();
        navigate(`/brand/${(bb as any).slug}`);
      } catch (e: any) {
        toast.error(e?.message ?? "Erreur lors de la duplication");
      } finally {
        setBusy(false);
      }
    };

    const handleRename = async () => {
      const trimmed = renameValue.trim();
      if (!trimmed || trimmed === project.name) {
        setRenameOpen(false);
        return;
      }
      const { error } = await supabase
        .from("brand_books")
        .update({ name: trimmed })
        .eq("id", project.id);
      if (error) {
        toast.error("Erreur lors du renommage");
        return;
      }
      toast.success("Nom mis à jour ✓");
      onRenamed?.(trimmed);
      setRenameOpen(false);
    };

    const handleConfirmDelete = () => {
      setConfirmDeleteOpen(false);
      onDelete?.(project);
    };

    return (
      <>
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
                    onClick={(e) => { stop(e); setMenuOpen(!menuOpen); }}
                  >
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                  {menuOpen && (
                    <>
                      <div
                        className="fixed inset-0 z-40"
                        onClick={(e) => { stop(e); setMenuOpen(false); }}
                      />
                      <div
                        className="absolute right-0 top-8 z-50 w-44 rounded-[14px] bg-surface-container-lowest shadow-[0_12px_40px_rgba(28,27,27,0.12)] animate-scaleIn origin-top-right overflow-hidden py-1"
                        onClick={(e) => stop(e)}
                      >
                        <button
                          onClick={(e) => { stop(e); setMenuOpen(false); navigate(`/brand/${project.slug}`); }}
                          className="flex w-full items-center gap-2 px-3 py-2 text-[12px] text-foreground hover:bg-surface-container-low transition-colors"
                        >
                          <ExternalLink className="h-3.5 w-3.5" /> Ouvrir
                        </button>
                        <button
                          disabled={busy}
                          onClick={(e) => { stop(e); setMenuOpen(false); handleDuplicate(); }}
                          className="flex w-full items-center gap-2 px-3 py-2 text-[12px] text-foreground hover:bg-surface-container-low transition-colors disabled:opacity-50"
                        >
                          <Copy className="h-3.5 w-3.5" /> Dupliquer
                        </button>
                        <button
                          onClick={(e) => { stop(e); setMenuOpen(false); setRenameValue(project.name); setRenameOpen(true); }}
                          className="flex w-full items-center gap-2 px-3 py-2 text-[12px] text-foreground hover:bg-surface-container-low transition-colors"
                        >
                          <Pencil className="h-3.5 w-3.5" /> Renommer
                        </button>
                        <div className="my-1 h-px bg-[rgba(0,0,0,0.06)]" />
                        <button
                          onClick={(e) => { stop(e); setMenuOpen(false); onShare?.(project); }}
                          className="flex w-full items-center gap-2 px-3 py-2 text-[12px] text-foreground hover:bg-surface-container-low transition-colors"
                        >
                          <Share2 className="h-3.5 w-3.5" /> Partager
                        </button>
                        <div className="my-1 h-px bg-[rgba(0,0,0,0.06)]" />
                        <button
                          onClick={(e) => { stop(e); setMenuOpen(false); setConfirmDeleteOpen(true); }}
                          className="flex w-full items-center gap-2 px-3 py-2 text-[12px] text-destructive hover:bg-destructive/5 transition-colors"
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

        {/* Confirm delete */}
        <AlertDialog open={confirmDeleteOpen} onOpenChange={setConfirmDeleteOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Supprimer "{project.name}" ?</AlertDialogTitle>
              <AlertDialogDescription>
                Cette action est irréversible. Le brand book, ses chapitres et tous ses blocs seront définitivement supprimés.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Annuler</AlertDialogCancel>
              <AlertDialogAction
                onClick={handleConfirmDelete}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                Supprimer définitivement
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* Rename dialog */}
        <Dialog open={renameOpen} onOpenChange={setRenameOpen}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Renommer le brand book</DialogTitle>
            </DialogHeader>
            <Input
              value={renameValue}
              onChange={(e) => setRenameValue(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleRename()}
              maxLength={60}
              autoFocus
              placeholder="Nom du brand book"
            />
            <DialogFooter>
              <Button variant="outline" onClick={() => setRenameOpen(false)}>
                Annuler
              </Button>
              <Button
                onClick={handleRename}
                disabled={!renameValue.trim() || renameValue.trim() === project.name}
              >
                Enregistrer
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </>
    );
  },
);

ProjectCard.displayName = "ProjectCard";

export default ProjectCard;
