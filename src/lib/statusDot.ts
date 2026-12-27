// ─── Status colors ──────────────────────────────────────────
/** Couleur de la pastille de statut de validation d'une section. */
export const statusDot = (status: string) => {
  switch (status) {
    case "approved": return "bg-success";
    case "review": return "bg-warning";
    case "rejected": return "bg-destructive";
    default: return "bg-muted-foreground/40";
  }
};

