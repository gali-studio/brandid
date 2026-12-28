---
title: Audit UX et UI
description: Audit de toutes les pages publiques et privées, corrections livrées et points ouverts.
owner: Gali Studio — Gauthier Ekoue-Bla (Product Owner)
status: IN_REVIEW
version: 1.0
created: 2026-12-27
updated: 2026-12-28
related: [../06-design/design-system.md, ../06-design/parcours.md]
---

# Audit UX et UI, 27 décembre 2026

Méthode : 20 pages publiques et 8 pages privées rendues à 1280 et 390 px avec des données fictives, lecture du code, mesure automatique des contrastes, tailles, cibles et étiquettes. Le parcours a été joué en local, sans vrai client.

## Constats bloquants

| Constat | Preuve | État |
| --- | --- | --- |
| Le client ne voyait pas les blocs couleurs, tokens, à faire et à éviter, icônes, illustrations, élévation, accessibilité | `ReadOnlyBlock` renvoyait `null` pour ces types | Corrigé, test ajouté |
| Dans l'éditeur, une couleur ajoutée ou une image envoyée ne s'affichait qu'après rechargement | `saveBlock` écrivait en base sans mettre à jour l'écran | Corrigé |
| Cinq blocs proposés n'existaient pas (typographie, lien, espacement, grille, asset) | « en cours de développement » | Trois créés, deux retirés |
| Le mode présentation ne montrait jamais le contenu saisi | Il lisait `content_json`, que l'éditeur n'écrit pas | Réécrit |
| Impossible d'ajouter, renommer ou supprimer un chapitre ou une section | Aucun écran, malgré « entièrement personnalisable » sur le site | « Modifier le plan » |
| Secteur, pays et couleur figés après la création | Aucun écran | Onglet Identité |
| Éditeur bloqué sur téléphone | `.editor-mobile-gate` | Ouvert, barre d'actions dédiée |
| Aucune notification n'était créée quand un client répondait | Aucune insertion dans `notifications` | Migration PR-05 |

## Constats de confiance (site public)

| Constat | État |
| --- | --- |
| Statistiques sans source dans trois articles (67 %, ×4, 5 à 10 jours, 45 minutes) | Retirées |
| Blocs Audio et Code annoncés sans être proposés dans l'éditeur | Retirés |
| « 2 brand books » à l'inscription contre « brouillons illimités » aux tarifs | Aligné : aucun plafond dans le code |
| « Communauté », « réponse en moins de 24 h », badge « Populaire » | Retirés |
| Documentation vide sur six rubriques sur sept | Réécrite en cinq étapes |
| Liens LinkedIn et Instagram vers des comptes non vérifiés | Retirés |
| Préférences de notifications sans effet | Onglet retiré |
| Deux pages de compte en double | Fusionnées dans `/settings` |
| Statut de validation et score interne visibles du lecteur public | Retirés |

## Mesures

| Critère | Avant | Après |
| --- | --- | --- |
| Textes sous 4,5:1, somme des 28 pages à 1280 px | 409 | 0 |
| Textes sous 12 px (hors surtitres) | jusqu'à 28 par page | 0 |
| Champs sans étiquette | 15 | 0 |
| Couleurs de l'interface écrites en dur dans les classes | environ 900 | 0, contrôlé par un test |

## Points ouverts

1. Revue client à tester avec un vrai client sur un vrai téléphone.
2. Email à l'agence quand le client répond : non prévu à ce jour, seule la notification dans l'application existe.

## Réglés le 28 décembre 2026

- Page d'administration de la bêta : livrée (`/admin`).
- Section validée puis modifiée : repasse « À relire », contrôle fait en base.
- Une demande de modification du client s'affichait « En attente » dans l'éditeur de l'agence, faute d'un vocabulaire commun : corrigé.
- Icônes : Lucide confirmé.
- Compteur de commentaires toujours à zéro dans l'éditeur (colonne `sections.comments_count` jamais alimentée) : calculé depuis les commentaires. Le panneau montre toutes les sections, avec « À traiter » et « Traités ».
- L'agence peut marquer comme traité un commentaire de son client (`resolve_comment`) ; le client voit « Traité par l'agence ».
- Plafond de 30 actions par quart d'heure atteint par une relecture normale : porté à 150, dont 30 commentaires.
