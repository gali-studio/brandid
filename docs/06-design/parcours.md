---
title: Parcours utilisateur
description: Les quatre parcours de BrandId et leurs règles.
owner: Gali Studio — Gauthier Ekoue-Bla (Product Owner)
status: IN_REVIEW
version: 1.0
created: 2026-12-27
updated: 2026-12-27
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
| 2. Remplir | Éditeur, « Modifier le plan », blocs | Ajouter un bloc (secondaire) |
| 3. Faire valider | « Envoyer en revue » | Créer le lien de revue |
| 4. Corriger | Notifications, commentaires, éditeur | |
| 5. Publier | Panneau « Publier » | Publier |

Règles : aucune étape ne s'ajoute à ce parcours sans décision. Tout ce qui est demandé à la création se modifie ensuite dans « Identité et paramètres ». Sur téléphone, Chapitres, Revue et Publier restent sous le pouce.

## 3. Valider (client, sans compte)

Lien personnel, puis valider, demander une modification ou commenter, section par section. Seules les sections remplies apparaissent et comptent dans l'avancement. Chaque réponse crée une notification pour l'agence ; un dernier avis signale que tout est validé.

## 4. Consulter (lecteur, sans compte)

Lien public, couverture à la couleur de la marque, sommaire, sections remplies. Aucun statut interne n'est montré. « Créé avec BrandId » renvoie vers le site.

## 5. Administrer (équipe BrandId)

Aucune page n'existe. L'accès bêta s'accorde par la fonction serveur `admin-grant-beta`, réservée aux emails de `ADMIN_EMAILS`. Page proposée avant la bêta : liste des marques, licence, date de fin, bouton « Accorder l'accès bêta », sans jamais afficher le contenu des brand books. Statut : PROPOSED.
