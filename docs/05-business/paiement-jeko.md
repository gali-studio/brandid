# Paiement en ligne : Jèko (remplace CinetPay)

Décision T24, Gauthier, 28 déc. 2026 : `DECIDED`. Intégration codée dans la PR-12, **masquée et non déployée**. Faits lus dans la documentation Jèko le 28 déc. 2026.

## Résumé

Jèko encaisse en ligne en Côte d'Ivoire par Wave, Orange Money, MTN, Moov et Djamo, pour 1,5 %. Le paiement se fait par redirection, comme prévu avec CinetPay : l'architecture ne change pas dans son principe. Trois points changent la conception : pas d'environnement de test, un webhook peu insistant, et une couverture limitée à la Côte d'Ivoire.

## Ce que Jèko apporte

| Sujet | Constat | Conséquence pour BrandID |
| --- | --- | --- |
| Pays | Plateforme pour les entreprises en Côte d'Ivoire ; XOF seulement | **Ne couvre pas D39 (Afrique francophone).** Voir l'arbitrage plus bas |
| Frais | 1,5 % en ligne, sans abonnement ; paiement échoué non facturé | Licence à 35 000 F : 525 F de frais, 34 475 F net |
| Reversement | Virement bancaire 1 000 F fixe ; Mobile Money 1,5 % | Regrouper les virements vers la banque |
| Plafond | 2 000 000 F par transaction ; plafond mensuel selon la vérification (200 000 F, 4 M F, 250 M F) | Suffisant pour les trois offres |
| Carte bancaire | Annoncée sur le site, mais **absente du compte** : en ligne et par lien, le tableau de bord ne liste que Wave, Orange Money, Moov, Djamo et MTN, à 1,5 % (`OBSERVED`, 28 déc.) | Ne pas proposer la carte au lancement |
| Agrément | Jèko opère pour le compte de Julaya, établissement de paiement agréé BCEAO | À citer comme sous-traitants dans la politique de confidentialité au lancement |
| Compte SARL | RCCM, DFE, RIB, justificatif de domicile, PV de nomination du gérant ; pièces des associés si plusieurs | Compte ouvert, voir « État du compte » |

Net par offre : 35 000 → 34 475 ; 150 000 → 147 750 ; 360 000 → 354 600 F, avant virement et TEE.

## État du compte (`OBSERVED`, tableau de bord, 28 déc. 2026)

