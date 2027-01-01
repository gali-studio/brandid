---
title: Plan produit 2027, parcours et IA
description: Recommandations validées par le fondateur le 1er janvier 2027 ; gains sans IA d'abord, IA d'aide après le lancement.
owner: Gali Studio — Gauthier Ekoue-Bla (Product Owner)
status: IN_REVIEW
version: 0.1
created: 2027-01-01
updated: 2027-01-01
related: [../FOUNDER_DECISIONS.md, mvp-scope.md]
---

> Validé par le fondateur le 1er janvier 2027 (voir le [journal des décisions](../FOUNDER_DECISIONS.md)). Les passages « tu ne les as pas encore approuvés » datent d'avant cette validation. Les coûts, efforts et seuils restent des estimations ; les sources marquées « lu en résumé » sont à revérifier avant citation.

# Fais gagner du temps avant l'IA

Mon plan : **jusqu'à fin février, aucune IA générative dans le produit**. Tu corriges l'admin, tu supprimes les ressaisies et tu observes de vrais utilisateurs. Après le lancement, tu ajoutes une première IA simple (« Proposer un texte », en brouillon), puis l'import d'une charte PDF existante, seulement si la bêta prouve que ce besoin existe. La raison : le remplissage est aujourd'hui entièrement manuel, mais une partie de cette peine se règle sans IA, et je n'ai trouvé aucune étude qui mesure le gain de l'IA sur un brand book. Extraire une marque d'un PDF ou d'un site est déjà proposé par Canva, Adobe et Google : ton avantage est ailleurs, dans la validation par le client, la livraison et le paiement en F CFA. Toute IA demande aussi ta décision écrite, puisque le périmètre MVP l'exclut.

## Le plan en une page

Les dates après le 2 mars et les seuils de réussite sont mes propositions (`PROPOSED`). Tu travailles seul avec un assistant de code, cinq jours par semaine de janvier à mars ([décisions du fondateur](../FOUNDER_DECISIONS.md)). Je n'ai donc pas chiffré de durées en jours.

| Phase | Ce que tu fais | Réussi si | Ce que tu décides |
| --- | --- | --- | --- |
| **Maintenant → 31 janvier** (bêta) | Corrections admin, condition de sécurité (visée au 9 janvier, à confirmer), gains sans IA les plus simples, mesure, entretiens | Tests d'accès au vert ; un paiement multi-marques s'enregistre juste ; 5 créations observées ou planifiées avec dates | Calendrier de bêta, corrections admin, fichiers publics |
| **Février** | Fin de bêta, préventes, paiement, banc d'essai IA hors produit | 3 agences ont payé avant le 26 février ; délai médian revue → validation sous 5 jours | IA oui ou non, fournisseur, dossier données |
| **2 mars** (sinon 16 mars) | Lancement payant, stabilisation, aucune nouveauté IA | Premier paiement en ligne encaissé et licence activée sans intervention ; 0 incident de sécurité | Feu vert sur les deux conditions de lancement |
| **Mi-mars → avril** | « Proposer un texte », pour les pilotes d'abord | Au moins la moitié des brouillons gardés ou retouchés ; 15 licences payées fin avril | Quotas, ouverture à tous |
| **Mai → juin** | Import de charte PDF, si la demande est prouvée | Sur 10 documents tests, les couleurs et polices sont justes et rien n'est inventé | Lancer ou abandonner |
| **Ensuite** | Synthèse des retours client, traduction, export lisible par les agents IA | Demande exprimée par des clients payants | Une par une |

Les cibles « 3 préventes », « moins de 5 jours » et « 15 licences » viennent du [périmètre MVP](../03-product/mvp-scope.md), où elles sont encore à valider.

### Quatre points à régler avant d'avancer

**L'IA est exclue du MVP.** Le périmètre dit « IA de génération de charte : Exclu, hors capacité » ([mvp-scope.md](../03-product/mvp-scope.md)). Une aide à la rédaction section par section n'est pas tout à fait une « génération de charte », mais c'est à toi de fixer la frontière. J'ai lu le dépôt, pas Notion : une décision plus récente peut y exister.

