---
title: Décisions du fondateur
description: Registre des décisions prises et des dix décisions clés attendues de Gauthier pour lancer le MVP.
owner: Gali Studio — Gauthier Ekoue-Bla (Product Owner)
status: IN_REVIEW
version: 0.4
created: 2026-11-08
updated: 2026-12-26
related: [DOCUMENTATION_GOVERNANCE.md, 03-product/mvp-scope.md, 01-strategy/competitive-analysis.md]
---

# Décisions du fondateur

Seul Gauthier valide. Une décision prise ici est reportée dans tous les documents concernés, dans la même pull request.

## A. Décisions déjà prises (`DECIDED`)

| # | Décision | Date |
| --- | --- | --- |
| D1 | Audience : agences, régies, studios, créatifs, freelances | Avant le 8 nov. 2026 |
| D2 | Création gratuite, licence de publication annuelle par marque, FCFA et mobile money | Avant le 8 nov. 2026 |
| D4 | Trois rôles : créateur (compte), réviseur et lecteur (sans compte, par lien) | 8 nov. 2026 |
| D6-7 | Bêta fermée puis lancement après deux gates : sécurité et préventes | 8 nov. 2026 |
| ~~D8~~ | ~~Prix affichés HT, TVA 18 % sur facture~~ — archivée, remplacée par D17 | 8 nov. 2026 |
| D10 | Ne jamais annoncer CDN Links, analytics, API, intégrations, nombre d'utilisateurs, note client | Avant le 8 nov. 2026 |
| D11 | Contenus signés « BrandID » | Avant le 8 nov. 2026 |
| D12 | Capacité option B : GitHub d'abord, Lovable pour le reste, Gauthier PO | 8 nov. 2026 |
| D13 | Contacts : product@brandid.online, contact@brandid.online | 8 nov. 2026 |
| T1 | Pile Vite + React + TypeScript + Lovable Cloud, pas de réécriture | Avant le 8 nov. 2026 |
| T2-T4 | Accès sans compte par fonctions serveur ; licence modifiée par le serveur seul ; réviseur par jeton | 8 nov. 2026 |
| T10 | Police d'interface Geist | 8 nov. 2026 |
| D3 | Grille : 35 000 FCFA (1 marque), 150 000 FCFA (5 marques), 360 000 FCFA (15 marques), par an, TTC | 8 nov. 2026 (décision 1, précisée par D17) |
| D14 | Gali Studio SARL, société mère de BrandID, édite le produit et encaisse les licences | 8 nov. 2026 (décision 2) |
| D15 | Le montant encaissé est le montant de la grille (35 000 FCFA pour une licence), sans TVA en sus | 8 nov. 2026 (décision 3) |
| D17 | Gali Studio SARL absorbe la TVA : prix affiché = prix payé, présenté TTC ; la mention « HT » disparaît du site | 8 nov. 2026 |
| D18 | Mentions légales de BrandID = celles de Gali Studio SARL, siège social de la marque | 8 nov. 2026 |
| D16 | Fonctionnalités codées hors MVP (CDN Links, analytics, Performance, invitations d'éditeurs) masquées, code et tables conservés | 8 nov. 2026 (décision 5) |
| D19 | Mode présentation gardé au MVP | 8 nov. 2026 (P1) |
| D20 | Comparaison de versions d'assets masquée au MVP, code conservé | 8 nov. 2026 (P2) |
| D22 | Suivi des visites des lecteurs coupé au MVP (drapeau `readerTracking`) ; données existantes conservées | 9 nov. 2026 (décision 9) |
| D21 | Unité de licence : 1 marque = 1 brand book au MVP (vente « par marque », contrôle par brand book) | 8 nov. 2026 (P3) |
| D23 | Bêta fermée du 26 janv. au 6 févr. 2027 ; lancement payant le 2 mars 2027 si les deux gates sont passés et le compte de paiement ouvert (Jèko depuis le 28 déc.), sinon le 16 mars | 26 déc. 2026 |
| D24 | Pas d'environnement de staging séparé avant le premier client payant ou 10 agences actives | 26 déc. 2026 |
| D25 | Mesure : PostHog seul (événements produit et erreurs) + Search Console ; GA4, GTM et Meta Pixel inactifs ; lecteurs non suivis (D22) | 26 déc. 2026 |
| D26 | Packs Studio et Agence = licences à attribuer dans l'année | 26 déc. 2026 |
| D27 | Les décisions du fondateur priment sur le programme de structuration | 26 déc. 2026 |

**Fiscalité (T16, `TO_VALIDATE`)** : Gali Studio SARL est inscrite au régime TEE (fiche Zoho Books, 26 déc. 2026) et ne facture donc pas la TVA ; prix affiché = prix payé, sans TVA. Confirmation du comptable attendue. La mention « TTC » de D3 et D17 se lit « tout compris ».

## B. Les dix décisions clés

Chaque décision indique une recommandation (`PROPOSED`). Elle ne vaut pas validation. Les décisions 1, 2, 3 et 5 sont prises (section A) ; leur texte d'origine reste ci-dessous pour mémoire.

### Conséquences à traiter

| Décision | Conséquence | Statut |
| --- | --- | --- |
| 2 | Compte Jèko ouvert (déclaré le 28 déc.) : contrôler le titulaire et le niveau de vérification. Tant que l'intégration n'est pas livrée, une prévente se facture par Zoho Books et se paie hors plateforme | `TO_VALIDATE` |
| 2 | Mentions légales : reprendre l'identité de Gali Studio SARL (D18) ; brouillon complet dans [`07-legal/mentions-legales.md`](07-legal/mentions-legales.md) (adresse, téléphone, hébergement fournis le 8 nov.) ; relecture par un juriste à faire | `PROPOSED` |
| 3 | TVA absorbée (D17) : si Gali Studio SARL est assujettie, une licence à 35 000 FCFA TTC rapporte ≈ 29 661 FCFA HT (TVA ≈ 5 339 FCFA). Le comptable confirme l'assujettissement et la ventilation sur facture | `TO_VALIDATE` |
| 3 | Retirer « HT » des pages Accueil, Tarifs et Aide (pull request GitHub) | `PROPOSED` |
| 5 | Retirer les routes et entrées de menu concernées par une pull request GitHub (lot GH-0.2) | `PROPOSED` |

### 1. Grille de prix — **décidé (D3)**

- **Question** : valider 35 000 / 150 000 / 360 000 FCFA HT par an ?
- **Éléments** : ≈ 4 fois moins cher par marque que Brandpad, proche de Brandy (voir [`competitive-analysis.md`](01-strategy/competitive-analysis.md) § 5). Le vrai concurrent est le PDF gratuit.
- **Recommandation** : valider la grille pour la bêta et les préventes, la réviser après les 3 premières ventes.

### 2. Entité qui encaisse et qui édite — **décidé (D14)**

- **Question** : BrandID est-il édité et encaissé par Gali Studio SARL ? Le compte CinetPay est-il à son nom ?
- **Éléments** : le compte CinetPay vu le 8 nov. porte le nom « Ekoue-Bla » ; les mentions légales ne nomment pas l'éditeur.
- **Recommandation** : tout au nom de Gali Studio SARL ; mentions légales validées par un juriste.

### 3. Montant encaissé : HT ou TTC — **décidé : 35 000 FCFA, TVA absorbée (D15, D17)**

- **Question** : le paiement mobile money prélève-t-il 35 000 FCFA ou 41 300 FCFA (TVA incluse) ?
- **Recommandation** : décider avec le comptable avant la phase 4 ; afficher HT, encaisser TTC si la TVA s'applique.

### 4. Géographie de lancement

- **Question** : Abidjan seul, Côte d'Ivoire, UEMOA ou Afrique francophone ?
- **Éléments** : le FCFA et CinetPay couvrent plusieurs pays ; la capacité commerciale est celle de Gauthier.
- **Recommandation** : vendre à Abidjan, accepter l'UEMOA sans la prospecter.

### 5. Fonctionnalités déjà codées hors MVP — **décidé : masquer (D16)**

- **Question** : CDN Links, analytics, Performance, invitations d'éditeurs : masquer ou supprimer ?
- **Recommandation** : masquer (routes et menus retirés par GitHub), garder le code et les tables jusqu'à la v2.

### 6. Licence bêta

- **Question** : combien de temps dure la licence offerte aux pilotes, et à quel prix se convertit-elle ?
- **Recommandation** : gratuite jusqu'au 2 mars 2027, puis remise de lancement aux pilotes qui paient avant le 26 février (montant à fixer).

### 7. Règle d'expiration

- **Question** : à l'échéance, le lien est-il coupé tout de suite, après un délai de grâce, ou passe-t-il en lecture limitée ?
- **Recommandation** : 15 jours de grâce, puis page d'expiration avec le contact de l'agence ; contenu conservé, jamais supprimé.

### 8. Qui paie le renouvellement

- **Question** : l'agence ou la marque paie-t-elle l'année 2 ?
- **Éléments** : le transfert vers un compte marque est reporté en v2.
- **Recommandation** : au MVP, l'agence paie et refacture ; le paiement par la marque arrive avec la v2.

### 9. Suivi des visites des lecteurs — **décidé : coupé au MVP (D22)**

- **Question** : garder l'enregistrement des sessions de lecture (`access_sessions`) ?
- **Éléments** : données personnelles au sens de la loi ivoirienne n° 2013-450 ; analytics interdits de communication.
- **Recommandation** : le désactiver au MVP ; le réintroduire avec consentement en v2.

### 10. Capacité réelle

- **Question** : Gauthier peut-il tenir environ 2 jours par semaine sur BrandID de décembre à février ?
- **Éléments** : l'option B le suppose ; la restructuration du studio reste prioritaire.
- **Recommandation** : bloquer deux jours fixes par semaine ; si ce n'est pas tenable, décaler la bêta plutôt que réduire le gate de sécurité.

## C. Journal

| Date | Décision | Statut |
| --- | --- | --- |
| 2026-11-08 | Création du registre dans `docs/` | — |
| 2026-11-08 | Décisions 1 (grille), 2 (Gali Studio SARL), 3 (encaissement), 5 (masquer) | `DECIDED` |
| 2026-11-08 | TVA absorbée (D17) ; D8 archivée ; mentions légales = Gali Studio SARL (D18) ; pas encore de compte CinetPay professionnel | `DECIDED` |
| 2026-11-08 | P1 (garder la présentation), P2 (masquer la comparaison de versions), P3 (1 marque = 1 brand book) | `DECIDED` |
| 2026-11-09 | Décision 9 : suivi des lecteurs coupé au MVP (D22) | `DECIDED` |
| 2026-12-28 | Orange #FF5E1F (T21) ; design system 2.0, système et écrans clés (T22) ; « Fichiers » au lieu de « Assets » ; couleur proposée par défaut #1A1A18 ; Brand Score retiré de la page des fichiers | `DECIDED` |
| 2026-12-28 | Nom « BrandID » partout ; signature « Powered by BrandID » ; blanc sur orange ; un seul bouton orange par écran ; revue une section à la fois ; premiers pas et visite guidée ; Brand Score retiré de l'assistant | `DECIDED` |
| 2026-12-28 | Décision 4 : Afrique francophone. 6 : licence bêta gratuite jusqu'au 2 mars 2027, sans remise. 7 : 15 jours de grâce, puis page d'expiration, contenu conservé. 8 : l'agence paie et refacture. 10 : 5 jours par semaine de janvier à mars | `DECIDED` |
| 2026-12-28 | D37 confirmée : « Demander une modification » exige une explication. D41 : migration `pr_11` exécutée en production. Accès bêta de fin février prolongé au 2 mars 2027 | `DECIDED` |
| 2026-12-28 | T24 : Jèko remplace CinetPay pour le paiement en ligne. Jèko ne couvre que la Côte d'Ivoire : traitement des clients d'autres pays à arbitrer (D39). Voir `05-business/paiement-jeko.md` | `DECIDED` |
| 2026-12-28 | D39, option A : hors Côte d'Ivoire, facture Zoho Books et paiement manuel, licence activée par l'administrateur | `DECIDED` |
| 2026-12-29 | Modèle de brand book : quatre chapitres ajoutés (Messages clés, Publicité et affichage, Usage de l'IA, Vidéo), inclus dans le modèle Complet | `DECIDED` |
| 2027-01-01 | Logo en Figtree : « Brand » en Light à l'encre, « ID » en Bold orange #FF5E1F, partout | `DECIDED` |
| 2027-01-01 | Les boutons d'action passent en #1B1B18 ; l'orange #FF5E1F porte le logo, la page active, les notifications, les liens et le statut « Brouillon ». Remplace la décision du 28 décembre 2026 sur les actions | `DECIDED` |
| 2027-01-01 | Suppression de compte en libre-service : nom de l'espace de travail à saisir, effacement 30 jours après, annulé par une reconnexion ; les paiements sont conservés | `DECIDED` |
| 2027-01-01 | Thème système, clair ou sombre sur le site et l'application ; numéro de version affiché et calculé à chaque publication | `DECIDED` |
| 2027-01-01 | Sans licence valide : le client voit et commente en revue mais ne télécharge pas ; le PDF imprimé par l'agence porte « Brouillon · BrandID » | `DECIDED` |
| 2027-01-01 | Premium Pack pour les grandes agences, au-delà de 15 marques : tarif sur devis, « Nous contacter » | `DECIDED` |
| 2027-01-01 | Plan produit 2027 validé ([document](03-product/plan-produit-2027.md)) : corrections de l'administration avant le 2 mars ; bêta fermée D23 maintenue ; fichiers à rendre privés ; aide IA à la rédaction autorisée après le 2 mars, sous réserve du banc d'essai et de l'avis juridique | `DECIDED` |
| 2027-01-01 | Maquette des emails validée ; relances de licence 30 jours et 7 jours avant l'échéance, puis le jour de l'échéance | `DECIDED` |
| — | P4 (étiquettes) | En attente |
