import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { FEATURES } from "@/config/features";
import { licencePath } from "@/lib/payment";

/** Lot 1.3 : la publication exige une licence bêta ou active non échue (vérifiée aussi par le serveur). */
export const BETA_ACCESS_MAILTO =
  "mailto:contact@brandid.online?subject=Acc%C3%A8s%20b%C3%AAta%20BrandID";

export async function hasPublishLicence(brandBookId: string): Promise<boolean> {
  const { data, error } = await (supabase as any).rpc("has_publish_licence", {
    p_brand_book_id: brandBookId,
  });
  return !error && data === true;
}

export function isLicenceError(error: { message?: string } | null | undefined): boolean {
  return !!error?.message?.includes("LICENCE_REQUIRED");
}

/** Où l'agence renouvelle : la page de paiement si elle est ouverte, sinon un email. */
export const renewHref = (b: { name: string; slug: string }) => (FEATURES.payment ? licencePath(b.slug) : RENEW_MAILTO(b.name));

export function toastLicenceRequired(slug: string) {
  if (FEATURES.payment) return void window.location.assign(licencePath(slug));
  toast.error("Licence requise pour publier ce brand book.", {
    description: "Pendant la bêta, l'accès est attribué sur demande.",
    action: {
      label: "Demander l'accès bêta",
      onClick: () => {
        window.location.href = BETA_ACCESS_MAILTO;
      },
    },
  });
}

/** À appeler avant toute publication : renvoie false et informe l'utilisateur si la licence manque. */
export async function ensurePublishLicence(brandBookId: string, slug: string): Promise<boolean> {
  if (await hasPublishLicence(brandBookId)) return true;
  toastLicenceRequired(slug);
  return false;
}

/** Le lien public reste en ligne ce nombre de jours après l'échéance (même durée dans get_public_content). */
export const GRACE_DAYS = 15;
/** L'agence est prévenue à l'approche de l'échéance. */
const NOTICE_DAYS = 30;
const DAY = 86_400_000;

export interface Licence {
  status: "beta" | "active" | "grace" | "expired";
  period_end: string;
}

export type LicenceState = "ok" | "soon" | "grace" | "cut";

/** Où en est une licence, et jusqu'à quand le lien public répond. */
export function licenceState(l: Licence | null | undefined, now = Date.now()): { state: LicenceState; end: Date; cutoff: Date } | null {
  if (!l) return null;
  const end = new Date(l.period_end);
  const cutoff = new Date(end.getTime() + GRACE_DAYS * DAY);
  const state: LicenceState =
    l.status === "expired" || cutoff.getTime() <= now ? "cut"
      : end.getTime() <= now ? "grace"
        : end.getTime() - now <= NOTICE_DAYS * DAY ? "soon"
          : "ok";
  return { state, end, cutoff };
}

export const shortDate = (d: Date) => d.toLocaleDateString("fr-FR", { day: "numeric", month: "long" });

const fullDate = (d: Date) => d.toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" });

/** La licence d'une marque, en quelques mots, pour la liste des marques. */
export function licenceLabel(l: Licence | null | undefined, now = Date.now()): { text: string; className: string } {
  const s = licenceState(l, now);
  if (!s) return { text: "Aucune", className: "text-ink-faint" };
  if (s.state === "cut") return { text: `Expirée le ${fullDate(s.end)}`, className: "text-danger" };
  if (s.state === "grace") return { text: `Échue le ${fullDate(s.end)}`, className: "text-warning" };
  return { text: `Jusqu'au ${fullDate(s.end)}`, className: s.state === "soon" ? "text-warning" : "text-ink-soft" };
}

export const RENEW_MAILTO = (brand: string) =>
  `mailto:contact@brandid.online?subject=${encodeURIComponent(`Renouveler la licence de ${brand}`)}`;

export async function fetchLicences(ids: string[]): Promise<Record<string, Licence>> {
  const { data } = await supabase.from("licences").select("brand_book_id, status, period_end").in("brand_book_id", ids);
  return Object.fromEntries((data ?? []).map((l) => [l.brand_book_id, { status: l.status, period_end: l.period_end }]));
}
