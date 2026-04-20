/**
 * ═══════════════════════════════════════════════
 * SOURCE DE VÉRITÉ — Plans & Fonctionnalités
 * ═══════════════════════════════════════════════
 *
 * CONVENTION :
 *   true   = disponible sur ce plan
 *   false  = non disponible
 *   string = valeur affichée (ex: "2", "Illimités")
 *
 * ═══════════════════════════════════════════════
 * WORKFLOW DE MISE À JOUR DES PLANS
 * ═══════════════════════════════════════════════
 *
 * 1. Une feature vient d'être implémentée ?
 *    → Changer sa valeur dans FEATURES[]
 *    → Le site se met à jour automatiquement
 *
 * 2. Un nouveau plan ou prix change ?
 *    → Modifier l'objet dans PLANS[]
 *
 * 3. Une feature est en cours de dev ?
 *    → Ajouter comingSoon: true
 *    → Badge "Bientôt" affiché automatiquement
 *
 * 4. Une feature doit être cachée temporairement ?
 *    → Commenter la ligne dans FEATURES[]
 *
 * NE PAS modifier manuellement PricingTable.tsx,
 * PricingPage.tsx, ni les cards de plan.
 * Ce fichier est la SEULE source de vérité.
 * ═══════════════════════════════════════════════
 */

export type PlanId = "free" | "pro" | "studio";
export type FeatureValue = boolean | string;

export type FeatureCategory =
  | "limits"
  | "core"
  | "collaboration"
  | "sharing"
  | "analytics"
  | "advanced";

export interface Feature {
  id: string;
  label: string;
  category: FeatureCategory;
  free: FeatureValue;
  pro: FeatureValue;
  studio: FeatureValue;
  highlight?: boolean;
  comingSoon?: boolean;
  tooltip?: string;
}

export interface Plan {
  id: PlanId;
  name: string;
  price: { monthly: number; annual: number };
  currency: string;
  description: string;
  cta: string;
  highlighted: boolean;
  badge?: string;
}

// ══════════════════════════════════════
// PLANS TARIFAIRES
// ══════════════════════════════════════
export const PLANS: Plan[] = [
  {
    id: "free",
    name: "Gratuit",
    price: { monthly: 0, annual: 0 },
    currency: "€",
    description: "Pour découvrir et tester BrandId.",
    cta: "Commencer gratuitement",
    highlighted: false,
  },
  {
    id: "pro",
    name: "Pro",
    price: { monthly: 10, annual: 6 },
    currency: "€",
    description: "Pour les créatifs et agences actives.",
    cta: "Passer au Pro",
    highlighted: true,
    badge: "Recommandé",
  },
  {
    id: "studio",
    name: "Studio",
    price: { monthly: 22, annual: 18 },
    currency: "€",
    description: "Pour les agences à fort volume.",
    cta: "Contacter l'équipe",
    highlighted: false,
  },
];

