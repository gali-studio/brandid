---
title: Gouvernance de la documentation
description: Règles de rédaction, de statut, de fiabilité et de mise à jour de la documentation BrandId.
owner: Gali Studio — Gauthier Ekoue-Bla (Product Owner)
status: IN_REVIEW
version: 0.1
created: 2026-11-08
updated: 2026-11-08
related: [DOCUMENTATION_INDEX.md, FOUNDER_DECISIONS.md]
---

# Gouvernance de la documentation

## 1. Rôle du dossier `docs/`

`docs/` est la source de vérité versionnée du produit BrandId. Il vit dans le dépôt `gali-studio/brandid`, à côté du code, et se met à jour par pull request comme le code.

Le Project claude.ai « BRANDID » (`WORKSTREAMS/BRANDID/`) reste l'espace de travail : analyses, handovers, brouillons. Une information stabilisée y naît puis rejoint `docs/`.

## 2. Statut d'un document

| Statut | Sens |
| --- | --- |
| `DRAFT` | En cours d'écriture. Ne sert pas de référence. |
| `IN_REVIEW` | Complet, en attente de validation par le Product Owner. |
| `APPROVED` | Validé par Gauthier. Fait référence. |
| `DEPRECATED` | Remplacé. Conservé pour historique, avec un lien vers son remplaçant. |

Seul le Product Owner passe un document en `APPROVED`.

## 3. Fiabilité d'une information

Chaque affirmation importante porte une étiquette.

| Étiquette | Sens | Équivalent Project claude.ai |
| --- | --- | --- |
| `CONFIRMED` | Vérifié dans une source primaire (code, base, document officiel, site du concurrent). | [TERMINÉ] ou fait vérifié |
| `DECIDED` | Décision explicite du fondateur. | [VALIDÉ] |
| `OBSERVED` | Constaté dans le code ou en base, sans test fonctionnel de bout en bout. | — |
| `ASSUMPTION` | Hypothèse de travail, non vérifiée. | [À CONFIRMER] |
| `PROPOSED` | Recommandation à examiner. | [PROPOSÉ] |
| `TO_VALIDATE` | Information incertaine ou contradictoire, à trancher. | [À CONFIRMER] |

Règles :

- Une recommandation ne devient jamais une décision sans validation écrite de Gauthier.
- Aucun chiffre de marché, de traction ou de résultat commercial n'est inventé.
- Aucun témoignage, client, référence ou logo n'est cité sans preuve.
- Une donnée concurrentielle porte sa date de relevé et sa source.

## 4. En-tête obligatoire

```yaml
---
title:
description:
owner: Gali Studio — Gauthier Ekoue-Bla (Product Owner)
status: DRAFT | IN_REVIEW | APPROVED | DEPRECATED
version: 0.1
created: AAAA-MM-JJ
updated: AAAA-MM-JJ
related: [chemins relatifs]
---
```

## 5. Écriture

- Français, phrases courtes, présent de l'indicatif.
- Liens relatifs entre documents (`../03-product/mvp-scope.md`).
- Une idée par section ; tableaux pour les comparaisons et les statuts.
- Contenus signés « BrandId », jamais « Gali Studio ».
- Fonctionnalités interdites de communication (CDN Links, analytics, API, intégrations, nombre d'utilisateurs, note client) : on peut les documenter en interne comme hors périmètre, jamais les présenter comme une promesse.

## 6. Mise à jour

1. Toute décision du fondateur est d'abord inscrite dans [`FOUNDER_DECISIONS.md`](FOUNDER_DECISIONS.md).
2. Les documents concernés sont corrigés dans la même pull request (une correction s'applique à tous les livrables concernés).
3. La version augmente : `0.x` tant que le document n'est pas approuvé, `1.0` à l'approbation, puis `1.x`.
4. Les analyses concurrentielles sont revues tous les trois mois au minimum.

## 7. Ordre de priorité en cas d'écart

1. Instruction écrite la plus récente de Gauthier.
2. `PROJECT_CONTEXT.md` du Project claude.ai.
3. Documents `APPROVED` de `docs/`.
4. Documents `IN_REVIEW` puis `DRAFT`.
