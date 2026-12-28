---
title: Analyse concurrentielle
description: Brandpad, Corebook, Frontify, Zeroheight et les alternatives (PDF, Drive, Notion) — offre, prix, forces, faiblesses et implications pour le MVP de BrandID.
owner: Gali Studio — Gauthier Ekoue-Bla (Product Owner)
status: IN_REVIEW
version: 0.2
created: 2026-11-08
updated: 2026-11-08
related: [product-positioning.md, value-proposition.md, ../03-product/mvp-scope.md, ../FOUNDER_DECISIONS.md]
---

# Analyse concurrentielle

**Relevé du 8 novembre 2026.** Les prix changent vite : chaque chiffre porte sa source. Les sources tierces (comparateurs) sont signalées et moins fiables que les pages des éditeurs. Aucun concurrent n'a été testé en compte réel pour ce document.

**Décision que ce document éclaire** : le périmètre et la différenciation du MVP de BrandID.

## 1. Synthèse

Le marché des brand books en ligne existe et se divise en deux : des outils pensés pour les studios (Brandpad, Corebook) et des plateformes de marque pour grandes entreprises (Frontify), plus des outils de design system pour équipes produit (Zeroheight). Tous facturent en dollars ou en euros, par carte, en anglais. Le concurrent réel de BrandID au lancement n'est pas l'un d'eux : c'est **le PDF envoyé par WhatsApp**. `ASSUMPTION`

BrandID ne gagnera pas sur la richesse fonctionnelle. Il peut gagner sur trois points que personne ne couvre : prix par marque en FCFA, paiement mobile money, revue client sans compte en français. `PROPOSED`

## 2. Carte du marché

| Niveau | Acteurs | Pourquoi ils comptent |
| --- | --- | --- |
| Directs | Brandpad, Corebook | Même usage, même cible (studios qui livrent des chartes) |
| Indirects | Frontify, Brandy, Zeroheight | Même besoin, autre cible (marques, équipes produit) |
| Substituts | PDF, Google Drive, Notion, Canva | Ce que font les agences aujourd'hui |
| Adjacents | Canva, Figma | Pourraient étendre leurs « brand kits » vers le brand book livré |

## 3. Fiches concurrents

### Brandpad (Oslo, Norvège)

