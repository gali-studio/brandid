---
title: Design system BrandID
description: Référence unique de l'interface : jetons, texte, formes, composants, accessibilité, gouvernance.
owner: Gali Studio — Gauthier Ekoue-Bla (Product Owner)
status: IN_REVIEW
version: 2.1
created: 2026-12-27
updated: 2026-12-28
related: [parcours.md, ../03-product/audit-ux.md]
---

# Design system BrandID 2.1

Référence unique. En cas d'écart entre ce document et le code, on corrige l'un des deux dans la même pull request. Les pratiques viennent de Yema (design system de Scoptiva) ; le logo de BrandID est en Figtree depuis le 1er janvier 2027 ; le #1B1B18 porte les actions et l'orange #FF5E1F les repères depuis le 1er janvier 2027 (décision du fondateur) ; les polices sont celles choisies par le fondateur le 27 décembre 2026.

## 1. Six règles

1. **Une seule action pleine par écran.** Presque noir (#1B1B18) pour l'action qui fait avancer le parcours, en-tête compris. Les autres sont en noir (enregistrer, confirmer), en contour ou en lien.
2. **Aucune couleur écrite à la main.** On utilise les jetons. Un test échoue si une couleur de l'interface revient en dur.
3. **La couleur a un sens** : presque noir pour agir, orange pour repérer et lier, vert pour validé, ambre pour à surveiller, rouge pour supprimer ou refuser. Un état s'écrit toujours en toutes lettres, jamais par la couleur seule.
4. **Mobile d'abord.** Cible tactile de 44 px, champ à 16 px, aucune action accessible seulement au survol.
5. **On n'affiche que ce qui existe.** Aucune promesse, statistique ou réglage sans effet réel.
6. **La couleur vive à l'écran est celle du client.** L'orange de BrandID se limite aux liens, au logo, à la page active, à la pastille de notification et au statut « Brouillon ». Une couleur de marque proposée par défaut est l'encre #1A1A18.

## 2. Couleurs

Déclarées dans `src/index.css`, exposées dans `tailwind.config.ts`.

| Classe | HEX | Usage |
| --- | --- | --- |
| `bg-page` | #F5F7FA | Fond de page |
| `bg-white` | #FFFFFF | Cartes |
| `bg-inset` | #EFF2F5 | Champs, zones dans une carte |
| `bg-night` | #1E1E1C | Présentation, blocs sombres |
| `text-ink` | #1A1A18 | Texte principal |
| `text-ink-soft` | #575553 | Texte secondaire |
| `text-ink-faint` | #6B6967 | Légendes, aide |
| `bg-brand` | #1B1B18 | Action principale |
| `hover:bg-brand-hover` | #33332E | Survol |
| `text-brand-ink` | #FF5E1F | Lien et action en texte |
| `bg-brand-soft` | orange à 10 % | Zone de dépôt active |
| `bg-repere` | #FF5E1F | Logo, barre de la page active |
| `text-repere-ink` | #C23600 | Orange en texte, pastille de notification |
| `text-success` `text-warning` `text-danger` | vert, ambre, rouge foncés | États, avec leur fond `-soft` |
| `border-line` `border-line-strong` | encre à 10 %, noir à 18 % | Séparations, contours |
| `border-border` | #E7E4E0 | Filets des grilles jointives |

**Texte sur les boutons : blanc** (`text-on-brand`) sur #1B1B18. Les liens sont en #FF5E1F (décision du fondateur) : contraste 3,1:1, sous les 4,5:1 recommandés pour du petit texte. Jamais de texte blanc sur l'orange. En mode sombre, les boutons s'inversent. Ni dégradé ni ombre colorée. L'avancement validé est vert.

Sur une couleur choisie par l'agence, `readableOn(hex)` décide du texte blanc ou encre.

Dans la page publique, le thème sombre redéfinit les jetons sous `[data-viewer-theme="dark"]`. Aucun composant ne lit le thème en JavaScript.

## 3. Texte

Quatre polices, un rôle chacune. Le choix est du fondateur ; la répartition par surface est sa mise en application.

| Police | Positionnement | Où |
| --- | --- | --- |
| **Albert Sans** | Signature créative | Grands titres du site (`titan-h1`, `titan-h2`), nulle part ailleurs |
| **Onest** | Produit premium | Texte du site, titres de l'application |
| **Funnel Sans** | Interface technique | Tout le reste de l'application : menus, champs, tableaux, boutons |
| **Google Sans Flex** | Identité évolutive | Brand book publié, revue client, mode présentation |

- La surface est posée sur `<html data-surface>` par `src/lib/surface.ts`. Un composant n'écrit jamais un nom de police : il hérite, ou utilise `font-title` et `font-logo`.
- Jamais plus de deux polices sur un écran, logo à part.
- Polices servies par le site (`@fontsource-variable`), sans appel à Google. Le navigateur ne charge que celles de la page.
- Logo en **Figtree**, « Brand » en 300 et « ID » en 700 orange #FF5E1F (`text-repere`), par le composant `Logo` uniquement.
- Les polices des marques clientes se chargent à la demande (`src/lib/fonts.ts`).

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
| `titan-h1` | 40 à 64 px | Titre d'une page publique |

## 4. Formes

- Rayons : 6 (repères), 10 (étiquettes), 12 (éléments internes), 16 (`rounded-card`), pilule (boutons, champs courts).
- Une carte blanche porte toujours un bord `border-line` : la page est trop claire pour s'en passer.
- Titres en graisse 600.
- Ombres : `shadow-card`, `shadow-float` (menus, dialogues), `shadow-sheet` (feuilles sur téléphone).
- Espacements : 4, 8, 12, 16, 24, 32, 40. Marges de page : 16 px sur téléphone, 24 sur tablette, 40 sur ordinateur.

## 5. Composants à réutiliser

| Besoin | Composant |
| --- | --- |
| Bouton | `ui/button` (`default`, `black`, `outline`, `destructive`, `link`) |
| Grille jointive : cellules qui partagent leurs filets | classe `cells` |
| Ligne d'information : type, format, date | classe `meta` |
| Action d'une ligne ou d'une cellule, avec flèche | classe `action-link` |
| Onglet ou menu souligné | classe `tab-line` |
| Icône de chapitre (jamais d'emoji) | `viewer/ChapterIcon` |
| Télécharger un fichier | `lib/downloadAsset` |
| Infobulle d'un outil à icône | `onboarding/Tip` |
| Visite d'un écran | `onboarding/GuidedTour`, étapes dans `lib/tours.ts`, repères `data-tour` |
| Premiers pas | `onboarding/FirstSteps`, règles dans `lib/firstSteps.ts` |
| Champ, liste avec recherche | `ui/input`, `ui/SearchableSelect` |
| Dialogue (feuille en bas sur téléphone) | `ui/dialog` |
| Logo | `brand/Logo` |
| Identité d'une marque | `brand/BrandIdentityForm` |
| Illustration d'un modèle | `brand/TemplateIllustration`, fichiers `public/images/modeles/<id>.webp` et `<id>-576.webp` |
| Page publique | `public/PageHero`, `public/FinalCta`, `shared/PublicNavbar`, `shared/Footer` |
| État pour un lecteur (lien expiré, protégé) | `public/PublicMessage` |
| Menu principal, menu de l'agence, aide, menu d'une marque | `layout/AppSidebar`, `layout/AccountMenu`, `layout/HelpMenu`, `dashboard/BrandMenu` ; styles partagés `layout/menuStyles` |
| Fenêtre de paramètres, réglage en lecture puis en saisie | `account/SettingsDialog`, `account/SettingsField` |
| Type de marque, plan à cocher | `brand/BrandTypePicker`, `brand/PlanConfigurator` |
| Bloc vu par le client | `viewer/ReadOnlyBlock` |
| Rendu « Planches » (une section par écran) et présentation | `viewer/PlanchesView`, `viewer/PlancheBlock` |

Le brand book publié a deux rendus, choisis dans « Publier » : Document (par défaut) et Planches. Même contenu, mêmes droits. `PlancheBlock` agrandit les couleurs, la typographie, les images et le texte ; les autres blocs passent par `ReadOnlyBlock`.

Impression et PDF : une seule règle, à la fin de `src/index.css`. `print-flow` libère une zone défilante, `no-print` retire un outil, `print-whole` garde un bloc entier. L'export PDF de l'éditeur imprime les Planches, jamais l'écran d'édition. Toute zone défilante porte `relative`, sinon un texte `sr-only` allonge la page.

Un nouveau type de bloc se livre en quatre points : éditeur, `ReadOnlyBlock`, règle « vide » dans `lib/blocks.ts`, contenu d'exemple dans `blocks.test.tsx`. Le test échoue s'il en manque un.

## 6. Accessibilité

Contraste d'au moins 4,5:1, focus clavier visible, nom accessible sur chaque bouton à icône, étiquette sur chaque champ, `aria-current` dans la navigation, animations coupées si l'appareil le demande, glisser-déposer toujours doublé par des boutons.

## 7. Rédaction

Français, vouvoiement, phrases courtes. On écrit « fichiers », jamais « assets ». Un bouton dit ce qu'il fait, et garde ce nom partout : « Envoyer en revue », « Publier », « Modifier le plan ». Une erreur dit quoi faire. Montants en « F CFA », jamais « HT ».

## 8. Gouvernance

- Ce fichier fait foi. Le Project claude.ai et la Knowledge de Lovable n'en portent qu'un résumé.
- Tout écart se justifie dans la pull request, puis s'ajoute à l'historique.
- Icônes : `lucide-react` uniquement (décision du 27 décembre 2026, remplace Remixicon).

| Version | Date | Changement |
| --- | --- | --- |
| 3.1 | 2027-01-01 | Thème système / clair / sombre (`ThemeSwitch`) : les jetons changent sous `html[data-theme="dark"]` ; un brand book public n'est pas concerné |
| 3.0 | 2027-01-01 | #1B1B18 pour agir, liens et orange en repère, fonds gris clair, cartes à 24 px, lignes « À traiter » en pastilles (décision du fondateur) |
| 2.1 | 2026-12-28 | Blanc sur orange, un seul bouton orange par écran, nom « BrandID », revue une section à la fois, premiers pas et visite guidée |
| 2.0 | 2026-12-28 | Orange #FF5E1F, page #FAF9F7, grille jointive, orange réservé à l'action, « Fichiers » remplace « Assets » (décisions du fondateur) |
| 1.2 | 2026-12-28 | Albert Sans remplace Syne (décision du fondateur) ; grands titres de 40 à 64 px |
| 1.1 | 2026-12-28 | Onest, Funnel Sans, Syne et Google Sans Flex remplacent Geist ; Lucide confirmé ; statuts de section communs à l'agence et au client |
| 1.0 | 2026-12-27 | Première version. Jetons nommés, contrastes corrigés, échelle de texte, une action pleine par écran, garde-fous automatiques |

## Texte saisi par l'agence

La classe `rich` (`src/index.css`) met en forme le contenu d'un bloc Texte : paragraphes, listes, liens, titres, citations et tableaux. Elle sert dans l'éditeur, la revue, la page publique, les Planches et le PDF. Les classes `prose` de Tailwind n'existent pas dans ce projet. Sur téléphone, un tableau large défile seul, sans élargir la page.
