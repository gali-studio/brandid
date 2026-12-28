import { supabase } from "@/integrations/supabase/client";

/** Prix affiché = prix payé (D17). Le montant encaissé est fixé par la base (payment_create), pas ici. */
export const LICENCE_PRICE = 35_000;
export const formatXof = (n: number) => `${n.toLocaleString("fr-FR").replace(/\u202f/g, "\u00a0")}\u00a0F\u00a0CFA`;

export const METHODS = [
  { id: "wave", label: "Wave" },
  { id: "orange", label: "Orange Money" },
  { id: "mtn", label: "MTN MoMo" },
  { id: "moov", label: "Moov Money" },
  { id: "djamo", label: "Djamo" },
] as const;
export type Method = (typeof METHODS)[number]["id"];

export const licencePath = (slug: string) => `/brand/${slug}/licence`;

/** D39, option A : hors Côte d'Ivoire, la licence se règle sur facture. */
export const invoiceMailto = (brand: string) =>
  `mailto:contact@brandid.online?subject=${encodeURIComponent(`Licence de ${brand} : paiement sur facture`)}&body=${encodeURIComponent("Pays :\nNom à indiquer sur la facture :\n")}`;

const CREATE_ERRORS: Record<string, string> = {
  already_active: "Cette marque a déjà une licence en cours. Vous pourrez la renouveler 60 jours avant son échéance.",
  forbidden: "Seul le propriétaire de l'espace de travail peut payer la licence de cette marque.",
  rate_limited: "Trop d'essais à la suite. Patientez 15 minutes avant de recommencer.",
  closed: "Le paiement en ligne n'est pas encore ouvert.",
  provider: "Le service de paiement ne répond pas. Vous n'avez pas été débité. Réessayez dans un instant.",
};

export async function startPayment(brandBookId: string, method: Method): Promise<{ url?: string; error?: string }> {
  const { data, error } = await supabase.functions.invoke("jeko", { body: { action: "create", brand_book_id: brandBookId, method } });
  if (!error && data?.url) return { url: data.url };
  return { error: CREATE_ERRORS[data?.error] ?? "Le paiement n'a pas pu démarrer. Vous n'avez pas été débité. Réessayez." };
}

export type PaymentStatus = "pending" | "accepted" | "refused" | "unknown";

export async function paymentStatus(id: string): Promise<{ status: PaymentStatus; reason?: string | null }> {
  const { data, error } = await supabase.functions.invoke("jeko", { body: { action: "status", payment_id: id } });
  if (error) return { status: "pending" }; // coupure réseau : on continue d'attendre
  if (data?.error) return { status: "unknown" };
  return { status: data.status, reason: data.reason };
}