**Le calendrier se contredit.** Tu me demandes de supposer une bêta jusqu'à fin janvier. La décision D23 dit **bêta fermée du 26 janvier au 6 février**, lancement le 2 mars ([décisions](../FOUNDER_DECISIONS.md)). Le périmètre MVP propose encore le 12 au 23 janvier. Je recommande ceci : janvier en bêta de travail (toi et les premiers pilotes), D23 maintenue pour la cohorte fermée. Confirme ou remplace D23 par écrit.

**Les fichiers sont publics.** L'espace de stockage `assets` est [public](../../supabase/migrations/20260318221735_512a5a90-6a81-472a-8a0a-2cffc4c6f04f.sql) : qui connaît l'adresse d'un fichier peut le lire, même non publié. Or le MVP promet qu'aucun contenu non publié n'est lisible par un tiers. Tranche avant l'ouverture : le rendre privé avec des liens temporaires (ma recommandation, mais cela touche les pages publiées et le PDF), ou assumer le risque par écrit. Aucun PDF confidentiel importé pour l'IA ne doit y aller.

**On n'annonce ni API ni intégrations.** [AGENTS.md](../../AGENTS.md) l'interdit. Un connecteur pour ChatGPT ou Claude (protocole « MCP ») ne peut donc être ni annoncé ni vendu sans nouvelle décision.

## Sans IA, tu supprimes déjà une partie des saisies

L'assistant crée la structure en quelques clics, puis **les sections naissent vides** : 22 en modèle Essentiel sans type de marque, 46 en Complet, jusqu'à 70 pour certains métiers ([assistant](../../src/pages/BrandWizardPage.tsx), [modèle](../../src/data/brandModel.ts)). J'estime, sans l'avoir mesuré, qu'un Essentiel demande 60 à 100 actions hors frappe. La couleur choisie au départ ne remplit aucun bloc couleur, et je n'ai pas vu de lien entre la bibliothèque de fichiers et les blocs : un logo déposé dans l'une semble devoir être renvoyé dans l'autre.

Voici les améliorations, dans l'ordre. L'effort est un jugement à la louche (petit, moyen, grand).

| Amélioration | Gain attendu | Effort | Quand |
| --- | --- | --- | --- |
| Liste « Ce qu'il reste à remplir » avant la revue ou la publication (elle alerte, elle ne bloque pas) | Évite d'envoyer une charte trouée | Petit | Janvier |
| Email à l'agence quand le client répond (prévu au MVP, [encore ouvert](../03-product/audit-ux.md)) | Raccourcit la validation | Petit à moyen | Janvier |
| Couleurs lues dans le logo et proposées dans le bloc couleur (simple calcul dans le navigateur) | Supprime une ressaisie | Petit à moyen | Janvier |
| Nom de la marque et couleur injectés dans les exemples, qui citent aujourd'hui Scoptiva | Exemples réutilisables | Petit | Février |
| « Choisir dans mes fichiers » depuis un bloc, et dépôt de plusieurs logos d'un coup | Supprime les doubles envois | Moyen | Février |
| Contrôles de cohérence : couleurs contradictoires, police non déclarée, contraste insuffisant | Qualité visible, coût nul à l'usage | Moyen | Mars-avril |
| Dupliquer une marque pour démarrer la suivante | Gros gain pour une agence | Moyen | Après lancement |

Pour la structure, garde le parcours actuel (créer, remplir, faire valider, publier) et n'ajoute pas d'étape : tes [règles de parcours](../06-design/parcours.md) exigent une décision pour cela. Définis plutôt un **noyau publiable** (logo, couleurs, typographies, fichiers, quelques règles) et présente le reste comme facultatif. Une agence peut ainsi livrer vite puis compléter.

