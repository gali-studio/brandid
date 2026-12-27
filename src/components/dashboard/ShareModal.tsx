import { useState } from "react";
import { X, Copy, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { ensurePublishLicence, isLicenceError, toastLicenceRequired } from "@/lib/licence";
import type { Project } from "./ProjectCard";
import { track } from "@/lib/analytics";

interface ShareModalProps {
  project: Project | null;
  onClose: () => void;
  onPublished?: () => void;
}

const ShareModal = ({ project, onClose, onPublished }: ShareModalProps) => {
  const [linkName, setLinkName] = useState("");

  if (!project) return null;

  const shareUrl = `${window.location.origin}/p/${project.share_token}`;

  const handleCopy = async () => {
    await navigator.clipboard.writeText(shareUrl);
    toast.success("Lien copié !");
  };

  const handlePublish = async () => {
    if (!(await ensurePublishLicence(project.id))) return;
    const { error } = await supabase
      .from("brand_books")
      .update({ status: "published" } as any)
      .eq("id", project.id);

    if (error) {
      if (isLicenceError(error)) toastLicenceRequired();
      else toast.error(error.message);
    } else {
      track("brand_book_published", { source: "share_modal" });
      const { logChange } = await import("@/lib/changelog");
      await logChange({
        brand_book_id: project.id,
        action: "publish",
        entity_type: "brand_book",
        entity_label: project.name,
      });
      toast.success("Projet publié !");
      onPublished?.();
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center">
      <div className="absolute inset-0 bg-foreground/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-2xl animate-scaleIn">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 text-muted-foreground hover:text-foreground transition-colors"
        >
          <X className="h-4 w-4" />
        </button>

        <h2 className="text-[18px] font-bold text-foreground mb-1" style={{ letterSpacing: "-0.01em" }}>
          Partager "{project.name}"
        </h2>
        <p className="text-[12px] text-muted-foreground mb-5">
          Générez un lien de partage pour vos clients
        </p>

        {/* Link name */}
        <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
          Nom du lien
        </label>
        <input
          type="text"
          value={linkName}
          onChange={(e) => setLinkName(e.target.value)}
          placeholder="Ex: Charte Acme v2"
          className="w-full rounded-lg border border-border bg-background px-3 py-2 text-[13px] text-foreground placeholder:text-muted-foreground/50 focus:border-primary focus:outline-none mb-4"
        />

        {/* URL */}
        <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
          URL de partage
        </label>
        <div className="flex items-center gap-2 rounded-lg border border-border bg-secondary/30 px-3 py-2 mb-5">
          <span className="flex-1 text-[12px] text-foreground truncate">{shareUrl}</span>
          <button onClick={handleCopy} className="shrink-0 text-muted-foreground hover:text-primary transition-colors">
            <Copy className="h-4 w-4" />
          </button>
        </div>

        <div className="flex gap-2">
          <Button
            onClick={handleCopy}
            variant="outline"
            className="flex-1 h-9 gap-1.5 text-[12px] font-medium"
          >
            <Copy className="h-3.5 w-3.5" /> Copier
          </Button>
          <Button
            onClick={handlePublish}
            className="flex-1 h-9 gap-1.5 bg-primary text-[12px] font-semibold text-primary-foreground hover:bg-primary/90"
          >
            <ExternalLink className="h-3.5 w-3.5" /> Publier maintenant
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ShareModal;
