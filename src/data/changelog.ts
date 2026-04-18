// ─────────────────────────────────────────────────────────────
// Changelog — source unique pour la page /changelog
//
// Pour ajouter une entrée : copier le bloc le plus récent en
// haut du tableau, incrémenter la version, mettre à jour la
// date, et lister les nouveautés / améliorations / corrections.
//
// `current: true` ne doit être présent que sur UNE entrée
// (la version en cours). Les autres l'omettent.
// ─────────────────────────────────────────────────────────────

export interface ChangelogEntry {
  ver: string;
  title: string;
  date: string;
  current?: boolean;
  nouveau?: string[];
  ameliorations?: string[];
  corrections?: string[];
}

export const changelog: ChangelogEntry[] = [
  {
    ver: "6.2",
    title: "Maturité chapitres + Do/Don't",
    date: "Avril 2026",
    current: true,
    nouveau: [
      "Nouveau bloc Do/Don't avec image + description par côté",
      "6 statuts de maturité par chapitre : Nouveau · Bêta · Stable · En révision · Déprécié · À corriger",
      "Dropdown de statut directement dans l'en-tête de chapitre",
    ],
    ameliorations: [
      "Statut chapitre (maturité) et statut section (validation client) maintenant clairement séparés",
    ],
  },
  {
    ver: "6.1",
    title: "Titan Pro — Refonte visuelle",
    date: "Avril 2026",
    nouveau: [
      "Nouveau design system Titan Pro : cartes blanches flottantes sur fond gris chaud (#EDEDEC)",
      "Boutons pill-shaped (rounded-full) avec orange #FF6600 sur les CTA primaires",
      "Inputs arrondis avec fond #F5F4F2",
    ],
    ameliorations: [
      "Landing page, auth (login/register), dashboard, viewer et page publique migrés vers Titan Pro",
      "Sidebar dashboard et viewer en cartes blanches flottantes",
      "Topbar transparente sans border ni shadow pour un rendu sans couture",
      "Refactor des variants shadcn (Button / Card / Input) pour appliquer le style globalement",
    ],
  },
  {
    ver: "6.0",
    title: "Tokens & Color System Pro",
    date: "Mars 2026",
    nouveau: [
      "Bloc Tokens : éditeur d'architecture de design tokens",
      "Bloc Couleurs Pro avec gestion avancée des palettes",
      "Template Design System (17 chapitres) avec badge violet dédié",
    ],
  },
  {
    ver: "5.1",
    title: "Le MVP Complet",
    date: "Mars 2026",
    nouveau: [
      "Éditeur de blocs riche (texte, image, vidéo, audio, fichier, code, couleurs)",
      "Polices Google Fonts + upload TTF/WOFF personnalisé",
      "Onboarding 4 étapes pour les nouveaux comptes",
      "Centre de notifications temps réel",
      "Page publique /p/[token] avec tracking silencieux",
      "Mode présentation plein écran + navigation clavier",
      "Cmd+K palette de commandes rapides",
    ],
    ameliorations: [
      "Brand Score refondu : sections 70% + assets 30%",
      "Dashboard : skeletons de chargement + empty states",
      "Password reset dans le flux d'authentification",
    ],
  },
  {
    ver: "5.0",
    title: "Pain Killers",
    date: "Février 2026",
    nouveau: [
      "Live CDN Links permanents par type d'asset",
      "Analytics visiteurs + heatmap sections",
      "Comparaison de versions avec slider",
      "Gestion des expirations d'assets + alertes",
      "Intégrations Figma, Canva, Google Drive, Slack, Notion",
    ],
  },
  {
    ver: "4.0",
    title: "Viewer Pro",
    date: "Janvier 2026",
    nouveau: [
      "Viewer avec sidebar scroll-spy",
      "Validation sections : Validé / En cours / À corriger",
      "Commentaires threadés avec résolution",
      "Publication modulaire avec sélection de chapitres",
    ],
  },
  {
    ver: "2.0",
    title: "Workspace & Collaboration",
    date: "Novembre 2025",
    nouveau: [
      "Workspace multi-membres avec rôles",
      "Invitations par email avec token 7 jours",
      "Dashboard 3 colonnes avec métriques",
    ],
  },
  {
    ver: "1.0",
    title: "Lancement",
    date: "Octobre 2025",
    nouveau: [
      "Auth Supabase · Wizard création brand book",
      "Templates : Complet · Essentiel · Minimal · Startup",
      "Structure chapitres + sections",
    ],
  },
];
