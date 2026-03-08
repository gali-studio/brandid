import { useState } from "react";
import { X, Copy, ExternalLink, Globe } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface PublishPanelProps {
  brandBookId: string;
  shareToken: string | null;
  currentStatus: string;
  onClose: () => void;
  onStatusChange: (status: string) => void;
}

const PublishPanel = ({ brandBookId, shareToken, currentStatus, onClose, onStatusChange }: PublishPanelProps) => {
  const [publishing, setPublishing] = useState(false);
  const shareUrl = shareToken ? `${window.location.origin}/p/${shareToken}` : "";

  const handlePublish = async () => {
    setPublishing(true);
    const newStatus = currentStatus === "published" ? "draft" : "published";
    const { error } = await supabase
      .from("brand_books")
      .update({ status: newStatus } as any)
      .eq("id", brandBookId);

    if (error) { toast.error(error.message); }
    else {
      toast.success(newStatus === "published" ? "Projet publié !" : "Projet dépublié");
      onStatusChange(newStatus);
    }
    setPublishing(false);
  };

  const handleCopy = async () => {
    if (!shareUrl) return;
    await navigator.clipboard.writeText(shareUrl);
    toast.success("Lien copié !");
  };

  return (
    <aside className="w-[300px] shrink-0 border-l border-border bg-card overflow-y-auto">
      <div className="flex items-center justify-between p-4 border-b border-border">
        <h3 className="text-[13px] font-semibold text-foreground">Publication</h3>
        <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition-colors">
          <X className="h-4 w-4" />
        </button>
      </div>
      <div className="p-4 space-y-4">
        <div className="flex items-center gap-2">
          <Globe className="h-4 w-4 text-muted-foreground" />
          <span className="text-[12px] text-muted-foreground">
            Statut : <span className={`font-semibold ${currentStatus === "published" ? "text-success" : "text-foreground"}`}>
              {currentStatus === "published" ? "Publié" : "Brouillon"}
            </span>
          </span>
        </div>

        {shareToken && (
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
              Lien public
            </label>
            <div className="flex items-center gap-2 rounded-lg border border-border bg-secondary/30 px-3 py-2">
              <span className="flex-1 text-[11px] text-foreground truncate">{shareUrl}</span>
              <button onClick={handleCopy} className="shrink-0 text-muted-foreground hover:text-primary transition-colors">
                <Copy className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}

        <Button
          onClick={handlePublish}
          disabled={publishing}
          className="w-full h-9 gap-1.5 text-[12px] font-semibold bg-primary text-primary-foreground hover:bg-primary/90"
        >
          <ExternalLink className="h-3.5 w-3.5" />
          {currentStatus === "published" ? "Dépublier" : "Publier maintenant"}
        </Button>
      </div>
    </aside>
  );
};

export default PublishPanel;
