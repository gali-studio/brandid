import { Button } from "@/components/ui/button";
import { Sparkles, X } from "lucide-react";

interface UpgradeModalProps {
  open: boolean;
  onClose: () => void;
}

const UpgradeModal = ({ open, onClose }: UpgradeModalProps) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center">
      <div className="absolute inset-0 bg-foreground/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-md rounded-2xl border border-border bg-card p-8 shadow-2xl animate-scaleIn">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 text-muted-foreground hover:text-foreground transition-colors"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-2 mb-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent">
            <Sparkles className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h2 className="text-[18px] font-bold text-foreground" style={{ letterSpacing: "-0.01em" }}>
              Passer au Pro
            </h2>
            <p className="text-[12px] text-muted-foreground">Débloquez toutes les fonctionnalités</p>
          </div>
        </div>

        <ul className="space-y-2.5 mb-6">
          {[
            "Brand books illimités",
            "Liens de partage permanents",
            "Analytics visiteurs",
            "Mode Présentation",
            "Historique des modifications",
          ].map((feat) => (
            <li key={feat} className="flex items-center gap-2 text-[13px] text-foreground">
              <div className="h-1.5 w-1.5 rounded-full bg-primary" />
              {feat}
            </li>
          ))}
        </ul>

        <div className="flex items-baseline gap-1 mb-4">
          <span className="text-[32px] font-bold text-foreground" style={{ letterSpacing: "-0.02em" }}>
            10€
          </span>
          <span className="text-[13px] text-muted-foreground">/mois</span>
        </div>

        <Button className="w-full h-10 gap-1.5 rounded-lg bg-primary text-[13px] font-semibold text-primary-foreground hover:bg-primary/90 btn-press">
          <Sparkles className="h-4 w-4" />
          Commencer l'essai gratuit
        </Button>
        <p className="mt-2 text-center text-[11px] text-muted-foreground">
          14 jours d'essai · Sans engagement · Carte bancaire
        </p>
      </div>
    </div>
  );
};

export default UpgradeModal;