Côté client, teste la revue sur un vrai téléphone avec un vrai client, ce qui [n'a pas été fait](../03-product/audit-ux.md). Soigne aussi le PDF : le vrai concurrent est le « PDF gratuit » ([décisions](../FOUNDER_DECISIONS.md)). Rien ne mesure encore le temps de remplissage ; ajoute dans PostHog (seul outil décidé) au moins « section remplie » et « revue répondue ».

### Ce que font les concurrents

| Outil | Prix trouvé | IA livrée | Enseignement pour toi |
| --- | --- | --- | --- |
| [Standards](https://standards.site/pricing/) | Dès 40 $ par mois | Structuration, [fichier de marque pour agents IA](https://standards.site/news/release-14-0/) | Ce type d'export se répand |
| [Corebook Studio](https://www.corebook.io/price/agencies) | 69 $ par mois ou 1 100 $ à vie (le client paie ensuite sa licence) | Étiquetage automatique ([nouveautés](https://www.corebook.io/whats-new)) | Lien de revue client, puis transfert à la marque |
| [Frontify](https://help.frontify.com/en/articles/17662399-the-review-agent) | Non public | Assistant ; relecture IA d'images en bêta | L'IA signale, l'humain approuve |
| Canva (lu en résumé) | Non relevé | [Remplit un kit de marque depuis un site ou un PDF](https://www.canva.com/help/brand-kit-builder/) | L'extraction seule ne se vend plus |
| [Pomelli (Google)](https://support.google.com/labs/answer/17094292?hl=en) | Bêta gratuite | Génère un brand book avec PDF | Même constat ; disponibilité locale et français non vérifiés |

Dans les outils consultés, je n'ai trouvé ni facturation en F CFA, ni mobile money, ni parcours de validation formelle de la charte par le client final sur les plateformes de chartes (certaines offrent des liens ou des commentaires). Ce n'est pas une preuve d'absence. Un article [chiffre une charte graphique à Abidjan à partir de 150 000 F CFA](https://jobivoire.ci/article/combien-facturer-en-tant-que-graphiste-freelance-a-abidjan) : ta licence à 35 000 F en représente environ 23 %. Parle-en pendant les entretiens.

## L'IA : deux briques d'abord, le reste plus tard

Les meilleures preuves voisines sont modestes. Dans un [essai sur la conception d'interfaces](https://arxiv.org/html/2609.26725) (100 participants), l'IA a fait gagner 27 % du temps au total : 35 % aux chefs de produit, seulement 17 % aux designers, sur les tâches réussies. Ton audience compte beaucoup de designers. Deux recherches, lues en résumé, signalent aussi que les suggestions [effacent des nuances culturelles](https://arxiv.org/html/2409.11360v3) et que faire [répondre l'auteur à des questions](https://arxiv.org/html/2510.23324v1) préserve mieux la diversité que réécrire à sa place.

| Rang | Fonction | Valeur | Effort | Risque | Coût modèle estimé | Verdict |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | **Proposer un texte** pour une section, à partir de 3 ou 4 questions | Moyenne à forte | Petit à moyen | Texte générique | ≈ 0,5 à 10 F par section | Premier |
| 2 | **Importer une charte PDF** en chapitres et blocs | Probablement la plus forte | Grand | Erreurs, instructions cachées, confidentialité | ≈ 10 à 240 F par PDF de 30 pages | Second, sous condition |
| 3 | Reformuler ou raccourcir une sélection | Moyenne | Petit | Dérive de sens | Très faible | Avec le rang 1 |
| 4 | Synthétiser les retours du client | Faible à moyenne | Moyen | Désaccord effacé | Faible | Plus tard |
| 5 | Traduire FR ↔ EN | Moyenne | Moyen | Slogans, registre | ≈ 11 à 220 F par langue | Plus tard |
| 6 | Export puis connecteur pour agents IA | Faible aujourd'hui | Moyen | Fuite de contenu non publié | Quasi nul | Plus tard, sans annonce |

Valeur, effort et risque sont mon jugement. Je place la rédaction avant l'import alors que l'import rapporte sans doute plus : la rédaction réutilise les conseils et exemples déjà écrits pour chaque section, et ne manipule aucun fichier. L'import attend la preuve que tes agences ont des chartes PDF à reprendre.

### Les garde-fous

Tout texte proposé arrive en **brouillon**, invisible du client tant que l'agence ne l'a pas approuvé bloc par bloc. Le mécanisme actuel des [exemples](../../src/lib/examples.ts) est un bon point de départ, mais il suffit de modifier un exemple pour le rendre visible : prévois un bouton « Approuver » distinct, et pas de « Tout accepter ».

Le modèle n'invente rien : une information absente s'affiche « non renseigné ». À l'import, chaque valeur cite sa page source. Les codes couleur sont vérifiés par le programme. La revue client, la publication, la licence et le paiement restent des gestes humains. Le bouton dit ce qu'il fait (« Proposer un texte ») au lieu d'afficher seulement une étincelle, une icône [au sens mal établi](https://www.nngroup.com/articles/ai-sparkles-icon-problem/). Garde en base l'origine de chaque bloc (saisi, importé, proposé, approuvé).

Un PDF importé est une entrée hostile : il peut contenir des [instructions destinées au modèle](https://genai.owasp.org/llmrisk/llm01-prompt-injection/), sans parade complète. Le modèle ne doit donc avoir aucun outil, aucun accès à la base, et rendre un format strict que l'agence relit.

### Le fournisseur et les quotas

| Voie | Pour | Contre |
| --- | --- | --- |
| [Passerelle IA de Lovable](https://docs.lovable.dev/features/ai) | Déjà en place, pas de compte à créer | Selon la documentation, pas de Claude sur une application React + Vite comme la tienne ; contenu complet des échanges journalisé 180 jours par défaut en Free et Pro ; un crédit épuisé arrête l'IA |
| **Clé directe chez un fournisseur, appelée depuis le serveur** (recommandé) | Choix du modèle, plafond de dépense, pas de journal Lovable | Un compte, une carte et un secret de plus |

Commence avec un seul fournisseur et un petit modèle pour la rédaction. Pour l'import, je propose de tester d'abord Claude, qui [lit les PDF directement](https://platform.claude.com/docs/en/build-with-claude/pdf-support). Je suis moi-même un modèle d'Anthropic : ne me crois pas sur parole, et compare avec au moins un concurrent sur 10 documents en français.

Les prix publics au 1er janvier vont de [0,10 / 0,50 $](https://platform.claude.com/docs/en/about-claude/pricing) (petit modèle, par million de « tokens », des fragments de mots, en entrée / sortie) à 2 / 10 $ (modèle intermédiaire), avec des tarifs comparables [chez OpenAI](https://developers.openai.com/api/docs/pricing). D'après mes estimations, une marque « typique » coûterait environ **110 F par an avec un petit modèle et 1 200 F avec un intermédiaire**, soit jusqu'à 3,4 % de la licence. Un gros usage atteindrait environ 4 950 F (14 %). Rien n'est mesuré ; taxes, frais de change et relances (à multiplier par 1,5 à 2) sont exclus. N'utilise jamais [l'offre gratuite de Gemini](https://aistudio.google.com/docs/terms) avec des fichiers de clients.

| Profil | Quota proposé |
| --- | --- |
| Compte gratuit (adresse vérifiée) | 20 propositions de texte au total, aucun import |
| Marque sous licence | 200 propositions par an ; 3 imports (30 pages, 20 Mo) quand l'import existera |
| Client relecteur sans compte | Aucune IA |
| Toute la plateforme | Budget quotidien avec coupure, plus plafond chez le fournisseur |

Le quota gratuit se compte **par compte, pas par marque**, puisque la création est gratuite. Il se vérifie côté serveur avant chaque appel, et chaque fonction arrive avec son test d'accès.

Avant la première donnée réelle, deux points juridiques. Selon des sources lues en résumé, envoyer des données personnelles hors CEDEAO demande en Côte d'Ivoire une [autorisation préalable](https://www.praxis-fwa.com/insights/cote-divoire-personal-data-artci-declaration-authorisation-loi-2013-450) (loi 2013-450) : fais-le confirmer par un juriste dès janvier, car le délai est inconnu. Et un texte purement généré [risque de n'être protégé par aucun droit d'auteur](https://www.copyright.gov/ai/Copyright-and-Artificial-Intelligence-Part-2-Copyrightability-Report.pdf) (position américaine) : dis-le dans tes conditions. N'envoie jamais les noms et adresses des relecteurs au modèle.

## Corrige l'admin avant la première facture

J'ai relu ces points dans le code, sans les exécuter sur la base de production. Tu ne les as pas encore approuvés. Le premier pèse sur les préventes : le [paiement en ligne ne couvre pas les packs](../05-business/paiement-jeko.md), qui passent donc par facture et saisie manuelle.

| Constat vérifié | Conséquence | Correction proposée | Quand |
| --- | --- | --- | --- |
| « Paiement reçu » [enregistre toujours 35 000 F](../../supabase/migrations/20261228070000_pr_12_paiement_jeko.sql) et refuse une référence déjà utilisée | Une facture Pack Studio (5 marques) n'en active qu'une. Contourner avec des références « -1 » à « -5 » enregistrerait 175 000 F au lieu de 150 000 | Saisir l'offre et le montant ; rattacher plusieurs marques à une facture ; suivre les licences restant à attribuer (D26) | Avant les préventes |
| Une licence payée [ne peut pas être annulée](../../src/pages/AdminPage.tsx) : seul l'accès bêta s'arrête | Une erreur de saisie se corrige en SQL | « Annuler l'activation », avec motif ; le paiement reste dans l'historique | Avant les préventes |
| Aucune double authentification dans le code | Un mot de passe volé suffit pour atteindre l'admin, sauf protection réglée ailleurs (non vérifiée) | Code à usage unique, exigé aussi par la base ; [tester d'abord](https://supabase.com/docs/guides/auth/auth-mfa/totp) que Lovable Cloud le permet et prévoir la récupération | Avant le 2 mars |
| Le journal `admin_actions` n'est [lisible dans aucun écran](../../supabase/migrations/20261228010000_pr_06_admin_beta_relecture.sql) ; une activation faite en SQL n'y figure pas | Tu ne peux pas auditer | Écran en lecture seule ; interdire les activations en SQL | Avant le 2 mars |

J'ai trouvé un cinquième point. L'ancienne fonction `admin-grant-beta` accorde un accès sans écrire au journal et sans protéger les licences payées : appelée sur une marque payée, elle la repasserait en « bêta ». L'écran actuel ne l'utilise pas. Je n'ai pas vérifié qu'elle est déployée ; si oui, fais-la supprimer dès janvier.

> Suivi du 1er janvier 2027 : la fonction était déployée sur la base de travail et sur l'ancienne base Lovable. Son code est retiré du dépôt ; les deux déploiements sont à supprimer à la main.

Vérifie aussi le compte Jèko : au 28 décembre, la [vérification d'identité avait échoué](../05-business/paiement-jeko.md) et le plafond était de 200 000 F par mois, soit au plus cinq licences à 35 000 F par mois.

## Teste avec de vraies personnes, sinon tu devines

Je n'ai aucun retour d'utilisateur de la bêta, aucune étude sur la création de brand books, et rien sur la façon dont les agences d'Afrique francophone travaillent. Observe **5 à 8 personnes** créer une marque réelle, sans les aider. Note le temps jusqu'à la première charte envoyée, les sections abandonnées et ce qu'elles recopient d'ailleurs. Demande combien de chartes PDF elles ont à reprendre. Ma règle proposée pour l'import : au moins 3 agences sur 5 le réclament et fournissent un document.

En février, fais le banc d'essai IA hors du produit, sur des documents de Gali Studio ou autorisés par écrit, sans donnée personnelle. Compare le texte utile, les inventions et le coût réel.

### Ce qu'il ne faut pas faire

| Ne fais pas | Pourquoi |
| --- | --- |
| Générer des logos | Droits incertains, ressemblances, menace pour tes clients designers |
| « Une charte en un clic » | Exclu du MVP, texte générique, déjà offert gratuitement ailleurs |
| Un assistant qui discute, avant la première brique | Beaucoup de surface pour un gain non prouvé |
| Importer depuis l'adresse d'un site | Risque qu'on force ton serveur à lire des [adresses internes](https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html) ; commence par les fichiers |
| Laisser l'IA publier, valider ou toucher aux licences | Une erreur coûte ta réputation |
| Promettre « deux fois plus vite » | Aucun gain chiffré avant mesures ([décidé](../01-strategy/value-proposition.md)) |
| Ouvrir le paiement, changer le stockage et lancer l'IA la même semaine | Tu es seul pour réparer |

## Conclusion

La question utile n'est pas « quelle IA ajouter ? » mais « qu'est-ce qu'une agence recopie encore à la main ? ». L'IA de rédaction et d'extraction devient banale ; ce que tu peux défendre, c'est le trajet complet : une charte remplie vite, validée par le client, livrée proprement et payée en F CFA.

Quatre réponses suffisent pour démarrer. Approuves-tu les corrections admin ? Gardes-tu la D23 ? Rends-tu les fichiers privés ? Autorises-tu, en principe, une IA d'aide à la rédaction après le 2 mars, sous réserve du banc d'essai et de l'avis juridique ? Je recommande oui aux quatre.
