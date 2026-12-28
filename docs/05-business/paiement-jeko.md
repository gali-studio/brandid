# Paiement en ligne : Jèko (remplace CinetPay)

Décision T24, Gauthier, 28 déc. 2026 : `DECIDED`. Intégration décrite ici : `PROPOSED`. Rien n'est codé. Faits lus dans la documentation Jèko le 28 déc. 2026.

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

| Élément | Rôle |
| --- | --- |
| `licence-checkout` (authentifiée) | Vérifie la propriété de la marque ; lit le prix côté serveur ; crée `payments` en `pending` ; `POST /partner_api/payment_requests` avec l'id du paiement comme `reference` ; renvoie `redirectUrl` |
| `jeko-webhook` (publique) | Vérifie `Jeko-Signature` (HMAC-SHA256 du corps brut, comparaison à temps constant) ; ne traite que `TRANSACTION_COMPLETED` de type `payment` ; passe la main à la vérification |
| Vérification commune | `GET /partner_api/payment_requests/{id}` ; contrôle statut `success`, montant, devise, magasin ; active la licence une seule fois |
| Rapprochement planifié | Interroge Jèko pour chaque paiement `pending` : au retour du client, puis à intervalles réguliers ; abandon après 48 h. Statut `error` : motif `FAILED` ou `EXPIRED` |
| Secrets Lovable | `JEKO_API_KEY`, `JEKO_API_KEY_ID`, `JEKO_STORE_ID`, `JEKO_WEBHOOK_SECRET` |

## Règles propres à Jèko

1. **Montants en centimes.** `amountCents` = montant en F × 100 : 35 000 F s'envoie 3 500 000. Un test unitaire verrouille cette conversion.
2. **Le webhook ne suffit pas.** Trois tentatives en 3 secondes environ, puis plus rien ; un échec n'envoie aucun webhook. Le rapprochement planifié est obligatoire.
3. **Pas de sandbox.** Un magasin Jèko dédié aux tests et de vrais petits paiements ; ses clés restent distinctes de celles du magasin de vente. Remplace les « clés sandbox » de D24.
4. **Unité du webhook non documentée.** Le montant se contrôle sur la réponse de l'API, vérifiée au premier paiement réel.
5. **Données du payeur.** Le webhook contient un nom et un numéro de téléphone : ne pas les enregistrer dans `payments.raw`.
6. **Pas de remboursement documenté pour ce parcours.** Traitement à la main, puis suspension de la licence.
7. Une seule URL de webhook par magasin.

## Migration à prévoir

`payments.provider` vaut `cinetpay` par défaut. La table est vide au 28 déc. : passer le défaut à `jeko` dans la migration du lot paiement, avec un identifiant de demande Jèko unique.

## Arbitrage ouvert : clients hors Côte d'Ivoire (D39)

| Option | Avantage | Limite |
| --- | --- | --- |
| **A. Jèko en Côte d'Ivoire ; ailleurs, facture Zoho Books et paiement manuel** (recommandée) | Lancement du 2 mars tenable, un seul agrégateur | Activation à la main hors Côte d'Ivoire |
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
