---
title: Périmètre du MVP
description: Ce que contient le MVP de BrandID, ce qui en est exclu, les critères d'acceptation et les conditions de lancement.
owner: Gali Studio — Gauthier Ekoue-Bla (Product Owner)
status: IN_REVIEW
version: 0.2
created: 2026-11-08
updated: 2026-11-08
related: [feature-inventory.md, ../01-strategy/competitive-analysis.md, ../01-strategy/value-proposition.md, ../FOUNDER_DECISIONS.md]
---

# Périmètre du MVP

## Définition

Le MVP est terminé quand une agence peut **créer** une charte, la **faire valider** par son client sans compte, la **publier** après avoir payé une licence en mobile money, et la **renouveler** un an plus tard — sans qu'aucun contenu non publié ne soit lisible par un tiers. `DECIDED` (quatre gestes) ; formulation `PROPOSED`.

## Utilisateurs du MVP

Gali Studio et 5 à 10 agences pilotes en bêta fermée, puis ouverture payante. `DECIDED` (principe) ; dates `PROPOSED`.

## Dans le périmètre

### Geste 1 — Créer

| Exigence | Statut code | Critère d'acceptation |
| --- | --- | --- |
| Compte par email ou Google | Existe | Un créateur crée un compte et arrive sur son tableau de bord en moins de 2 minutes |
| Assistant et modèles | Existe | Un brand book avec ses chapitres est créé en moins de 5 minutes |
| Éditeur de blocs et dépôt de fichiers | Existe | Logo, couleurs (HEX), typographies et fichiers téléchargeables sont saisissables |
| Brouillon privé | À sécuriser | Un brouillon n'est lisible par aucun autre compte ni anonymement (test d'accès) |

### Geste 2 — Faire valider

| Exigence | Statut code | Critère d'acceptation |
| --- | --- | --- |
| Lien de revue par jeton, sans compte | À construire | Le réviseur ouvre le lien sur mobile et voit uniquement le périmètre partagé |
| Commentaire et validation par section | Existe pour les connectés | Le réviseur commente et valide ; le créateur voit le statut de chaque section |
| Révocation du lien | À construire | Un lien révoqué ne donne plus accès (test d'accès) |
| Email au créateur | À construire | Le créateur reçoit un email quand toutes les sections sont validées |

### Geste 3 — Publier

| Exigence | Statut code | Critère d'acceptation |
| --- | --- | --- |
| Licence obligatoire | À construire | Sans licence active ou bêta, la publication est refusée par le serveur |
| Paiement Jèko | À construire | Le montant prélevé est le prix de la grille, TTC, sur le compte marchand Jèko de Gali Studio SARL ; une licence n'est activée qu'après vérification serveur du paiement, jamais sur le retour navigateur |
| Lien public par fonction serveur | À corriger | Le lien fonctionne en navigation privée ; aucune table n'est lisible anonymement |
| Mot de passe optionnel | Existe | Mot de passe haché ; tentatives limitées |
| Téléchargement et export PDF | Existe | Le lecteur télécharge les fichiers publiés ; l'export PDF s'imprime proprement |
| Licence bêta | À construire | L'admin attribue une licence bêta aux pilotes sans paiement |

### Geste 4 — Renouveler

| Exigence | Statut code | Critère d'acceptation |
| --- | --- | --- |
| Échéance d'un an | À construire | La licence porte une date de fin ; le lien public reste en ligne 15 jours après, puis affiche une page d'expiration (D41, PR-11) |
| Relance | À construire | Emails de relance avant échéance (calendrier à décider) |
| Page d'expiration | À construire | Un lien expiré affiche une page sobre avec le contact de l'agence |

## Hors périmètre

| Élément | Statut | Raison |
| --- | --- | --- |
| Collaboration multi-éditeurs | Reporté en v2 | `PROPOSED` (pivot) ; complexité de sécurité |
| Compte marque et transfert de propriété | Reporté en v2 | Suppose un compte marque |
| Live CDN Links, analytics, API, intégrations | Exclu et masqué | `DECIDED` (interdits de communication ; masquage décidé le 8 nov.) |
| Domaine personnalisé, marque blanche | Exclu | Terrain des concurrents ; hors capacité |
| IA de génération de charte | Exclu | Hors capacité. Une aide à la rédaction section par section est autorisée après le 2 mars ([plan 2027](plan-produit-2027.md), 1er janv. 2027) |
| Paiement direct sans redirection (API Direct) | Après lancement | Seulement si l'abandon de paiement dépasse 25 % `PROPOSED` |
| Facturation intégrée | Exclu | Factures émises depuis Zoho Books `PROPOSED` |

## Conditions de lancement

| Gate | Condition | Date visée |
| --- | --- | --- |
| 1. Sécurité | Tous les tests d'accès passent ; lien public OK en navigation privée | 9 janv. 2027 |
| 2. Préventes | Au moins 3 agences ont payé une licence | 26 févr. 2027 |

Principe des gates `DECIDED` ; dates `PROPOSED`.

## Indicateurs du MVP

| Indicateur | Cible | Échéance |
| --- | --- | --- |
| Incidents de sécurité | 0 | En continu |
| Brand books partagés à des clients en bêta | ≥ 5 | 23 janv. 2027 |
| Délai médian revue → validation | < 5 jours | Fin de bêta |
| Licences payées | 15 | Fin avril 2027 |
| Revenu encaissé | 500 000 FCFA | Fin avril 2027 |
| Paiements en mobile money | > 70 % | Fin avril 2027 |

Cibles `PROPOSED`. La mesure se fait en base et dans le back-office Jèko, sans module d'analytics produit.

## Séquence

| Phase | Période | Contenu |
| --- | --- | --- |
| 0. Remise en ordre | 9 → 20 nov. 2026 | Nettoyage du site (fait), mémoire Lovable (faite), vérifications CinetPay et boîtes email |
| 1. Sécurité | 23 nov. → 11 déc. 2026 | Accès serveur, tables de licences, tests d'accès, intégration continue |
| 2. Parcours cœur | 14 déc. 2026 → 9 janv. 2027 | Assistant fiable, revue client par lien, licence bêta, emails de revue et de validation |
| 3. Bêta fermée | 12 → 23 janv. 2027 | Pilotes, corrections, lancement des préventes auprès de 10 agences |
| 4. Monétisation | 12 janv. → 20 févr. 2027 | Jèko (magasin de test puis magasin de vente), webhook vérifié et rapprochement planifié, renouvellement, rappel J-30, facture TTC (ventilation HT / TVA selon le comptable) |
| 5. Lancement | 2 mars 2027 | Ouverture publique |

Dates `PROPOSED` (plan 90 jours). Pause prévue du 21 décembre au 4 janvier. La relance J-30 est proposée ; le calendrier complet des relances reste à décider.

## Questions ouvertes

Les arbitrages qui changent ce périmètre sont dans [`FOUNDER_DECISIONS.md`](../FOUNDER_DECISIONS.md) : règle d'expiration (décision 7).
