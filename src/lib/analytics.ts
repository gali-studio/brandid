/**
 * Mesure produit (D25) : PostHog seul, événements et erreurs.
 *
 * - Inactif tant que VITE_POSTHOG_KEY n'est pas renseignée (clé publique de projet).
 * - Jamais chargé sur les pages des lecteurs et des réviseurs (D22) ni sur les pages
 *   dont l'URL porte un jeton : /p/, /r/, /accept-invite/, /reset-password.
 * - Respecte « Do Not Track » ; pas d'autocapture, pas d'enregistrement de session ;
 *   profil créé seulement après connexion, identifié par l'id du compte (jamais l'email).
 * - Aucun cookie ni stockage local (persistance en mémoire) : la politique de
 *   confidentialité n'annonce que des cookies strictement nécessaires.
 * - Avant de renseigner la clé : mentionner PostHog (mesure d'audience, hébergement UE)
 *   dans la politique de confidentialité (relecture juriste).
 */
import type { PostHog } from "posthog-js";

const KEY = import.meta.env.VITE_POSTHOG_KEY as string | undefined;
const HOST = (import.meta.env.VITE_POSTHOG_HOST as string | undefined) || "https://eu.i.posthog.com";

const EXCLUDED_PREFIXES = ["/p/", "/r/", "/accept-invite/", "/reset-password"];

export type AnalyticsEvent =
  | "signed_up"
  | "brand_book_created"
  | "brand_book_published"
  | "review_link_created"
  | "brand_pack_downloaded";

let client: PostHog | null = null;
let loading: Promise<PostHog | null> | null = null;
let pendingUserId: string | null = null;

export const isTrackedPath = (pathname: string) =>
  !EXCLUDED_PREFIXES.some((p) => pathname === p.replace(/\/$/, "") || pathname.startsWith(p));

const doNotTrack = () => {
  try {
    return navigator.doNotTrack === "1" || (window as unknown as { doNotTrack?: string }).doNotTrack === "1";
  } catch {
    return false;
  }
};

export const analyticsEnabled = () => !!KEY && !doNotTrack();

/** Charge PostHog à la demande. Renvoie null si la mesure est désactivée ou exclue. */
export function initAnalytics(pathname: string): Promise<PostHog | null> {
  if (!analyticsEnabled() || !isTrackedPath(pathname)) return Promise.resolve(client);
  if (client) return Promise.resolve(client);
  if (!loading) {
    loading = import("posthog-js")
      .then(({ default: posthog }) => {
        posthog.init(KEY as string, {
          api_host: HOST,
          autocapture: false,
          capture_pageview: false,
          capture_pageleave: false,
          disable_session_recording: true,
          person_profiles: "identified_only",
          respect_dnt: true,
          capture_exceptions: true,
          persistence: "memory",
        });
        client = posthog;
        if (pendingUserId) posthog.identify(pendingUserId);
        return client;
      })
      .catch(() => null);
  }
  return loading;
}

const currentPathTracked = () => {
  try {
    return isTrackedPath(window.location.pathname);
  } catch {
    return false;
  }
};

export function trackPage(pathname: string) {
  if (!client || !isTrackedPath(pathname)) return;
  client.capture("$pageview", { $current_url: `${window.location.origin}${pathname}` });
}

export function track(event: AnalyticsEvent, properties?: Record<string, string | number | boolean>) {
  if (!client || !currentPathTracked()) return;
  client.capture(event, properties);
}

export function identifyUser(userId: string) {
  pendingUserId = userId;
  client?.identify(userId);
}

export function resetUser() {
  pendingUserId = null;
  client?.reset();
}

/** Réservé aux tests. */
export function __setClientForTests(c: PostHog | null) {
  client = c;
}
