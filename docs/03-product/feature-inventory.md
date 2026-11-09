---
title: Inventaire des fonctionnalités
description: État réel de chaque fonctionnalité dans le code au 8 novembre 2026 et décision de périmètre MVP proposée.
owner: Gali Studio — Gauthier Ekoue-Bla (Product Owner)
status: IN_REVIEW
version: 0.3
created: 2026-11-08
updated: 2026-11-08
related: [mvp-scope.md, ../02-executive/product-overview.md, ../FOUNDER_DECISIONS.md]
---

# Inventaire des fonctionnalités

**Méthode.** Lecture du code de `main` au commit `8e78bf9` (8 novembre 2026) : routes, composants, appels à la base, fonctions serveur, migrations. Rien n'a été testé de bout en bout pour ce document : l'étiquette `OBSERVED` signifie « présent dans le code », pas « fonctionne en production ». Les failles de sécurité viennent de l'audit du 8 novembre (document de travail du Project claude.ai, hors dépôt).

**Colonnes.** *Code* : où se trouve la fonctionnalité. *MVP* : décision de périmètre — Garder, Corriger, Construire, Masquer, Reporter. Le masquage des fonctionnalités hors MVP est `DECIDED` (8 nov.) ; les autres lignes restent `PROPOSED`.

## 1. Compte et espace de travail

| Fonctionnalité | État observé | Code | MVP |
| --- | --- | --- | --- |
| Inscription email + mot de passe | Crée le profil et un workspace à l'inscription | `RegisterPage.tsx` | Garder |
| Connexion Google | Via le module d'authentification Lovable | `LoginPage.tsx`, `integrations/lovable` | Garder |
| Mot de passe oublié | Présent | `ResetPasswordPage.tsx` | Garder |
| Paramètres du compte | Présent | `AccountSettingsPage.tsx`, `SettingsPage.tsx` | Garder |
| Table `subscriptions` et onglet Facturation | Ancienne grille Starter / Pro 10 € / Studio 22 € affichée dans Paramètres | `useUser.ts`, `SettingsPage.tsx` | Onglet masqué ; remplacer par les licences (phase 1) |
| Fenêtre « Passer au Pro » (10 €/mois, CDN, analytics) | Inaccessible : aucun modèle n'est marqué Pro | `UpgradeModal.tsx`, `BrandWizardPage.tsx` | Supprimer avec la phase 1 |
| Membres de workspace, invitations d'éditeurs | Invitation par email (fonction `send-invite-email`) et page d'acceptation | `SettingsPage.tsx`, `BrandSettingsPage.tsx`, `AcceptInvitePage.tsx` | Masquer (`DECIDED`, multi-éditeurs en v2) |

## 2. Créer

| Fonctionnalité | État observé | Code | MVP |
| --- | --- | --- | --- |
| Assistant de création (secteur, modèle) | Crée brand book, chapitres et sections côté client | `BrandWizardPage.tsx`, `data/industries.ts` | Garder |
| Page Modèles | Présente les modèles | `TemplatesPage.tsx` | Garder |
| Éditeur de sections par blocs | Ajout et édition de blocs, dépôt d'images | `SectionBlockEditor.tsx`, `components/blocks/` | Garder |
| Bibliothèque d'assets | Dépôt et liste | `BrandAssetsPage.tsx` | Garder |
| Comparaison de versions d'assets | Curseur avant / après | `VersionSlider.tsx` | Masquer (`DECIDED`, D20) |
| Boutons « Télécharger » et « Export ZIP » de la page Assets | N'affichent qu'une notification : aucun fichier n'est téléchargé | `BrandAssetsPage.tsx` | Corriger (`OBSERVED`) |
| Duplication de brand book | Copie chapitres, sections et blocs | `ProjectCard.tsx` | Garder |
| Brand Score (complétude) | Score et historique | `ScoreBar.tsx`, table `brand_score_history` | Garder, sans le mettre en avant |
| Journal des modifications | Écrit dans `brand_book_changelog` | `lib/changelog.ts` | Garder |
| Recherche rapide (Cmd+K) | Présente | `AppTopbar.tsx`, `ViewerTopBar.tsx` | Garder |
| Interface bilingue | Contexte de langue et traductions | `lib/i18n/` | Garder le français ; anglais à vérifier |

## 3. Faire valider

