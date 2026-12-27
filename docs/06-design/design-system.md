---
title: Design system BrandId
description: Référence unique de l'interface : jetons, texte, formes, composants, accessibilité, gouvernance.
owner: Gali Studio — Gauthier Ekoue-Bla (Product Owner)
status: IN_REVIEW
version: 1.0
created: 2026-12-27
updated: 2026-12-27
related: [parcours.md, ../03-product/audit-ux.md]
---

# Design system BrandId 1.0

Référence unique. En cas d'écart entre ce document et le code, on corrige l'un des deux dans la même pull request. Les pratiques viennent de Yema (design system de Scoptiva) ; l'orange, Outfit et Geist restent ceux de BrandId.

## 1. Cinq règles

1. **Une seule action pleine par écran.** Orange pour l'action qui fait avancer le parcours. Les autres sont en contour, en noir (« Valider » côté client) ou en lien.
2. **Aucune couleur écrite à la main.** On utilise les jetons. Un test échoue si une couleur de l'interface revient en dur.
3. **La couleur a un sens** : orange pour agir, vert pour validé, ambre pour à surveiller, rouge pour supprimer ou refuser. Un état s'écrit toujours en toutes lettres, jamais par la couleur seule.
4. **Mobile d'abord.** Cible tactile de 44 px, champ à 16 px, aucune action accessible seulement au survol.
5. **On n'affiche que ce qui existe.** Aucune promesse, statistique ou réglage sans effet réel.

## 2. Couleurs

Déclarées dans `src/index.css`, exposées dans `tailwind.config.ts`.

| Classe | HEX | Usage |
| --- | --- | --- |
| `bg-page` | #EDEDEC | Fond de page |
| `bg-white` | #FFFFFF | Cartes |
| `bg-inset` | #F5F4F2 | Champs, zones dans une carte |
| `bg-night` | #1E1E1C | Présentation, blocs sombres |
| `text-ink` | #1A1A18 | Texte principal, texte sur orange |
| `text-ink-soft` | #575553 | Texte secondaire |
| `text-ink-faint` | #6B6967 | Légendes, aide |
| `bg-brand` | #FF6600 | Action principale, repères |
| `hover:bg-brand-hover` | #E55A00 | Survol |
| `text-brand-ink` | #AE4000 | Orange en texte et en lien |
| `bg-brand-soft` | orange à 10 % | Élément actif |
| `text-success` `text-warning` `text-danger` | vert, ambre, rouge foncés | États, avec leur fond `-soft` |
| `border-line` `border-line-strong` | noir à 8 % et 18 % | Séparations, contours |

**Changement par rapport à Titan Pro.** Le blanc sur #FF6600 donne 2,9:1 et l'orange en texte 2,9:1 : illisibles. Le texte des boutons orange passe en encre (6:1) et les liens en #AE4000. L'orange de marque ne change pas. Les dégradés et les ombres orange disparaissent.

Sur une couleur choisie par l'agence, `readableOn(hex)` décide du texte blanc ou encre.

Dans la page publique, le thème sombre redéfinit les jetons sous `[data-viewer-theme="dark"]`. Aucun composant ne lit le thème en JavaScript.

## 3. Texte

Logo en **Outfit**, par le composant `Logo` uniquement. Interface en **Geist**.

| Classe | Taille | Usage |
| --- | --- | --- |
| `text-label` | 11 px | Surtitres en capitales, rien d'autre |
| `text-xs` | 12 px | Légendes, minimum pour tout le reste |
| `text-small` | 13 px | Texte secondaire |
| `text-sm` | 14 px | Texte de l'application |
| `text-body` | 15 px | Texte des pages publiques |
| `text-lg` | 18 px | Titre de carte |
| `text-heading` | 22 px | Titre de section |
| `text-object` | 28 px | Titre de chapitre |
| `titan-h1` | 36 à 64 px | Titre d'une page publique |

## 4. Formes

- Rayons : 6 (repères), 10 (étiquettes), 16 (cartes internes), 28 (`rounded-card`), pilule (boutons, champs courts).
- Ombres : `shadow-card`, `shadow-float` (menus, dialogues), `shadow-sheet` (feuilles sur téléphone).
- Espacements : 4, 8, 12, 16, 24, 32, 40. Marges de page : 16 px sur téléphone, 24 sur tablette, 40 sur ordinateur.

## 5. Composants à réutiliser

| Besoin | Composant |
| --- | --- |
| Bouton | `ui/button` (`default`, `black`, `outline`, `destructive`, `link`) |
| Champ, liste avec recherche | `ui/input`, `ui/SearchableSelect` |
| Dialogue (feuille en bas sur téléphone) | `ui/dialog` |
| Logo | `brand/Logo` |
| Identité d'une marque | `brand/BrandIdentityForm` |
| Page publique | `public/PageHero`, `public/FinalCta`, `shared/PublicNavbar`, `shared/Footer` |
| État pour un lecteur (lien expiré, protégé) | `public/PublicMessage` |
| Bloc vu par le client | `viewer/ReadOnlyBlock` |

Un nouveau type de bloc se livre en quatre points : éditeur, `ReadOnlyBlock`, règle « vide » dans `lib/blocks.ts`, contenu d'exemple dans `blocks.test.tsx`. Le test échoue s'il en manque un.

## 6. Accessibilité

Contraste d'au moins 4,5:1, focus clavier visible, nom accessible sur chaque bouton à icône, étiquette sur chaque champ, `aria-current` dans la navigation, animations coupées si l'appareil le demande, glisser-déposer toujours doublé par des boutons.

## 7. Rédaction

Français, vouvoiement, phrases courtes. Un bouton dit ce qu'il fait, et garde ce nom partout : « Envoyer en revue », « Publier », « Modifier le plan ». Une erreur dit quoi faire. Montants en « F CFA », jamais « HT ».

## 8. Gouvernance

- Ce fichier fait foi. Le Project claude.ai et la Knowledge de Lovable n'en portent qu'un résumé.
- Tout écart se justifie dans la pull request, puis s'ajoute à l'historique.
- Icônes : `lucide-react`, déjà partout. La migration vers Remixicon (décision T9) n'est pas engagée ; elle reste à confirmer.

| Version | Date | Changement |
| --- | --- | --- |
| 1.0 | 2026-12-27 | Première version. Jetons nommés, contrastes corrigés, échelle de texte, une action pleine par écran, garde-fous automatiques |
