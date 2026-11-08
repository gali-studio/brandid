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
    ver: "Bêta privée",
    title: "Bêta privée — 2026",
    date: "2026",
    current: true,
    nouveau: [
      "Création de brand books à partir de templates",
      "Bibliothèque d'assets : logos, couleurs, polices",
      "Publication par lien",
    ],
    ameliorations: [
      "En cours : revue et validation client par lien, publication sécurisée côté serveur, licence par marque en FCFA",
    ],
  },
];