- **Positionnement** : outil pour studios qui livrent et gèrent un portefeuille de marques ; le prix par marque baisse avec le volume. `CONFIRMED`
- **Prix** : Brand, 2 marques et éditeurs illimités, 50 $/mois ou 500 $/an ; Portfolio, 6 marques, 125 $/mois ou 1 250 $/an. `CONFIRMED` (centre d'aide Brandpad)
- **Essai** : 3 semaines ; à la fin, les marques sont archivées, pas supprimées. `CONFIRMED` (FAQ Brandpad)
- **Entreprise** : offre via Papirfly, sa maison mère, sur devis. `TO_VALIDATE` (source tierce)
- **Forces** : modèle « par marque » proche du nôtre ; discours pensé pour les studios ; offre sur mesure en marque blanche.
- **Faiblesses pour notre cible** : dollars, carte bancaire, anglais ; aucun moyen de paiement local.

### Corebook (Riga, Lettonie)

- **Positionnement** : plateforme de brand guidelines avec une offre Studio pour les créateurs et des offres Brand Owner pour les marques. `CONFIRMED`
- **Modèle** : le studio crée en illimité ; la publication et le domaine personnalisé passent par une offre Brand Owner à abonnement. Le plan Studio existe aussi en licence à vie. `CONFIRMED` (blog Corebook)
- **Prix** : à partir d'environ 99 $/mois en annuel selon des comparateurs. `TO_VALIDATE` (source tierce)
- **Forces** : séparation créateur / propriétaire de marque, la plus proche de notre parcours « créer puis remettre » ; marque blanche ; contenus multimédia.
- **Faiblesses pour notre cible** : prix élevé, publication payée par la marque en abonnement, en dollars.

### Frontify (Saint-Gall, Suisse)

- **Positionnement** : portail de marque d'entreprise avec gestion d'assets (DAM), modèles et workflows. `CONFIRMED`
- **Prix** : un plan Starter à environ 79 $/mois était public ; plusieurs sources de 2026 indiquent qu'il a été retiré et que tout passe par un devis. `TO_VALIDATE` (sources tierces contradictoires)
- **Forces** : profondeur fonctionnelle, gouvernance, référence du secteur.
- **Faiblesses pour notre cible** : hors budget, cycle de vente commercial, une seule marque dans les offres d'entrée, pensé pour les équipes internes et non pour les agences.

### Zeroheight (Londres, Royaume-Uni)

- **Positionnement** : documentation de design systems (composants, tokens, code) pour équipes produit et développeurs. `CONFIRMED`
- **Prix** : plan gratuit ; Starter autour de 59 $/mois, ou selon une autre source 80 $/mois plus 16 $ par éditeur. `TO_VALIDATE` (sources tierces contradictoires)
- **Lecture** : pas un concurrent direct. Il sert de repère pour la qualité de lecture d'une documentation, pas pour notre cible.

### Brandy (repère prix bas)

- Plan gratuit, offre agence à 35 $/mois ou 350 $/an pour 10 espaces de marque, utilisateurs illimités, marque blanche. `TO_VALIDATE` (page comparative de l'éditeur lui-même)
- Montre qu'un acteur attaque déjà les agences par le prix, en dollars.

### Substituts : PDF, Google Drive, Notion, Canva

| Substitut | Ce qui marche | Ce qui casse | Fiabilité |
| --- | --- | --- | --- |
| PDF (InDesign, Illustrator) | Habitude, rendu maîtrisé, gratuit | Versions multiples, fichiers sources perdus, pas de validation tracée | `ASSUMPTION` |
| Google Drive | Partage des sources, gratuit | Pas de mise en page, pas de lecture guidée | `ASSUMPTION` |
| Notion | Page web vivante, gratuite | Rendu générique, peu crédible devant un client, pas de revue structurée | `ASSUMPTION` |
| Canva (kit de marque) | Déjà utilisé par les clients | Kit d'usage, pas un brand book livrable par une agence | `ASSUMPTION` |

## 4. Comparatif fonctionnel

Échelle : Fort / Correct / Faible / Absent. BrandID noté **à la sortie du MVP visé**, pas aujourd'hui.

| Capacité | BrandID (MVP visé) | Brandpad | Corebook | Frontify | PDF |
| --- | --- | --- | --- | --- | --- |
| Éditeur de brand book | Correct | Fort | Fort | Fort | Fort (hors ligne) |
| Revue client sans compte | Fort | `TO_VALIDATE` | `TO_VALIDATE` | Faible | Absent |
| Validation par section | Fort | `TO_VALIDATE` | `TO_VALIDATE` | Correct | Absent |
| Lien public + mot de passe | Fort | Fort | Fort | Fort | Absent |
| Téléchargement des fichiers | Correct | Fort | Fort | Fort | Faible |
| Prix en FCFA | Fort | Absent | Absent | Absent | — |
| Mobile money | Fort | Absent | Absent | Absent | — |
| Interface en français | Fort | `TO_VALIDATE` | `TO_VALIDATE` | `TO_VALIDATE` | — |
| Multi-éditeurs | Absent (v2) | Fort | Fort | Fort | — |
| Domaine personnalisé / marque blanche | Absent | Fort | Fort | Fort | — |
| Analytics, API, intégrations | Absent | `TO_VALIDATE` | Correct | Fort | — |

Les cellules `TO_VALIDATE` demandent un essai réel : trois semaines d'essai Brandpad et une démo Corebook suffisent. `PROPOSED`

## 5. Prix ramenés à une marque et à un an

Taux indicatif retenu : 1 USD ≈ 570 FCFA. `ASSUMPTION` — à remplacer par le taux du jour avant toute communication.

| Offre | Prix public | Par marque et par an | ≈ FCFA par marque et par an |
| --- | --- | --- | --- |
| Brandpad Brand (2 marques) | 500 $/an | 250 $ | ≈ 142 000 |
| Brandpad Portfolio (6 marques) | 1 250 $/an | ≈ 208 $ | ≈ 119 000 |
| Brandy Agence (10 marques) | 350 $/an | 35 $ | ≈ 20 000 |
| BrandID licence 1 marque | 35 000 FCFA TTC/an | — | 35 000 TTC |
| BrandID pack 15 marques | 360 000 FCFA TTC/an | — | 24 000 TTC |

Lecture : la grille, validée le 8 novembre, se situe à environ un quart du prix par marque de Brandpad et au niveau de Brandy, sans conversion de devise ni carte bancaire. Elle n'est pas « trop chère » face à l'international ; la vraie question est son prix face au PDF gratuit, que seules les préventes trancheront. `PROPOSED`

## 6. Positionnement des concurrents

| Acteur | Catégorie revendiquée | Différenciateur | Promesse |
| --- | --- | --- | --- |
| Brandpad | Brand guidelines pour studios | Gestion de portefeuille | Livrer et faire grandir les marques clientes |
| Corebook | Plateforme de brand guidelines | Studio + propriétaire de marque | Des chartes utilisées après la livraison |
| Frontify | Plateforme de marque | DAM + guidelines + modèles | Cohérence de marque à l'échelle de l'entreprise |
| Zeroheight | Design system | Synchronisation design et code | Une seule source de vérité pour l'équipe produit |

**Position libre** : « l'outil de livraison de charte pensé pour l'agence africaine francophone, payé en FCFA par mobile money ». Personne ne revendique la dimension locale. `PROPOSED`

**Position saturée** : « brand guidelines vivantes, toujours à jour ». Tout le monde le dit ; ce n'est pas un différenciateur.

## 7. Opportunités

1. **Paiement et devise locaux** : barrière réelle pour les concurrents, simple pour nous (CinetPay). `PROPOSED`
2. **Revue client sans compte** : les clients des agences n'ouvriront pas un compte pour valider une charte. `ASSUMPTION` — à vérifier en bêta.
3. **Refacturation dans le devis** : la licence devient une ligne du devis de l'agence ; elle ne coûte rien à l'agence. `PROPOSED`
4. **Canal Gali Studio** : chaque charte livrée par le studio passe par BrandID, ce qui donne des brand books de démonstration réels. `PROPOSED`

## 8. Menaces

1. **Le statu quo** : l'agence garde le PDF parce qu'il est gratuit et compris par le client. C'est la menace principale.
2. **Un concurrent ajoute le mobile money** via un agrégateur africain : peu probable à court terme, impact fort. `ASSUMPTION`
3. **Canva étend son kit de marque** vers un brand book partageable : ses utilisateurs sont déjà nos clients finaux. `ASSUMPTION`
4. **Faille de sécurité au lancement** : une fuite d'assets client détruirait la confiance des agences. D'où le gate de sécurité non négociable. `DECIDED`

## 9. Implications pour le MVP

| Action | Pourquoi | Fiabilité |
| --- | --- | --- |
| **Construire** la revue client sans compte et la validation par section | C'est notre différence de parcours | `DECIDED` (spec phase 1) |
| **Construire** licence + CinetPay + page d'expiration | C'est notre différence commerciale | `DECIDED` |
| **Atteindre la parité** sur l'éditeur, le lien public, le mot de passe et le téléchargement | Sans cela, le PDF reste meilleur | `PROPOSED` |
| **Ne pas construire** multi-éditeurs, domaine personnalisé, marque blanche, analytics, API | Terrain des concurrents ; hors de notre capacité | `DECIDED` (interdits de communication) |
| **Masquer** les fonctionnalités déjà codées hors MVP (CDN Links, analytics) | Éviter de promettre ce qui n'est pas maintenu | `DECIDED` |
| **Parler** du coût par marque en FCFA et de la validation client, jamais du nombre de fonctionnalités | Seul terrain où l'on gagne | `PROPOSED` |

## 10. À surveiller

- Prix publics Brandpad, Corebook et Brandy : tous les trimestres.
- Arrivée d'un paiement local chez un concurrent.
- Évolution des kits de marque de Canva.
- Retours des pilotes bêta : ce qu'ils utilisaient avant BrandID.

## Sources

- [Brandpad — Pricing and subscriptions](https://help.brandpad.io/en/articles/3272044-pricing-and-subscriptions)
- [Brandpad — FAQ](https://brandpad.io/faq)
- [Brandpad — Studio accounts](https://brandpad.io/studio-accounts)
- [Corebook — Studio vs Brand Owner plan](https://www.corebook.io/brand-stories/corebook-studio-vs-brand-owner-plan)
- [Corebook — Agencies pricing](https://corebook.io/price/agencies)
- [SpotSaaS — Corebook pricing](https://www.spotsaas.com/product/corebook/pricing) (tiers)
- [Rework — Best Frontify alternatives 2026](https://resources.rework.com/tools/design-creative/best-frontify-alternatives) (tiers)
- [Fitgap — Frontify](https://us.fitgap.com/products/frontify) (tiers)
- [PricingSaaS — Zeroheight](https://pricingsaas.com/companies/zeroheight) (tiers)
- [Hackceleration — Alternatives à Frontify](https://hackceleration.com/es/labs/cambiar/frontify) (tiers)
- [Brandy — Frontify alternative](https://www.brandyhq.com/compare/frontify-alternative-the-benefits-of-choosing-brandy) (éditeur concurrent)
