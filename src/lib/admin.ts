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

/** Paiement reçu hors ligne (client hors Côte d'Ivoire, facture Zoho Books) : un an de licence. */
export async function recordPayment(id: string, reference: string): Promise<{ end?: string; error?: string }> {
  const { data, error } = await rpc("admin_record_payment", { p_brand_book_id: id, p_reference: reference });
  if (data?.error === "duplicate") return { error: "Cette référence a déjà servi. La licence n'a pas été prolongée." };
  if (data?.error === "reference") return { error: "Indiquez le numéro de la facture (3 à 60 caractères)." };
  if (error || !data?.ok) return { error: "Paiement non enregistré. Réessayez." };
  return { end: data.period_end };
}

export async function endBeta(id: string): Promise<boolean> {
  const { data, error } = await rpc("admin_end_beta", { p_brand_book_id: id });
  return !error && data?.ok === true;
}
