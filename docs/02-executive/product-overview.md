---
title: Vue d'ensemble du produit
description: Ce qu'est BrandID, pour qui, comment il fonctionne et où il en est.
owner: Gali Studio — Gauthier Ekoue-Bla (Product Owner)
status: IN_REVIEW
version: 0.2
created: 2026-11-08
updated: 2026-11-08
related: [executive-summary.md, ../03-product/mvp-scope.md, ../03-product/feature-inventory.md, ../01-strategy/value-proposition.md]
---

# Vue d'ensemble du produit

## En une phrase

BrandID est une plateforme de brand books en ligne : l'agence crée la charte, son client la valide en ligne, puis elle est publiée par lien et tenue à jour. `DECIDED`

## Pour qui

| Rôle | Ce qu'il fait | Compte | Fiabilité |
| --- | --- | --- | --- |
| Créateur (agence, studio, freelance) | Crée, édite, envoie en revue, publie, paie | Oui | `DECIDED` |
| Réviseur (le client de l'agence) | Commente, valide section par section | Non, lien de revue | `DECIDED` |
| Lecteur (équipes, prestataires de la marque) | Consulte, télécharge les fichiers | Non, lien public, mot de passe optionnel | `DECIDED` |

## Le parcours en quatre gestes

1. **Créer** : l'agence part d'un modèle, remplit les chapitres (logo, couleurs, typographies, ton, usages) et dépose les fichiers.
2. **Faire valider** : elle envoie un lien de revue ; le client commente et valide sans créer de compte.
3. **Publier** : une fois la charte validée, l'agence achète la licence de la marque et publie un lien stable.
4. **Renouveler** : chaque année, la licence se renouvelle ; sinon le lien affiche une page sobre avec le contact de l'agence.

Détail et critères d'acceptation : [`mvp-scope.md`](../03-product/mvp-scope.md).

## Modèle économique

- Création, édition et revue client gratuites. `DECIDED`
- Licence de publication annuelle par marque, en FCFA, payée par mobile money ou carte via Jèko (carte à confirmer). `DECIDED`
- Grille : 35 000 FCFA par marque, 150 000 FCFA le pack de 5, 360 000 FCFA le pack de 15, par an. `DECIDED`
- Prix affiché = prix payé, TTC : Gali Studio SARL absorbe la TVA. `DECIDED` ; assujettissement et ventilation sur facture à confirmer avec le comptable. `TO_VALIDATE`

L'agence peut refacturer la licence dans son devis de charte graphique. C'est l'usage visé, pas une obligation. `PROPOSED`

## Pile technique

| Couche | Choix | Fiabilité |
| --- | --- | --- |
| Interface | React 18, Vite, TypeScript, Tailwind, shadcn/ui ; police Geist ; icônes Remixicon | `CONFIRMED` |
| Serveur | Lovable Cloud (Supabase managé) : Postgres, Auth, Storage, Edge Functions | `CONFIRMED` |
| Dépôt | `gali-studio/brandid`, branche `main`, synchronisée avec Lovable | `CONFIRMED` |
| Emails produit | Infrastructure email Lovable (file d'envoi + Edge Function) | `OBSERVED` |
| Paiement | Jèko, checkout avec redirection et vérification serveur | `PROPOSED` |

## État au 8 novembre 2026

- Le produit fonctionne en création et en publication simple. `OBSERVED`
- Il est **bloqué pour la vente** : l'audit du 8 novembre a confirmé des failles d'accès au contenu partagé et à la collaboration. La phase 1 (sécurité et licences) les ferme. `CONFIRMED`
- Le site public a été nettoyé le 8 novembre (PR #2) : chiffres fictifs, faux témoignage et fonctionnalités non livrées retirés ; nouvelle offre affichée. `CONFIRMED`
- Plusieurs fonctionnalités existent dans le code mais sortent du MVP. Voir [`feature-inventory.md`](../03-product/feature-inventory.md).

## Signature

Le produit et ses contenus sont signés « BrandID ». Gali Studio SARL, société mère et siège social de la marque, en est l'éditeur, encaisse les licences et reste le premier client. Les mentions légales du site sont celles de la SARL : c'est la seule exception à la signature « BrandID ». `DECIDED`
