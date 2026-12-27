/**
 * Accès à la revue client par lien (lot 4.3). Le réviseur n'a pas de compte :
 * chaque appel passe par une fonction serveur qui vérifie le jeton
 * (migration 20261227010000_lot_4_3a_revue_client.sql).
 */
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
  const sections = chapters.flatMap((c) => c.sections);
  return {
    total: sections.length,
    approved: sections.filter((s) => s.validation_status === "approved").length,
    changes: sections.filter((s) => s.validation_status === "rejected").length,
  };
}