// ══════════════════════════════════════
// FONCTIONNALITÉS
// ── Modifier ICI pour mettre à jour
//    automatiquement tout le site ──
// ══════════════════════════════════════
export const FEATURES: Feature[] = [
  // ── LIMITES ──────────────────────────────────
  {
    id: "brand_books",
    label: "Brand books",
    category: "limits",
    free: "2",
    pro: "Illimités",
    studio: "Illimités",
    highlight: true,
  },
  {
    id: "members",
    label: "Membres par workspace",
    category: "limits",
    free: "2",
    pro: "5",
    studio: "Illimités",
  },

  // ── FONCTIONNALITÉS CORE ─────────────────────
  {
    id: "rich_editor",
    label: "Éditeur de blocs riche",
    category: "core",
    free: true,
    pro: true,
    studio: true,
    tooltip: "Image, Texte, Couleurs, Typographie, Do/Don't, Tokens, Icônes",
  },
  {
    id: "assets_hub",
    label: "Assets Hub",
    category: "core",
    free: true,
    pro: true,
    studio: true,
    tooltip: "Upload et organisation de vos fichiers de marque",
  },
  {
    id: "brand_score",
    label: "Brand Score automatique",
    category: "core",
    free: true,
    pro: true,
    studio: true,
    tooltip: "Score de complétude calculé en temps réel",
  },
  {
    id: "present_mode",
    label: "Mode présentation",
    category: "core",
    free: false,
    pro: true,
    studio: true,
    tooltip: "Présentation plein écran pour vos clients",
  },

  // ── COLLABORATION ────────────────────────────
  {
    id: "comments_validation",
    label: "Commentaires & validation",
    category: "collaboration",
    free: true,
    pro: true,
    studio: true,
  },
  {
    id: "changelog",
    label: "Historique des modifications",
    category: "collaboration",
    free: false,
    pro: true,
    studio: true,
    tooltip: "Suivi des changements par membre et par date",
  },

  // ── PARTAGE ──────────────────────────────────
  {
    id: "public_page",
    label: "Page publique partageable",
    category: "sharing",
    free: true,
    pro: true,
    studio: true,
    tooltip: "Lien unique pour votre client, sans compte requis",
  },
  {
    id: "password_protection",
    label: "Protection par mot de passe",
    category: "sharing",
    free: false,
    pro: true,
    studio: true,
  },
  {
    id: "custom_slug",
    label: "Lien personnalisé",
    category: "sharing",
    free: false,
    pro: true,
    studio: true,
    tooltip:
      "brandid.online/p/votre-marque au lieu d'un token aléatoire",
  },
  {
    id: "scheduled_publish",
    label: "Publication programmée",
    category: "sharing",
    free: false,
    pro: true,
    studio: true,
  },

  // ── ANALYTICS ────────────────────────────────
  {
    id: "analytics",
    label: "Analytics visiteurs",
    category: "analytics",
    free: false,
    pro: true,
    studio: true,
    tooltip: "Vues, visiteurs uniques, pays, taux mobile",
  },
  {
    id: "export_data",
    label: "Export CSV des données",
    category: "analytics",
    free: false,
    pro: true,
    studio: true,
  },

  // ── AVANCÉ ───────────────────────────────────
  {
    id: "export_tokens",
    label: "Export CSS / JSON tokens",
    category: "advanced",
    free: false,
    pro: true,
    studio: true,
  },
  {
    id: "pdf_export",
    label: "Export PDF",
    category: "advanced",
    free: false,
    pro: true,
    studio: true,
  },

  // ── STUDIO ONLY ──────────────────────────────
  {
    id: "priority_support",
    label: "Support prioritaire",
    category: "advanced",
    free: false,
    pro: false,
    studio: true,
  },
  {
    id: "custom_domain",
    label: "Domaine personnalisé",
    category: "advanced",
    free: false,
    pro: false,
    studio: true,
    comingSoon: true,
  },

  // ─────────────────────────────────────────────
  // FONCTIONNALITÉS RETIRÉES (commentées)
  // Décommenter quand implémentées
  // ─────────────────────────────────────────────
  // { id: 'white_label', label: 'Marque blanche', category: 'advanced', free: false, pro: false, studio: true },
  // { id: 'api_webhooks', label: 'API + Webhooks', category: 'advanced', free: false, pro: false, studio: true },
  // { id: 'integrations', label: 'Intégrations Figma · Canva · Slack', category: 'advanced', free: false, pro: false, studio: true },
];

// ══════════════════════════════════════
// HELPERS
// ══════════════════════════════════════
export const FEATURE_CATEGORIES: Record<FeatureCategory, string> = {
  limits: "Limites",
  core: "Fonctionnalités",
  collaboration: "Collaboration",
  sharing: "Partage & Publication",
  analytics: "Analytics",
  advanced: "Avancé",
};

/** Retourne les features groupées par catégorie (ordre stable). */
export function getFeaturesByCategory(): Record<FeatureCategory, Feature[]> {
  const groups = {
    limits: [],
    core: [],
    collaboration: [],
    sharing: [],
    analytics: [],
    advanced: [],
  } as Record<FeatureCategory, Feature[]>;
  for (const f of FEATURES) groups[f.category].push(f);
  return groups;
}

/** Vérifie si un plan a accès à une feature. */
export function hasFeature(planId: PlanId, featureId: string): boolean {
  const feature = FEATURES.find((f) => f.id === featureId);
  if (!feature) return false;
  const val = feature[planId];
  return val === true || (typeof val === "string" && val !== "✗" && val !== "false");
}

/** Retourne le prix formaté. */
export function formatPrice(plan: Plan, period: "monthly" | "annual"): string {
  const price = plan.price[period];
  if (price === 0) return "Gratuit";
  return `${price}${plan.currency}`;
}
