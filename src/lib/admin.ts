import { supabase } from "@/integrations/supabase/client";

export interface AdminBrand {
  brand_book_id: string;
  name: string;
  status: string;
  workspace_name: string;
  owner_email: string | null;
  created_at: string;
  sections_total: number;
  sections_filled: number;
  licence_status: "beta" | "active" | "grace" | "expired" | null;
  licence_end: string | null;
  workspace_id: string;
}

/** Offres de la grille. Le serveur refait le calcul : ces montants ne servent qu'à l'affichage. */
export const OFFERS = [
  { id: "unit", label: "Licence", seats: 1, amount: 35_000 },
  { id: "studio", label: "Pack Studio", seats: 5, amount: 150_000 },
  { id: "agence", label: "Pack Agence", seats: 15, amount: 360_000 },
  { id: "premium", label: "Premium Pack", seats: null, amount: null },
] as const;
export type Offer = (typeof OFFERS)[number]["id"];

/** Un pack payé qui a encore des licences à attribuer. */
export interface OpenPack {
  payment_id: string;
  workspace_id: string;
  offer: Offer;
  reference: string;
  remaining: number;
  deadline: string;
  brand_book_ids: string[];
}

export type AccessState = "none" | "beta" | "soon" | "ended" | "paid";

const DAY = 86_400_000;

/** « soon » : un accès bêta qui se termine dans les 14 jours. */
export function accessState(b: Pick<AdminBrand, "licence_status" | "licence_end">, now = Date.now()): AccessState {
  if (!b.licence_status || !b.licence_end) return "none";
  const left = new Date(b.licence_end).getTime() - now;
  if (b.licence_status === "expired" || left <= 0) return "ended";
  if (b.licence_status !== "beta") return "paid";
  return left <= 14 * DAY ? "soon" : "beta";
}

const rpc = (fn: string, args?: Record<string, unknown>) => (supabase as any).rpc(fn, args);

export async function listBrands(): Promise<AdminBrand[] | null> {
  const { data, error } = await rpc("admin_list_brand_books");
  return error ? null : (data ?? []);
}

export async function grantBeta(id: string, months: number): Promise<{ end?: string; error?: string }> {
  const { data, error } = await rpc("admin_grant_beta", { p_brand_book_id: id, p_months: months });
  if (data?.error === "paid_licence") return { error: "Cette marque a une licence payée : l'accès bêta ne s'applique pas." };
  if (error || !data?.ok) return { error: "Accès non accordé. Réessayez." };
  return { end: data.period_end };
}

const PAYMENT_ERRORS: Record<string, string> = {
  duplicate: "Cette référence a déjà servi. Aucune licence n'a été activée.",
  reference: "Indiquez le numéro de la facture (3 à 60 caractères).",
  brands: "Choisissez des marques d'une même agence, sans dépasser le nombre de licences.",
  premium: "Un Premium Pack compte plus de 15 licences et un montant.",
};

/** Facture réglée hors ligne (Zoho Books) : un an de licence pour chaque marque choisie. */
export async function recordPayment(input: { offer: Offer; reference: string; brandIds: string[]; seats?: number; amount?: number }): Promise<{ end?: string; remaining?: number; error?: string }> {
  const { data, error } = await rpc("admin_record_pack_payment", {
    p_offer: input.offer,
    p_reference: input.reference,
    p_brand_book_ids: input.brandIds,
    p_seats: input.seats ?? null,
    p_amount: input.amount ?? null,
  });
  if (data?.error && PAYMENT_ERRORS[data.error]) return { error: PAYMENT_ERRORS[data.error] };
  if (error || !data?.ok) return { error: "Paiement non enregistré. Réessayez." };
  return { end: data.period_end, remaining: data.remaining };
}

export async function listOpenPacks(): Promise<OpenPack[]> {
  const { data, error } = await rpc("admin_list_open_packs");
  return error ? [] : (data ?? []);
}

export async function assignPackSeat(paymentId: string, brandId: string): Promise<{ end?: string; error?: string }> {
  const { data, error } = await rpc("admin_assign_pack_seat", { p_payment_id: paymentId, p_brand_book_id: brandId });
  if (data?.error === "too_late") return { error: "L'année pour attribuer les licences de ce pack est passée." };
  if (data?.error === "full") return { error: "Ce pack n'a plus de licence à attribuer." };
  if (data?.error === "already") return { error: "Cette marque a déjà une licence de ce pack." };
  if (error || !data?.ok) return { error: "Licence non attribuée. Réessayez." };
  return { end: data.period_end };
}

/** La dernière activation payée : ce qu'une annulation retire. */
export interface Activation {
  provider: "manual" | "jeko";
  offer: Offer | null;
  amount_xof: number;
  activated_at: string;
  reference: string | null;
}

export async function lastActivation(brandId: string): Promise<Activation | null> {
  const { data, error } = await rpc("admin_last_activation", { p_brand_book_id: brandId });
  return error ? null : data;
}

/** Retire l'année accordée par le dernier paiement, qui reste enregistré. */
export async function cancelActivation(brandId: string, reason: string, release: boolean): Promise<{ end?: string; cut?: boolean; error?: string }> {
  const { data, error } = await rpc("admin_cancel_activation", { p_brand_book_id: brandId, p_reason: reason, p_release: release });
  if (data?.error === "reason") return { error: "Indiquez le motif (3 à 200 caractères)." };
  if (data?.error === "not_paid") return { error: "Cette marque n'a pas de licence payée en cours." };
  if (data?.error === "no_payment") return { error: "Aucun paiement enregistré pour cette marque." };
  if (error || !data?.ok) return { error: "Activation non annulée. Réessayez." };
  return { end: data.period_end, cut: data.status === "expired" };
}

export async function endBeta(id: string): Promise<boolean> {
  const { data, error } = await rpc("admin_end_beta", { p_brand_book_id: id });
  return !error && data?.ok === true;
}