| Fonctionnalité | État observé | Code | MVP |
| --- | --- | --- | --- |
| Statut de validation par section | Lu et modifié par un utilisateur connecté | `SectionStatusBadge.tsx`, `SectionContent.tsx` | Corriger : l'ouvrir au réviseur par jeton |
| Commentaires | Ajout par un utilisateur connecté | `CommentsPanel.tsx` | Corriger : ouvrir au réviseur par jeton |
| Lien de revue sans compte | Absent | — | **Construire** (lot 1.4, livré en phase 2) |
| Email « charte validée » au créateur | Absent (la file d'emails existe) | `process-email-queue` | Construire |

## 4. Publier

| Fonctionnalité | État observé | Code | MVP |
| --- | --- | --- | --- |
| Configuration de publication (périmètre, mot de passe) | Écrite côté client dans `publication_configs` | `PublishPanel.tsx`, `ProjectSettingsDrawer.tsx` | Corriger : serveur + licence obligatoire |
| Hachage et vérification du mot de passe | Fonctions serveur | `hash-publication-password`, `verify-publication-password` | Garder, revoir avec la phase 1 |
| Lecteur public `/p/:token` | Charge le brand book par fonction `get_brand_book_by_publication_token` | `PublicViewerPage.tsx` | Corriger : tout le contenu par fonction serveur (spec phase 1) |
| Export PDF | Impression du navigateur | `ViewerTopBar.tsx` | Garder |
| Export CSS / JSON des tokens | Présent | `ViewerTopBar.tsx` | Garder, discret |
| Mode présentation | Présent | `PresentationMode.tsx` | Garder (`DECIDED`, D19) |
| Image de partage (Open Graph) | Fonction serveur | `og-image` | Garder |
| Licence de publication | Absente | — | **Construire** (lot 1.3) |
| Paiement CinetPay | Absent | — | **Construire** (phase 2) |
| Page « lien expiré » | Absente | — | **Construire** |

## 5. Renouveler

| Fonctionnalité | État observé | Code | MVP |
| --- | --- | --- | --- |
| Expiration de licence | Absente | — | Construire |
| Relance de renouvellement par email | Absente | — | Construire |
| Facture | Hors produit (Zoho Books proposé) | — | Processus manuel au MVP |

## 6. Hors MVP déjà présent dans le code

| Fonctionnalité | État observé | Code | MVP | Raison |
| --- | --- | --- | --- | --- |
| Live CDN Links | Page et table `live_cdn_links` | `BrandCdnLinksPage.tsx`, route `/brand/:slug/cdn-links` | Masquer | Interdit de communication |
| Analytics par brand book | Lit `access_sessions` et `session_section_views` | `BrandAnalyticsPage.tsx` | Masquer | Interdit de communication |
| Analytics du workspace, page Performance | Présentes | `WorkspaceAnalyticsPage.tsx`, `PerformancePage.tsx` | Masquer | Interdit de communication |
| Suivi des visites des lecteurs | Le lecteur public écrivait des sessions et des vues de sections | `PublicViewerPage.tsx` | Coupé (`DECIDED`, D22, drapeau `readerTracking`) | Données personnelles (ARTCI) |
| Notifications in-app | Lecture et marquage comme lu | `NotificationsPage.tsx`, `TopBar.tsx` | Garder si alimentées, sinon masquer | À vérifier : qui crée les notifications |

## 7. Pages publiques du site

Accueil, Tarifs, Fonctionnalités, Feuille de route, Journal des versions, Documentation, Aide, Blog, CGU, Confidentialité, Mentions légales. Nettoyées le 8 novembre (PR #2). `CONFIRMED`

Reste à faire : mentions légales à réécrire avec l'identité de Gali Studio SARL (`DECIDED`, brouillon dans [`07-legal/mentions-legales.md`](../07-legal/mentions-legales.md)) ; la page actuelle cite Vercel comme hébergeur ; l'hébergement réel est Lovable Hosting + Supabase, région Europe (`DECIDED`, déclaré le 8 nov.) ; mention « HT » à retirer des pages Accueil, Tarifs et Aide, liens LinkedIn et Instagram du pied de page à vérifier. `TO_VALIDATE`

## 8. Écarts à signaler

- `email_queue_dispatch` apparaît dans les types générés mais aucune migration du dépôt ne le définit : écart entre la base et le dépôt. `OBSERVED`
- 24 migrations, 22 tables publiques. Les quatre tables de la phase 1 (`publication_unlocks`, `publication_unlock_attempts`, `licences`, `payments`) n'existent pas encore. `OBSERVED`
- Plusieurs écritures sensibles se font depuis le navigateur (configuration de publication, statut de validation). La phase 1 les déplace côté serveur. `OBSERVED`
