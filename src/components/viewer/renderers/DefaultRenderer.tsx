import { Plus } from "lucide-react";
import { toast } from "sonner";

interface DefaultRendererProps {
  text?: string;
}

const DefaultRenderer = ({ text }: DefaultRendererProps) => {
  if (!text) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/50 py-12">
        <p className="text-[13px] text-muted-foreground mb-3">Aucun contenu pour cette section</p>
        <button
          onClick={() => toast.info("Éditeur de section arrive bientôt")}
          className="flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 text-[12px] font-medium text-foreground hover:border-primary/30 transition-colors"
        >
          <Plus className="h-3.5 w-3.5" /> Ajouter du contenu
        </button>
      </div>
    );
  }

  return (
    <div className="text-[14px] text-muted-foreground leading-[1.7] whitespace-pre-wrap">
      {text}
    </div>
  );
};

export default DefaultRenderer;
