---
title: Proposition de valeur
description: Ce que chaque rôle gagne avec BrandID, les douleurs adressées et les hypothèses à tester en bêta.
owner: Gali Studio — Gauthier Ekoue-Bla (Product Owner)
status: DRAFT
version: 0.2
created: 2026-11-08
updated: 2026-11-08
related: [product-positioning.md, competitive-analysis.md, ../03-product/mvp-scope.md]
---

# Proposition de valeur

## Le créateur (client payeur)

| Tâche | Douleur actuelle | Ce que BrandID apporte | Fiabilité |
| --- | --- | --- | --- |
| Livrer une charte | Mise en page PDF longue, fichiers sources envoyés à part | Modèles de chapitres, fichiers téléchargeables au même endroit | `ASSUMPTION` (douleur) |
| Faire valider | Allers-retours par email ou WhatsApp, validations orales | Lien de revue, commentaires et validation par section, tracés | `ASSUMPTION` (douleur) |
| Corriger après livraison | Nouveau PDF, ancienne version qui circule | Un seul lien, toujours à jour | `ASSUMPTION` (douleur) |
| Se faire payer pour ce suivi | Rarement facturé | Licence annuelle refacturable dans le devis | `PROPOSED` |
| Paraître professionnel | Le PDF ressemble à celui de tout le monde | Brand book en ligne soigné, signé de l'agence | `ASSUMPTION` |

## Le réviseur (client de l'agence)

- Valide depuis son téléphone, sans compte ni mot de passe. `DECIDED`
- Sait exactement ce qui reste à valider (statut par section). `OBSERVED` dans le code, à exposer au réviseur.

## Le lecteur (équipes et prestataires de la marque)

- Trouve la bonne version du logo, les codes couleur et les polices au même endroit. `PROPOSED`
- Accède par lien, avec mot de passe si la marque le souhaite. `DECIDED`

## Ce que BrandID ne promet pas

Pas de gain de temps chiffré, pas de hausse de chiffre d'affaires, pas de statistiques de consultation. Aucun chiffre de ce type ne sera publié avant des mesures réelles en bêta. `DECIDED`

## Hypothèses à tester en bêta

| # | Hypothèse | Signal de validation | Signal d'échec |
| --- | --- | --- | --- |
| H1 | Les agences préfèrent livrer un lien plutôt qu'un PDF | ≥ 5 brand books réellement partagés à des clients pendant la bêta | Les pilotes exportent en PDF et n'envoient pas le lien |
| H2 | Les clients valident sans compte | Délai médian revue → validation < 5 jours | Validation hors outil (WhatsApp) |
| H3 | Les agences paient 35 000 FCFA TTC par marque (grille validée) | ≥ 3 agences payantes au 26 février 2027 | Refus motivé par le prix |
| H4 | Le mobile money est le moyen préféré | > 70 % des paiements en mobile money | Demandes de virement ou de facture manuelle |
| H5 | La licence se refacture dans le devis | Témoignage des pilotes sur leurs devis | La licence est absorbée comme un coût |

Les cibles H1 à H4 viennent du plan 90 jours (`PROPOSED`). H5 est nouvelle.
