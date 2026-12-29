/**
 * Source unique de la page /changelog. L'entrée la plus récente en premier.
 * N'y mettre que ce qui est en ligne.
 */
export interface ChangelogEntry {
  date: string;
  title: string;
  items: string[];
}

export const changelog: ChangelogEntry[] = [
  {
    date: "Décembre 2026",
    title: "Un parcours complet, du plan à la publication",
    items: [
      "Modèles adaptés à huit types de marque, avec 37 chapitres à cocher avant de commencer.",
      "Accueil plus direct : tri, liste ou grille, et paramètres ouverts sans quitter la page.",
      "Textes : listes à puces et tableaux collés gardent leur mise en forme, jusque sur la page publique.",
      "Fichiers : type modifiable, et logos blancs visibles sur fond sombre.",
      "Éditeur plus clair : le nom de la marque ouvre son menu, et la colonne de gauche ne montre que le plan.",
      "Revue client par lien personnel : valider, demander une modification, commenter.",
      "Nom, secteur, pays et couleur modifiables après la création.",
      "Plan du brand book : renommer, déplacer, ajouter ou supprimer chapitres et sections.",
      "Éditeur utilisable sur téléphone.",
      "Nouveaux blocs : typographie, lien, espacement.",
      "Page publique repensée : seules les sections remplies apparaissent.",
      "Une section validée puis modifiée repasse à relire, pour que votre client revoie le changement.",
      "Correction : une modification demandée par le client apparaît clairement dans l'éditeur.",
      "Correction : les blocs couleurs, tokens, icônes, illustrations et « à faire, à éviter » s'affichent chez le client.",
      "Correction : le mode présentation montre le contenu réel des sections.",
    ],
  },
  {
    date: "Novembre 2026",
    title: "Un accès mieux protégé",
    items: [
      "Accès aux brand books publiés vérifié côté serveur.",
      "Mot de passe et date de fin sur le lien public.",
    ],
  },
];
