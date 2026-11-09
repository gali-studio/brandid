/**
 * Fonctionnalités codées mais hors périmètre du MVP.
 * Décisions D16 et P2 (8 nov. 2026) : masquées dans l'interface, code et tables conservés jusqu'à la v2.
 * Ne pas réactiver sans décision du Product Owner (docs/FOUNDER_DECISIONS.md).
 */
export const FEATURES = {
  analytics: false,
  performance: false,
  cdnLinks: false,
  editorInvites: false,
  assetVersionCompare: false,
  legacyBilling: false,
} as const;
