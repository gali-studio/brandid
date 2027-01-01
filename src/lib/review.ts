/**
 * Accès à la revue client par lien (lot 4.3). Le réviseur n'a pas de compte :
 * chaque appel passe par une fonction serveur qui vérifie le jeton
 * (migration 20261227010000_lot_4_3a_revue_client.sql).
 */
import { isBlockEmpty } from "@/lib/blocks";
import { supabase } from "@/integrations/supabase/client";
import type { Chapter } from "@/components/viewer/ReadOnlyBlock";

export type ReviewDecision = "approved" | "rejected";

export interface ReviewComment {
  id: string;
  section_id: string;
  parent_id: string | null;
  body: string;
  from_reviewer: boolean;
  author_name: string;
  resolved: boolean;
  created_at: string;
}

export interface ReviewContent {
  brand_book: {
    id: string;
    name: string;
    description: string | null;
    primary_color: string | null;
    sector: string | null;
    updated_at: string;
  };
  review: { reviewer_name: string; expires_at: string; completed: boolean };
  chapters: Chapter[];
  /** Vrai seulement si la marque a une licence valide. */
  downloads?: boolean;
  comments: ReviewComment[];
}

export type ReviewError =
  | "not_found"
  | "expired"
  | "section_not_found"
  | "rate_limited"
  | "invalid_body"
  | "invalid_decision"
  | "network";

export const REVIEW_ERROR_MESSAGES: Record<ReviewError, string> = {
  not_found: "Ce lien de revue n'est pas valide ou a été désactivé.",
  expired: "Ce lien de revue a expiré.",
  section_not_found: "Cette section n'existe plus.",
  rate_limited: "Trop d'actions en peu de temps. Réessayez dans quelques minutes.",
  invalid_body: "Le commentaire doit contenir entre 1 et 2 000 caractères.",
  invalid_decision: "Action non reconnue.",
  network: "Connexion impossible. Vérifiez votre réseau et réessayez.",
};

/** Un jeton de revue est une chaîne hexadécimale de 48 caractères. */
export const isReviewToken = (token: string | undefined): token is string =>
  !!token && /^[0-9a-f]{48}$/.test(token);

type RpcResult = { error?: ReviewError } & Record<string, unknown>;

// Les fonctions de revue ne figurent pas encore dans les types générés :
// appel typé localement en attendant la régénération par Lovable.
async function rpc(fn: string, args: Record<string, unknown>): Promise<RpcResult> {
  const { data, error } = await (supabase.rpc as unknown as (
    f: string,
    a: Record<string, unknown>,
  ) => Promise<{ data: unknown; error: unknown }>)(fn, args);
  if (error || !data || typeof data !== "object") return { error: "network" };
  return data as RpcResult;
}

export async function fetchReview(token: string): Promise<{ content?: ReviewContent; error?: ReviewError }> {
  const data = await rpc("get_review_content", { p_token: token });
  if (data.error) return { error: data.error };
  return { content: data as unknown as ReviewContent };
}

export async function addReviewComment(token: string, sectionId: string, body: string) {
  const data = await rpc("add_review_comment", { p_token: token, p_section_id: sectionId, p_body: body });
  return { error: data.error };
}

export async function setReviewDecision(token: string, sectionId: string, decision: ReviewDecision) {
  const data = await rpc("set_review_decision", { p_token: token, p_section_id: sectionId, p_decision: decision });
  return { error: data.error, completed: data.completed === true };
}

/** Compte les sections validées sur l'ensemble du brand book. */
export function reviewProgress(chapters: Chapter[]) {
  // Une section vide n'a rien à valider : elle ne compte pas dans l'avancement.
  const sections = chapters.flatMap((c) => c.sections).filter((s) => (s.blocks ?? []).some((b) => !isBlockEmpty(b)));
  return {
    total: sections.length,
    approved: sections.filter((s) => s.validation_status === "approved").length,
    changes: sections.filter((s) => s.validation_status === "rejected").length,
  };
}

// ─── Côté créateur ───────────────────────────────────────────

export interface ReviewLink {
  id: string;
  reviewer_name: string;
  reviewer_email: string;
  expires_at: string;
  revoked_at: string | null;
  completed_at: string | null;
  created_at: string;
}

export type ReviewLinkState = "active" | "completed" | "expired" | "revoked";

export function reviewLinkState(link: ReviewLink, now: Date = new Date()): ReviewLinkState {
  if (link.revoked_at) return "revoked";
  if (new Date(link.expires_at) <= now) return "expired";
  if (link.completed_at) return "completed";
  return "active";
}

export const CREATE_ERROR_MESSAGES: Record<string, string> = {
  unauthenticated: "Reconnectez-vous pour envoyer ce brand book en revue.",
  forbidden: "Vous ne pouvez pas envoyer ce brand book en revue.",
  invalid_name: "Indiquez le nom du client (80 caractères au plus).",
  invalid_email: "Indiquez une adresse email valide.",
  network: "Connexion impossible. Réessayez.",
};

export async function createReviewLink(brandBookId: string, name: string, email: string) {
  const data = await rpc("create_review_link", {
    p_brand_book_id: brandBookId,
    p_reviewer_name: name,
    p_reviewer_email: email,
  });
  if (data.error) return { error: String(data.error) };
  return { id: data.id as string, token: data.token as string, expiresAt: data.expires_at as string };
}

export async function revokeReviewLink(id: string) {
  const data = await rpc("revoke_review_link", { p_id: id });
  return { error: data.error ? String(data.error) : undefined };
}

export async function listReviewLinks(brandBookId: string): Promise<ReviewLink[]> {
  // Table absente des types générés. Appeler from() sur le client : détachée, la méthode perd son `this`.
  const client = supabase as unknown as {
    from: (t: string) => {
      select: (c: string) => {
        eq: (k: string, v: string) => {
          order: (k: string, o: { ascending: boolean }) => Promise<{ data: ReviewLink[] | null; error: unknown }>;
        };
      };
    };
  };
  const { data, error } = await client
    .from("review_links")
    .select("id, reviewer_name, reviewer_email, expires_at, revoked_at, completed_at, created_at")
    .eq("brand_book_id", brandBookId)
    .order("created_at", { ascending: false });
  if (error || !data) return [];
  return data;
}

export const reviewUrl = (token: string, origin: string = window.location.origin) =>
  `${origin.replace(/\/+$/, "")}/r/${token}`;

export const whatsappShareUrl = (reviewerName: string, brandName: string, url: string) =>
  `https://wa.me/?text=${encodeURIComponent(
    `Bonjour ${reviewerName}, voici le brand book « ${brandName} » à relire et valider : ${url}`,
  )}`;
