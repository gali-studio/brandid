# BrandID

Plateforme de brand books en ligne pour agences, studios et freelances : créer la charte, la faire valider par le client, la publier par lien, la renouveler chaque année.

- Site : https://brandid.online
- Éditeur : Gali Studio
- Contact produit : product@brandid.online · Contact commercial : contact@brandid.online

## Documentation

Tout commence par [`docs/DOCUMENTATION_INDEX.md`](docs/DOCUMENTATION_INDEX.md). Agents IA : lire [`AGENTS.md`](AGENTS.md). À lire en premier : le [résumé exécutif](docs/02-executive/executive-summary.md) et le [périmètre du MVP](docs/03-product/mvp-scope.md).

## Pile

React 18, Vite, TypeScript, Tailwind CSS, shadcn/ui. Serveur : Lovable Cloud (Supabase managé : Postgres, Auth, Storage, Edge Functions).

## Développer

```sh
bun install --frozen-lockfile
bun run dev
bun run build
bun run test
```

`package-lock.json` n'est pas à jour : utiliser `bun`.

## Règles de contribution

1. **GitHub d'abord.** Les changements de code passent par une branche et une pull request sur `main`. La branche `main` se synchronise avec Lovable.
2. **Lovable pour le reste.** Migrations, Edge Functions, secrets, Knowledge et publication se font dans Lovable, par des prompts courts.
3. **Aucun secret dans le code.** Les clés (CinetPay notamment) vont dans les secrets Lovable.
4. **Sécurité serveur.** Aucun accès anonyme direct aux tables ; tout contenu partagé passe par des fonctions serveur. Chaque correctif de sécurité arrive avec un test d'accès.
5. **Communication.** Ne jamais annoncer CDN Links, analytics, API, intégrations, nombre d'utilisateurs ou note client.
