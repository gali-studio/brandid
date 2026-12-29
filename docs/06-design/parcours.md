---
title: Parcours utilisateur
description: Les quatre parcours de BrandID et leurs règles.
owner: Gali Studio — Gauthier Ekoue-Bla (Product Owner)
status: IN_REVIEW
version: 1.0
created: 2026-12-27
updated: 2026-12-28
related: [design-system.md, ../03-product/audit-ux.md]
---

# Parcours utilisateur

Un fil unique relie toutes les pages : **créer, faire valider, publier**.

## 1. Découvrir (visiteur)

Accueil, puis « Créer un brand book », inscription, première marque. Les pages Fonctionnalités, Modèles et Tarifs répondent à une question chacune et ramènent au même geste. Un modèle choisi sur le site est présélectionné à la création.

## 2. Livrer une marque (agence) : parcours protégé

| Étape | Écran | Action pleine |
| --- | --- | --- |
| 1. Créer | Mes marques, puis assistant en 3 étapes | Nouvelle marque |
| 2. Remplir | Éditeur, « Modifier » en haut du plan, blocs | Ajouter un bloc (secondaire) |
| 3. Faire valider | « Envoyer en revue » | Créer le lien de revue |
| 4. Corriger | Notifications, commentaires, éditeur | |
| 5. Publier | Panneau « Publier » | Publier |

Configurer avant de commencer : l'étape « Modèle » croise un type de marque (huit, proposé d'après le secteur) et un des quatre modèles ; l'étape « Contenu » laisse cocher chapitres et sections, puis crée. Le catalogue (41 chapitres, dont 13 propres à un métier et montrés d'abord à lui, cinq familles, un conseil et un bloc de départ par section) vit dans `src/data/brandModel.ts`, la composition dans `src/lib/brandModel.ts`. Le modèle recommandé est Essentiel. Les sections facultatives sont décochées, sauf si le métier les demande. « Modifier le plan » reprend le même catalogue après la création. Le type de marque n'est pas une colonne : il est noté dans l'historique à la création.

Menus : une destination, un seul chemin principal.

| Où | Contenu |
| --- | --- |
| Menu de gauche | L'agence et son menu (compte, agence, licences, sécurité, administration, déconnexion), notifications, recherche, vues des marques, marques récentes, aide |
| Page « Mes marques » | Tri, liste ou grille, Nouvelle marque, puis la liste avant les chiffres |
| « ⋯ » sur une marque | Modifier, revue, publication, lien public, fichiers, identité |
| Téléphone | En-tête avec menu, recherche, notifications et Nouvelle marque |

Une vue vide n'apparaît pas. Elle a son adresse (`/dashboard?vue=revue`). Le lien public vient de `publication_configs`, jamais de `brand_books.share_token`, qui garde l'ancien lien après une désactivation.

Paramètres : une fenêtre au-dessus de la page en cours (`?parametres=compte|agence|licences|securite`), pas une page. Un réglage se lit d'abord et ne devient un champ que sur demande (`SettingsField`). `/settings` y renvoie. `SettingsPage` ne sert plus qu'aux fonctions masquées (membres, ancienne facturation).

Menus de l'éditeur : le nom de la marque ouvre ce qui la concerne (identité, fichiers, plan, aperçu, lien public, exports). À droite, les outils puis « Envoyer en revue » et « Publier ». À gauche, le plan seul, avec une recherche à partir de 15 sections. Sur téléphone, la barre du bas porte Plan, Revue et Publier.

Prise en main : le tableau de bord affiche quatre « Premiers pas », cochés d'après ce qui existe en base, jusqu'à ce que tout soit fait ou masqué. Une visite de cinq à six bulles s'ouvre à la première venue sur le tableau de bord, puis dans l'éditeur. Le menu « ? » permet de la revoir.

Règles : aucune étape ne s'ajoute à ce parcours sans décision. Tout ce qui est demandé à la création se modifie ensuite dans « Identité et paramètres ». Sur téléphone, Chapitres, Revue et Publier restent sous le pouce.

## 3. Valider (client, sans compte)

Lien personnel, une section à la fois, les actions fixées en bas de l'écran. « Valider » ouvre la prochaine section à relire ; « Demander une modification » exige une explication ; un écran de fin résume les décisions. Seules les sections remplies apparaissent et comptent dans l'avancement. Chaque réponse crée une notification pour l'agence ; un dernier avis signale que tout est validé. Si l'agence modifie une section validée, elle repasse « À relire » ; la déplacer ou changer sa largeur ne compte pas.

## 4. Consulter (lecteur, sans compte)

Lien public, couverture à la couleur de la marque, sommaire, sections remplies. Aucun statut interne n'est montré. « Powered by BrandID » renvoie vers le site.

## 5. Administrer (équipe BrandID)

Page `/admin`, visible des seuls administrateurs (table `platform_admins`). Elle liste les marques, leur agence, leur avancement et leur accès, et permet d'accorder, prolonger ou terminer un accès bêta. Elle n'affiche jamais le contenu d'un brand book. Une licence payée ne peut pas y être modifiée. Chaque action est tracée dans `admin_actions`, et le serveur revérifie le droit à chaque appel.

Ajouter un administrateur se fait en base, volontairement : `insert into public.platform_admins (user_id) values ('…')`.

## Échéance d'une licence (D41, PR-11)

| Moment | L'agence voit | Le lecteur voit |
| --- | --- | --- |
| 30 jours avant | « Renouveler avant le… » au tableau de bord et dans le panneau Publier | Le brand book |
| De l'échéance à J+15 | Statut « Échue » et date de coupure ; nouvelle publication refusée | Le brand book, sans avertissement |
| Après J+15 | Statut « Hors ligne » ; le contenu reste modifiable | Une page d'expiration avec le nom de l'agence et, si renseigné, son email de contact |
| Après renouvellement | Statut « Publié » | Le brand book, au même lien |

L'email de contact se saisit dans le menu de l'agence, « Mon agence ». L'email de connexion n'est jamais montré. Un accès retiré par l'administrateur coupe le lien tout de suite, sans délai.
