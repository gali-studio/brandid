---
title: Audit de sécurité
description: Mesures reproductibles de l'exposition des données de BrandId, sans correctif.
owner: Gali Studio — Gauthier Ekoue-Bla (Product Owner)
status: DRAFT
version: 0.1
created: 2026-12-27
updated: 2026-12-27
related: [mvp-scope.md, ../FOUNDER_DECISIONS.md]
---

# Audit de sécurité

Ce document reçoit les rapports produits par les scripts d'audit. Une section générée est remplacée à chaque exécution : ne pas la modifier à la main.

## Audit d'accès anonyme

- Date : 2026-12-27T22:15:29.447Z
- Commit : `8eb163f`
- Commande : `bun run audit:anon`
- Requête : `select('*').limit(1)` avec la clé publique, sans session

### Synthèse

- Lignes lisibles anonymement : aucune
- Répondent à un SELECT anonyme, sans ligne : `subscriptions`, `brand_books`, `chapters`, `sections`, `section_blocks`, `assets`, `publication_configs`
- Refusées : `licences`, `payments`, `publication_unlocks`
- Absentes de l'API : `brands`, `guideline_pages`, `guideline_blocks`, `brand_assets`, `publications`, `publication_access`

### Tables demandées

| Table | HTTP | Lignes | Verdict | Erreur |
| --- | --- | --- | --- | --- |
| `brands` | 404 | — | TABLE ABSENTE | PGRST205 : Could not find the table 'public.brands' in the schema cache |
| `guideline_pages` | 404 | — | TABLE ABSENTE | PGRST205 : Could not find the table 'public.guideline_pages' in the schema cache |
| `guideline_blocks` | 404 | — | TABLE ABSENTE | PGRST205 : Could not find the table 'public.guideline_blocks' in the schema cache |
| `brand_assets` | 404 | — | TABLE ABSENTE | PGRST205 : Could not find the table 'public.brand_assets' in the schema cache |
| `publications` | 404 | — | TABLE ABSENTE | PGRST205 : Could not find the table 'public.publications' in the schema cache |
| `publication_access` | 404 | — | TABLE ABSENTE | PGRST205 : Could not find the table 'public.publication_access' in the schema cache |
| `licences` | 401 | — | REFUSÉE | 42501 : permission denied for table licences |
| `subscriptions` | 200 | 0 | RÉPOND, 0 LIGNE | — |
| `payments` | 401 | — | REFUSÉE | 42501 : permission denied for table payments |

### Tables correspondantes du schéma réel

| Table | Nom demandé | HTTP | Lignes | Verdict | Erreur |
| --- | --- | --- | --- | --- | --- |
| `brand_books` | `brands` | 200 | 0 | RÉPOND, 0 LIGNE | — |
| `chapters` | `guideline_pages` | 200 | 0 | RÉPOND, 0 LIGNE | — |
| `sections` | `guideline_pages` | 200 | 0 | RÉPOND, 0 LIGNE | — |
| `section_blocks` | `guideline_blocks` | 200 | 0 | RÉPOND, 0 LIGNE | — |
| `assets` | `brand_assets` | 200 | 0 | RÉPOND, 0 LIGNE | — |
| `publication_configs` | `publications` | 200 | 0 | RÉPOND, 0 LIGNE | — |
| `publication_unlocks` | `publication_access` | 401 | — | REFUSÉE | 42501 : permission denied for table publication_unlocks |

« RÉPOND, 0 LIGNE » : le rôle `anon` a le droit SELECT, mais aucune ligne n'est renvoyée. La cause peut être la RLS ou une table vide : ce test ne les distingue pas.
