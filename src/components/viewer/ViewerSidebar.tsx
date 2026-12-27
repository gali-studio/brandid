import { readableOn } from "@/lib/color-utils";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import { ChevronDown, ChevronRight, Diamond, Download, ListTree, Pencil } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { sectorLabel } from "@/lib/identity";
import { downloadBrandPack } from "@/lib/brandPack";

interface Section {
  id: string;
  title: string;
  approved: boolean;
  comments: number;
}

interface Chapter {
  id: string;
  title: string;
  icon: string;
  sections: Section[];
}

interface ViewerSidebarProps {
  slug: string;
  brandBookId?: string;
  projectName: string;
  description?: string;
  primaryColor: string;
  sector?: string | null;
  chapters: Chapter[];
  activeSectionId: string | null;
  onSectionClick: (sectionId: string) => void;
  variant?: "desktop" | "mobile";
  canEdit?: boolean;
  onEditStructure?: () => void;
  onProjectUpdate?: (next: { name?: string; description?: string }) => void;
}

const ViewerSidebar = ({
  slug, brandBookId, projectName, description, primaryColor, sector, chapters,
  activeSectionId, onSectionClick, variant = "desktop",
  canEdit = false, onProjectUpdate, onEditStructure,
}: ViewerSidebarProps) => {
  const navigate = useNavigate();
  const [packLoading, setPackLoading] = useState(false);
  const [expanded, setExpanded] = useState<Record<string, boolean>>(
    () => Object.fromEntries(chapters.map((c) => [c.id, true]))
  );

  // Inline edit state (P6)
  const [editingName, setEditingName] = useState(false);
  const [editingDesc, setEditingDesc] = useState(false);
  const [nameValue, setNameValue] = useState(projectName);
  const [descValue, setDescValue] = useState(description ?? "");

  useEffect(() => { setNameValue(projectName); }, [projectName]);
  useEffect(() => { setDescValue(description ?? ""); }, [description]);

  const toggle = (id: string) => setExpanded((prev) => ({ ...prev, [id]: prev[id] === false }));

  const handleSaveName = async () => {
    setEditingName(false);
    const trimmed = nameValue.trim();
    if (!trimmed || trimmed === projectName || !brandBookId) return;
    const { error } = await supabase
      .from("brand_books")
      .update({ name: trimmed })
      .eq("id", brandBookId);
    if (error) {
      setNameValue(projectName);
      toast.error("Erreur lors de la sauvegarde");
    } else {
      toast.success("Nom mis à jour ✓");
      onProjectUpdate?.({ name: trimmed });
    }
  };

  const handleSaveDesc = async () => {
    setEditingDesc(false);
    const trimmed = descValue.trim();
    if (trimmed === (description ?? "") || !brandBookId) return;
    const { error } = await supabase
      .from("brand_books")
      .update({ description: trimmed } as any)
      .eq("id", brandBookId);
    if (error) {
      setDescValue(description ?? "");
      toast.error("Erreur lors de la sauvegarde");
    } else {
      onProjectUpdate?.({ description: trimmed });
    }
  };

  return (
    <aside className={cn(
      "flex flex-col bg-white overflow-y-auto",
      variant === "desktop" ? "hidden md:flex w-[260px] shrink-0 m-3 rounded-2xl max-h-[calc(100dvh-80px)]" : "flex w-full h-full"
    )}>
      {/* Header */}
      <div className="p-4 rounded-t-2xl">
        <div className="flex items-start gap-2.5">
          <div
            className="flex h-10 w-10 items-center justify-center rounded-xl text-sm font-bold shrink-0"
            style={{ backgroundColor: primaryColor, color: readableOn(primaryColor) }}
          >
            {projectName.charAt(0)}
          </div>
          <div className="min-w-0 flex-1">
            {/* Name */}
            {canEdit && editingName ? (
              <input
                autoFocus
                value={nameValue}
                onChange={(e) => setNameValue(e.target.value)}
                onBlur={handleSaveName}
                onKeyDown={(e) => {
                  if (e.key === "Enter") (e.target as HTMLInputElement).blur();
                  if (e.key === "Escape") { setNameValue(projectName); setEditingName(false); }
                }}
                maxLength={60}
                className="text-sm font-semibold text-ink bg-inset border border-brand/30 rounded-lg px-2 py-1 w-full outline-none"
              />
            ) : (
              <button
                type="button"
                onClick={() => canEdit && setEditingName(true)}
                className={cn(
                  "text-sm font-semibold text-ink flex items-center gap-1.5 group/name w-full text-left",
                  canEdit && "cursor-text hover:bg-line-soft rounded-lg px-2 py-1 -mx-2 transition-colors"
                )}
              >
                <span className="truncate">{projectName}</span>
                {canEdit && (
                  <Pencil className="h-3 w-3 text-ink-faint opacity-0 group-hover/name:opacity-100 transition-opacity shrink-0" />
                )}
              </button>
            )}

            {/* Description (P6) */}
            {canEdit ? (
              editingDesc ? (
                <textarea
                  autoFocus
                  value={descValue}
                  onChange={(e) => setDescValue(e.target.value)}
                  onBlur={handleSaveDesc}
                  onKeyDown={(e) => {
                    if (e.key === "Escape") { setDescValue(description ?? ""); setEditingDesc(false); }
                  }}
                  placeholder="Ajoutez une description..."
                  maxLength={200}
                  rows={2}
                  className="mt-1 text-xs text-ink-faint bg-inset border border-brand/30 rounded-lg px-2 py-1.5 w-full outline-none resize-none leading-relaxed"
                />
              ) : (
                <button
                  type="button"
                  onClick={() => setEditingDesc(true)}
                  className="text-xs text-ink-faint cursor-text mt-1 hover:bg-line-soft rounded-lg px-2 py-1 -mx-2 transition-colors leading-relaxed text-left w-full block"
                >
                  {descValue ? (
                    <span className="line-clamp-2">{descValue}</span>
                  ) : (
                    <span className="italic text-ink-faint">Ajouter une description...</span>
                  )}
                </button>
              )
            ) : (
              sector && <p className="text-xs text-ink-faint">{sectorLabel(sector)}</p>
            )}
          </div>
        </div>
      </div>

      {/* Chapters */}
      <nav className="flex-1 px-2 pb-2 space-y-0.5">
        {chapters.map((ch) => (
          <div key={ch.id}>
            <button
              onClick={() => toggle(ch.id)}
              className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm font-semibold text-ink hover:bg-black/[0.03] transition-colors"
            >
              <div className="flex items-center gap-2">
                <span className="text-sm">{ch.icon}</span>
                {ch.title}
              </div>
              {expanded[ch.id] !== false ? <ChevronDown className="h-3 w-3 text-ink-faint" /> : <ChevronRight className="h-3 w-3 text-ink-faint" />}
            </button>

            {expanded[ch.id] !== false && (
              <div className="ml-2 space-y-0.5">
                {ch.sections.map((sec) => {
                  const active = activeSectionId === sec.id;
                  return (
                    <button
                      key={sec.id}
                      onClick={() => onSectionClick(sec.id)}
                      className={cn(
                        "relative flex min-h-11 w-full items-center gap-2 px-3 py-1.5 text-small transition-colors md:min-h-0 md:text-xs",
                        active
                          ? "bg-brand-soft font-medium text-brand-ink rounded-r-xl before:absolute before:left-0 before:w-[3px] before:h-5 before:bg-brand before:rounded-r-full"
                          : "text-ink-soft hover:text-ink hover:bg-black/[0.03] rounded-xl"
                      )}
                    >
                      <div
                        className="h-[5px] w-[5px] rounded-full shrink-0"
                        style={{
                          backgroundColor: sec.approved
                            ? "hsl(var(--success))"
                            : "rgba(0,0,0,0.15)",
                        }}
                      />
                      <span className="flex-1 text-left truncate">{sec.title}</span>
                      {sec.comments > 0 && (
                        <span className="flex h-4 min-w-[16px] items-center justify-center rounded-full bg-brand/15 px-1 text-xs font-bold text-brand-ink">
                          {sec.comments}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        ))}
        {onEditStructure && (
          <button
            type="button"
            onClick={onEditStructure}
            className="mt-2 flex min-h-11 w-full items-center gap-2 rounded-xl px-3 text-small font-medium text-brand-ink transition-colors hover:bg-line-soft md:min-h-9"
          >
            <ListTree className="h-4 w-4" aria-hidden /> Modifier le plan
          </button>
        )}
      </nav>

      {/* Footer */}
      <div className="p-3 space-y-1">
        <button
          onClick={() => navigate(`/brand/${slug}/assets`)}
          className="flex w-full items-center gap-2 px-3 py-2 text-xs text-ink-faint hover:text-ink transition-colors"
        >
          <Diamond className="h-3.5 w-3.5" /> Voir les assets
        </button>
        {brandBookId && (
          <button
            onClick={async () => {
              setPackLoading(true);
              try {
                const { added, failed } = await downloadBrandPack(brandBookId, projectName);
                if (added === 0) toast.info("Aucun asset à télécharger");
                else if (failed > 0) toast.warning(`${added} fichier(s) téléchargé(s), ${failed} en échec`);
              } catch {
                toast.error("Téléchargement impossible");
              } finally {
                setPackLoading(false);
              }
            }}
            disabled={packLoading}
            className="flex w-full items-center gap-2 px-3 py-2 text-xs text-ink-faint hover:text-ink transition-colors disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" /> {packLoading ? "Préparation…" : "Télécharger le pack"}
          </button>
        )}
      </div>
    </aside>
  );
};

export default ViewerSidebar;
export type { Chapter, Section };