| Point | Constat | À faire |
| --- | --- | --- |
| Plafond | Niveau 1 : 200 000 F par mois. Vérification d'identité en échec, aucun document fourni | En cours (Gauthier) : refaire la vérification (4 M F par mois), puis déclarer l'activité (250 M F) avant le lancement |
| Titulaire | « Gali Studio », sans forme juridique visible ; documents de la SARL non déposés | Rattacher la SARL au niveau « Déclaration de l'activité » |
| Partage | Compte commun avec Scoptiva, dont les liens de paiement sont sur le magasin « Gali Studio » | Fait le 28 déc. : magasins « BrandID » et « BrandID test » créés (Services, Telecommunication, faute d'activité « logiciel ») |
| Logo | Un seul logo d'entreprise, affiché aux clients sur la page des liens de paiement ; ce n'est pas celui de BrandID | Demander à Jèko un logo par magasin, sinon mettre celui de Gali Studio |
| Webhook | Une URL par magasin | Un magasin dédié évite tout conflit avec Scoptiva |

Le plafond s'affiche pour le compte entier : les ventes Scoptiva semblent donc le consommer aussi (`TO_VALIDATE`).

## Parcours

1. « Publier » sans licence → récapitulatif BrandID : marque, offre, montant tout compris, choix de l'opérateur.
2. Page de paiement Jèko, validation sur le téléphone.
3. Retour sur une page de statut BrandID, qui lit la base et jamais l'URL.

## Architecture

Une seule Edge Function, `supabase/functions/jeko`, pour limiter les déploiements Lovable.

| Entrée | Rôle |
| --- | --- |
| `POST /jeko` `{action: "create"}` (session) | `payment_create` vérifie la propriété de la marque et fixe le prix en base ; Jèko reçoit l'id du paiement comme `reference` ; l'URL n'est renvoyée qu'une fois l'identifiant Jèko enregistré |
| `POST /jeko` `{action: "status"}` (session) | Page de retour : relit Jèko, puis la base |
| `POST /jeko/webhook` (signé) | Vérifie `Jeko-Signature`, puis relit l'état chez Jèko. Le webhook seul n'active jamais rien |
| `POST /jeko/reconcile` (tâche planifiée, 5 min) | Vérifie les paiements en attente, abandonne après 48 h. Sans secret : `payments_claim` réserve et espace chaque vérification |

Activation : `payment_settle` → `activate_licence`, une seule fois par paiement, un an à partir de l'échéance en cours. Un paiement réussi après un abandon est honoré. Montant, magasin ou référence différents : le paiement reste en attente avec `failure_reason = mismatch_…`, à contrôler à la main.

Paiement manuel (option A) : page `/admin`, bouton « Paiement reçu », numéro de facture Zoho Books unique, action tracée.

## Règles propres à Jèko

1. **Montants en centimes.** `amountCents` = montant en F × 100 : 35 000 F s'envoie 3 500 000. Un test unitaire verrouille cette conversion.
2. **Le webhook ne suffit pas.** Trois tentatives en 3 secondes environ, puis plus rien ; un échec n'envoie aucun webhook. Le rapprochement planifié est obligatoire.
3. **Pas de sandbox.** Un magasin Jèko dédié aux tests et de vrais petits paiements ; ses clés restent distinctes de celles du magasin de vente. Remplace les « clés sandbox » de D24.
4. **Montant contrôlé sur la réponse de l'API**, en centimes selon la documentation ; à confirmer au premier paiement réel.
5. **Données du payeur.** Le webhook contient un nom et un numéro de téléphone : ne pas les enregistrer dans `payments.raw`.
6. **Pas de remboursement documenté pour ce parcours.** Traitement à la main, puis suspension de la licence.
7. Une seule URL de webhook par magasin.

## Mise en service

1. Exécuter `20261228070000_pr_12_paiement_jeko.sql` en production, sur accord de Gauthier ; fusionner et publier.
2. Déployer la fonction `jeko` par Lovable (crédits).
3. Dans Jèko, magasin « BrandID test » : créer la clé API et le webhook `https://takvvhskdswnjpljtnim.supabase.co/functions/v1/jeko/webhook`. Saisir les quatre secrets dans Lovable, sans `JEKO_MODE`.
4. **Essai réel** : `/brand/<marque>/licence` avec un compte administrateur. Mode test : 100 F, un jour de licence, administrateurs seulement. Essayer un succès, un refus, et une fermeture de page avant le retour.
5. Lancement, une fois les gates passés et le compte Jèko vérifié : secrets du magasin « BrandID », `JEKO_MODE=live`, `FEATURES.payment = true`, prix sur `/pricing`, CGU, aide, confidentialité (Jèko et Julaya).

Secrets : `JEKO_API_KEY`, `JEKO_API_KEY_ID`, `JEKO_STORE_ID`, `JEKO_WEBHOOK_SECRET`, `JEKO_MODE`.

Non couvert : packs Studio et Agence (D26), remboursement, reçu automatique, rappels d'échéance par email.

## Clients hors Côte d'Ivoire (D39) : option A retenue le 28 déc. (`DECIDED`)

| Option | Avantage | Limite |
| --- | --- | --- |
| **A. Jèko en Côte d'Ivoire ; ailleurs, facture Zoho Books et paiement manuel** (retenue) | Lancement du 2 mars tenable, un seul agrégateur | Activation à la main hors Côte d'Ivoire |
| B. Second agrégateur multi-pays dès le lancement | Paiement en ligne partout | Deux intégrations, deux comptes, calendrier menacé |
| C. Limiter la vente à la Côte d'Ivoire | Le plus simple | Revient sur D39 |

Passer de A à B quand au moins 5 licences sont vendues hors Côte d'Ivoire (`PROPOSED`).

## À demander à Jèko

1. Un payeur avec un numéro Mobile Money d'un autre pays UEMOA peut-il payer ?
2. La carte Visa ou Mastercard peut-elle être activée en ligne sur le compte ?
3. Date d'ouverture d'autres pays.
4. Procédure de remboursement d'un paiement en ligne.
5. Le logo affiché au client peut-il être propre à chaque magasin ?
6. Le plafond mensuel est-il commun à tous les magasins ?

## Sources

- https://developer.jeko.africa/ et `/docs/payments/checkout`, `/docs/webhooks/events`, `/docs/webhooks/behavior-of-webhook`, `/docs/getting-started/compliance`, `/docs/getting-started/pricing`
- https://jeko.africa/pricing et https://jeko.africa/legal/terms-of-service
