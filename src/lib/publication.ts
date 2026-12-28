/**
 * Lien public d'un brand book. Une marque garde le même lien d'une mise à jour à l'autre :
 * on modifie la publication en cours, on n'en crée une que s'il n'en existe pas.
 */
import { supabase } from "@/integrations/supabase/client";

/** « document » : une page continue. « planches » : une section par écran. */
export type PublicationLayout = "document" | "planches";
export const toLayout = (value: unknown): PublicationLayout => (value === "planches" ? "planches" : "document");

export interface PublicationLink {
  id: string;
  token: string;
  protected: boolean;
  expiresAt: string | null;
  layout: PublicationLayout;
}

export interface PublicationOptions {
  /** true : lien protégé. Sans nouveau mot de passe, celui en place est conservé. */
  usePassword: boolean;
  password: string;
  /** Date au format AAAA-MM-JJ, ou chaîne vide pour un lien sans expiration. */
  expiresOn: string;
  layout?: PublicationLayout;
}

/** Le lien reste valable jusqu'à la fin du jour choisi, heure locale. */
export const endOfDay = (date: string): string | null => (date ? new Date(`${date}T23:59:59`).toISOString() : null);

export const toDateInput = (iso: string | null): string => {
  if (!iso) return "";
  const d = new Date(iso);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

/** Message d'erreur à afficher, ou null si les options sont valides. */
export function validateOptions(options: PublicationOptions, current: PublicationLink | null, now = new Date()): string | null {
  if (options.usePassword && !options.password && !current?.protected) return "Saisissez un mot de passe pour protéger le lien.";
  const expires = endOfDay(options.expiresOn);
  if (expires && new Date(expires) <= now) return "La date d'expiration doit être à venir.";
  return null;
}

/** Colonnes à écrire. `passwordHash` : empreinte d'un nouveau mot de passe, sinon undefined. */
export function publicationChanges(options: PublicationOptions, passwordHash?: string) {
  return {
    expires_at: endOfDay(options.expiresOn),
    ...(options.layout ? { layout: options.layout } : {}),
    ...(!options.usePassword ? { password_hash: null } : passwordHash ? { password_hash: passwordHash } : {}),
  };
}

const toLink = (row: any): PublicationLink => ({
  id: row.id,
  token: row.token,
  protected: !!row.password_hash,
  expiresAt: row.expires_at,
  layout: toLayout(row.layout),
});

const COLUMNS = "id, token, password_hash, expires_at, layout";

export async function fetchPublication(brandBookId: string): Promise<PublicationLink | null> {
  const { data, error } = await supabase
    .from("publication_configs")
    .select(COLUMNS as any)
    .eq("brand_book_id", brandBookId)
    .is("revoked_at" as any, null)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  return data ? toLink(data) : null;
}

export async function savePublication(brandBookId: string, options: PublicationOptions): Promise<PublicationLink> {
  let hash: string | undefined;
  if (options.usePassword && options.password) {
    const { data, error } = await supabase.functions.invoke("hash-publication-password", {
      body: { password: options.password },
    });
    if (error || !data?.hash) throw new Error("Le mot de passe n'a pas pu être enregistré. Réessayez.");
    hash = data.hash;
  }
  // Relu juste avant l'écriture : ne jamais créer un second lien par erreur.
  const current = await fetchPublication(brandBookId);
  const invalid = validateOptions(options, current);
  if (invalid) throw new Error(invalid);

  const changes = publicationChanges(options, hash);
  const table = supabase.from("publication_configs");
  const { data, error } = current
    ? await table.update(changes as any).eq("id", current.id).select(COLUMNS as any).single()
    : await table.insert({ brand_book_id: brandBookId, scope: "full", selected_ids: [], ...changes } as any).select(COLUMNS as any).single();
  if (error) throw error;
  return toLink(data);
}
