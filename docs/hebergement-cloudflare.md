# Hébergement Cloudflare

**Ne pas fusionner avant la bascule** : les pages légales de cette branche annoncent Cloudflare.

## Ordre de la bascule

1. Sauvegarder l'ancienne base, puis reprendre les données dans la nouvelle.
2. Fusionner la PR qui quitte Lovable Cloud (nouvelle base), puis cette PR.
3. Cloudflare : *Workers & Pages → Create → Import a repository*, dépôt `gali-studio/brandid`, branche `main`.
   - Nom du Worker : `brandid` (identique à `wrangler.jsonc`)
   - Commande de build : `bun run build`
   - Commande de déploiement : `npx wrangler deploy`
4. Essayer l'adresse `*.workers.dev` : accueil, une page interne rechargée, connexion par email.
5. Attacher `brandid.online` et `www` au Worker (*Settings → Domains & Routes*). Noter les enregistrements DNS actuels avant de les remplacer, pour pouvoir revenir en arrière.
6. Essayer la connexion Google, un envoi de fichier, une publication et une revue client.
7. Mettre à jour la date de version des pages légales si la bascule a lieu un autre jour.

Les variables `VITE_*` viennent du fichier `.env` versionné (clés publiques uniquement).
