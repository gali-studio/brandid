# AGENTS.md — Instructions pour les agents IA (Claude, ChatGPT, Copilot, Lovable)

## Lire avant d'agir

1. Notion — **BrandID HQ** (espace « Gali Studio ») : Product Context, AI Collaboration Protocol, bases Founder Decisions et Roadmap & Initiatives.
2. Ce dépôt — [`docs/DOCUMENTATION_INDEX.md`](docs/DOCUMENTATION_INDEX.md), puis [`docs/03-product/mvp-scope.md`](docs/03-product/mvp-scope.md) et [`docs/FOUNDER_DECISIONS.md`](docs/FOUNDER_DECISIONS.md).
3. Le code concerné par la tâche : il fait foi sur le comportement réel du produit.

## Sources de vérité

| Information | Source maîtresse |
| --- | --- |
| Comportement du produit | Code de ce dépôt (branche `main`) |
| Décisions du fondateur | Notion — Founder Decisions, recopiées dans `docs/FOUNDER_DECISIONS.md` |
| Documents produit | `docs/` (versionnés), registrés dans Notion — Documents |
| Roadmap | Notion — Roadmap & Initiatives |

En cas de conflit, ne pas trancher seul : signaler l'écart et demander l'arbitrage de Gauthier Ekoue-Bla (Product Owner).

## Étiquettes de fiabilité

`CONFIRMED`, `DECIDED`, `OBSERVED`, `ASSUMPTION`, `PROPOSED`, `TO_VALIDATE` — définitions dans [`docs/DOCUMENTATION_GOVERNANCE.md`](docs/DOCUMENTATION_GOVERNANCE.md). Une hypothèse ne devient jamais une décision sans validation écrite du fondateur.

## Pile

React 18, Vite, TypeScript, Tailwind, shadcn/ui. Lovable Cloud (Supabase managé : Postgres, Auth, Storage, Edge Functions). Pas de Next.js. Gestionnaire de paquets : `bun`.

## Règles

- **GitHub d'abord** : tout changement de code passe par une branche et une pull request ; jamais de commit direct sur `main`. Claude fusionne ses propres pull requests une fois la CI verte (décision de Gauthier, 27 déc. 2026) ; les autres sont fusionnées par Gauthier.
- **Lovable pour le reste** : migrations, Edge Functions, secrets, Knowledge et publication, par prompts courts appliqués par Gauthier. Sans crédits, une migration déjà fusionnée et idempotente peut être exécutée telle quelle dans l'éditeur SQL de Lovable, sur accord de Gauthier.
- **Sécurité serveur** : aucun accès anonyme direct aux tables de contenu ; tout accès sans compte passe par des fonctions `SECURITY DEFINER`. Chaque correctif de sécurité arrive avec un test d'accès.
- **Aucun secret** dans le code, la documentation ou Notion.
- **Pas de modification de code** pendant une tâche de documentation ou d'audit.
- **Communication** : ne jamais annoncer Live CDN Links, analytics, API, intégrations Figma / Canva / Slack, nombre d'utilisateurs ou note client. Ne jamais inventer de client, témoignage, chiffre de traction ou fonctionnalité livrée.
- **Signature** : contenus signés « BrandID ». Seules les mentions légales nomment l'éditeur, GALI STUDIO SARL.
- **Prix** : grille en FCFA, prix affiché = prix payé (TVA absorbée). Ne plus écrire « HT ».
- **Langue** : français (fr-FR).

## Interface

Lire `docs/06-design/design-system.md` avant de toucher un écran : jetons seulement, une action pleine par écran, 12 px minimum, cibles de 44 px. Un nouveau bloc doit aussi exister dans `ReadOnlyBlock`, sinon le client ne le voit pas.
