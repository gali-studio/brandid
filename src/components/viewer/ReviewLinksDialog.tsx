import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { Copy, MessageCircle, Send } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import {
  CREATE_ERROR_MESSAGES,
  createReviewLink,
  listReviewLinks,
  reviewLinkState,
  reviewUrl,
  revokeReviewLink,
  whatsappShareUrl,
  type ReviewLink,
  type ReviewLinkState,
} from "@/lib/review";
import { track } from "@/lib/analytics";
import MissingSections from "@/components/viewer/MissingSections";

const STATE_LABEL: Record<ReviewLinkState, { label: string; className: string }> = {
  active: { label: "En cours", className: "bg-warning/15 text-warning" },
  completed: { label: "Tout validé", className: "bg-success/15 text-success" },
  expired: { label: "Expiré", className: "bg-muted text-muted-foreground" },
  revoked: { label: "Désactivé", className: "bg-muted text-muted-foreground" },
};

interface ReviewLinksDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  brandBookId: string;
  brandName: string;
  chapters: React.ComponentProps<typeof MissingSections>["chapters"];
  onGoToSection: (sectionId: string) => void;
}

const ReviewLinksDialog = ({ open, onOpenChange, brandBookId, brandName, chapters, onGoToSection }: ReviewLinksDialogProps) => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [created, setCreated] = useState<{ url: string; name: string } | null>(null);
  const [links, setLinks] = useState<ReviewLink[]>([]);

  const refresh = useCallback(async () => {
    setLinks(await listReviewLinks(brandBookId));
  }, [brandBookId]);

  useEffect(() => {
    if (open) {
      setCreated(null);
      refresh();
    }
  }, [open, refresh]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const res = await createReviewLink(brandBookId, name.trim(), email.trim());
    setBusy(false);
    if ("error" in res && res.error) {
      toast.error(CREATE_ERROR_MESSAGES[res.error] ?? CREATE_ERROR_MESSAGES.network);
      return;
    }
    if (!("token" in res) || !res.token) return;
    track("review_link_created");
    setCreated({ url: reviewUrl(res.token), name: name.trim() });
    setName("");
    setEmail("");
    refresh();
  };

  const copy = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Lien copié");
    } catch {
      toast.error("Copie impossible : sélectionnez le lien manuellement");
    }
  };

  const revoke = async (id: string) => {
    const res = await revokeReviewLink(id);
    if (res.error) toast.error("Désactivation impossible");
    else {
      toast.success("Lien désactivé");
      refresh();
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] max-w-lg overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Envoyer en revue</DialogTitle>
          <DialogDescription>
            Votre client relit « {brandName} », commente et valide chaque section, sans créer de compte. Le lien est
            valable 30 jours.
          </DialogDescription>
        </DialogHeader>

        {!created && (
          <MissingSections active={open} chapters={chapters} onGoTo={(id) => { onOpenChange(false); onGoToSection(id); }} />
        )}

        {created ? (
          <div className="space-y-3" role="status">
            <p className="text-sm text-foreground">
              Lien créé pour {created.name}. Il ne sera plus affiché : copiez-le ou partagez-le maintenant.
            </p>
            <input readOnly value={created.url} aria-label="Lien de revue" className="input-pill w-full text-xs" onFocus={(e) => e.target.select()} />
            <div className="flex flex-wrap gap-2">
              <button type="button" className="btn-black flex items-center gap-1.5 text-sm" onClick={() => copy(created.url)}>
                <Copy className="h-4 w-4" aria-hidden /> Copier le lien
              </button>
              <a
                className="btn-primary flex items-center gap-1.5 text-sm"
                href={whatsappShareUrl(created.name, brandName, created.url)}
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircle className="h-4 w-4" aria-hidden /> Partager sur WhatsApp
              </a>
              <button type="button" className="btn-ghost text-sm" onClick={() => setCreated(null)}>
                Nouveau lien
              </button>
            </div>
          </div>
        ) : (
          <form className="space-y-3" onSubmit={submit}>
            <div className="space-y-1">
              <label htmlFor="reviewer-name" className="text-xs font-medium text-muted-foreground">Nom du client</label>
              <input id="reviewer-name" required maxLength={80} value={name} onChange={(e) => setName(e.target.value)} className="input-pill w-full" />
            </div>
            <div className="space-y-1">
              <label htmlFor="reviewer-email" className="text-xs font-medium text-muted-foreground">Email du client</label>
              <input id="reviewer-email" type="email" required maxLength={254} value={email} onChange={(e) => setEmail(e.target.value)} className="input-pill w-full" />
              <p className="text-xs text-muted-foreground">
                Un nouveau lien pour le même email désactive le précédent. Prévenez votre client que son nom et son email servent à sa revue.
              </p>
            </div>
            <button type="submit" className="btn-primary flex items-center gap-1.5 text-sm" disabled={busy || !name.trim() || !email.trim()}>
              <Send className="h-4 w-4" aria-hidden /> {busy ? "Création…" : "Créer le lien de revue"}
            </button>
          </form>
        )}

        {links.length > 0 && (
          <section className="space-y-2 pt-2" aria-label="Liens de revue">
            <h3 className="text-xs font-semibold uppercase text-muted-foreground">Liens de revue</h3>
            <ul className="space-y-2">
              {links.map((link) => {
                const state = reviewLinkState(link);
                const meta = STATE_LABEL[state];
                return (
                  <li key={link.id} className="card-inner flex items-center justify-between gap-3 !p-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-foreground">{link.reviewer_name}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        {link.reviewer_email} · jusqu'au {new Date(link.expires_at).toLocaleDateString("fr-FR")}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <span className={cn("badge-pill text-xs", meta.className)}>{meta.label}</span>
                      {(state === "active" || state === "completed") && (
                        <button type="button" className="text-xs text-muted-foreground hover:text-danger" onClick={() => revoke(link.id)}>
                          Désactiver
                        </button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default ReviewLinksDialog;
