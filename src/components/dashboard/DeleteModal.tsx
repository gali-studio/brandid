import { X, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import type { Project } from "./ProjectCard";

interface DeleteModalProps {
  project: Project | null;
  onClose: () => void;
  onDeleted?: () => void;
}

const DeleteModal = ({ project, onClose, onDeleted }: DeleteModalProps) => {
  if (!project) return null;

  const handleDelete = async () => {
    const { error } = await supabase
      .from("brand_books")
      .delete()
      .eq("id", project.id);

    if (error) {
      toast.error(error.message);
    } else {
      toast.success(`"${project.name}" supprimé`);
      onDeleted?.();
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center">
      <div className="absolute inset-0 bg-foreground/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-sm rounded-2xl border border-border bg-card p-6 shadow-2xl animate-scaleIn">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 text-muted-foreground hover:text-foreground transition-colors"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-destructive/10">
            <Trash2 className="h-5 w-5 text-destructive" />
          </div>
          <div>
            <h2 className="text-[16px] font-bold text-foreground">Supprimer le projet</h2>
            <p className="text-[12px] text-muted-foreground">Cette action est irréversible</p>
          </div>
        </div>

        <p className="text-[13px] text-foreground mb-5">
          Êtes-vous sûr de vouloir supprimer <strong>"{project.name}"</strong> ? Toutes les données associées seront perdues.
        </p>

        <div className="flex gap-2">
          <Button onClick={onClose} variant="outline" className="flex-1 h-9 text-[12px] font-medium">
            Annuler
          </Button>
          <Button
            onClick={handleDelete}
            className="flex-1 h-9 gap-1.5 bg-destructive text-[12px] font-semibold text-destructive-foreground hover:bg-destructive/90"
          >
            <Trash2 className="h-3.5 w-3.5" /> Supprimer
          </Button>
        </div>
      </div>
    </div>
  );
};

export default DeleteModal;
