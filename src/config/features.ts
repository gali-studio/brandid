/**
 * Fonctionnalités codées mais hors périmètre du MVP.
 * Décisions D16, D20 et D22 (8-9 nov. 2026) : masquées dans l'interface, code et tables conservés jusqu'à la v2.
 * Ne pas réactiver sans décision du Product Owner (docs/FOUNDER_DECISIONS.md).
 */
export const FEATURES = {
  analytics: false,
  performance: false,
  cdnLinks: false,
  editorInvites: false,
  assetVersionCompare: false,
  legacyBilling: false,
  /** T24 : paiement en ligne par Jèko. À ouvrir au lancement (gates passés, compte Jèko vérifié, JEKO_MODE=live). */
  payment: false,
  /** D22 : suivi des visites des lecteurs (access_sessions, session_section_views, jeton localStorage) coupé au MVP. */
  readerTracking: false,
} as const;
