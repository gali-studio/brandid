

# Plan d'implémentation — Rapport diagnostic BrandId

## Contexte

Le rapport diagnostic identifie des bugs et fonctionnalités manquantes. Après vérification du code actuel, **beaucoup de points sont déjà résolus** (le rapport semble basé sur une version antérieure ou un projet Next.js). Voici ce qui reste réellement à faire dans ce projet React + Vite + Lovable Cloud.

---

## Statut actuel (déjà implémenté ✅)

| Point du rapport | Statut |
|---|---|
| Session persistence | ✅ `supabase.auth.getSession()` + `onAuthStateChange` dans ProtectedRoute |
| Google OAuth | ✅ `lovable.auth.signInWithOAuth("google")` fonctionnel |
| Workspace auto-créé | ✅ Fallback dans `useUser.ts` (retry + auto-create) |
| Workspace à l'inscription | ✅ `RegisterPage.tsx` crée workspace + profile |
| Reset password | ✅ `/reset-password` page + flow dans LoginPage |
| Onboarding modal | ✅ 4 étapes, affiché aux nouveaux users |
| Pages marketing | ✅ Toutes les routes existent : /, /pricing, /fonctionnalites, /blog, /changelog, /roadmap, /documentation, /templates, /aide, /cgu, /confidentialite, /mentions-legales |
| Wizard /brand/new | ✅ 4 étapes opérationnelles |
| Publication /p/[token] | ✅ PublishPanel génère token + PublicViewerPage le consomme |
| Invitation membres | ✅ Edge function `send-invite-email` + page `/accept-invite/:token` |
| Settings page | ✅ Workspace, Members, Billing, Integrations, API tabs |

---

## Modifications à implémenter (issues réelles)

### 1. Styles auth pages — Design System "Bold Curator"
Les pages Login et Register utilisent `border border-border` (violation règle No-Line) et des boutons non conformes au design system.

**Fichiers :** `LoginPage.tsx`, `RegisterPage.tsx`, `ResetPasswordPage.tsx`, `AuthLayout.tsx`
- Remplacer `border border-border` par `bg-surface-container-low` sur les inputs
- Bouton submit → `bg-gradient-to-br from-primary to-primary-container rounded-[14px]`
- Bouton Google → `bg-surface-container-highest rounded-[14px]` sans border
- Séparateur "ou" → `bg-surface-container-high` (div pleine) au lieu de `h-px bg-border`

### 2. SettingsPage — Suppression borders
`SettingsPage.tsx` utilise `border-*` et `divide-*` partout.

**Corrections :**
- Sidebar : `border-r border-border` → `bg-surface-container-low/70 backdrop-blur-[24px]` (glassmorphism)
- Cards : `border border-border` → `bg-surface-container-lowest shadow-[0_12px_40px_rgba(28,27,27,0.04)]`
- Nav active → pill `before:` pattern
- Member rows : supprimer `border-b`, utiliser `gap-3` + hover `bg-surface-container-high`

### 3. PublishPanel — Suppression borders
`PublishPanel.tsx` utilise `border-l border-border` et `border-b`.

**Corrections :**
- Panel wrapper → `bg-surface-container-low` sans border-l
- Header → `bg-surface-container` au lieu de `border-b`
- Scope items → hover fond au lieu de borders

### 4. DashboardPage + composants — Audit borders
Scanner et corriger :
- `TopBar` : border-b → fond `bg-[#fcf8f8]/80 backdrop-blur-[24px]`
- `DashboardSidebar` : border-r → fond glassmorphism
- `ProjectCard` : border → Natural Lift
- `MetricCard` : border → Natural Lift
- Tous les `divide-*` → `gap-*`

### 5. BrandViewerPage + ViewerSidebar — Audit borders
- `ViewerSidebar` : border-r → fond `bg-surface-container-low/70`
- `ViewerTopBar` : border-b → fond frosted
- `CommentsPanel` : border-l → fond shift
- Nav active items → pill pattern

### 6. Couleurs globales
Scanner tout le projet pour :
- `#000000` ou `text-black` → `text-[#1c1b1b]` (on-surface)
- `bg-[#0A0A0A]` → `bg-[#313030]` (inverse-surface)
- `shadow-md` / `shadow-xl` → `shadow-[0_12px_40px_rgba(28,27,27,0.04)]`

---

## Ordre d'implémentation

1. **Auth pages** (Login, Register, Reset) — appliquer design tokens
2. **TopBar + Sidebars** — frosted ink + glassmorphism
3. **Dashboard components** — Natural Lift cards, supprimer borders
4. **Viewer components** — sidebar, topbar, panels
5. **Settings page** — glassmorphism sidebar, cards sans borders
6. **Audit global couleurs** — #000 → on-surface, shadows

---

## Hors périmètre (non nécessaire)

- `/auth/callback` route : pas nécessaire en React SPA — Lovable Cloud gère les callbacks OAuth
- `middleware.ts` : concept Next.js, pas applicable ici
- `server.ts` / `client.ts` Supabase : déjà auto-géré par Lovable Cloud
- Variables Vercel : le projet est hébergé sur Lovable, pas Vercel
- Resend API : l'edge function utilise `supabase.auth.admin.inviteUserByEmail` qui envoie via le service email intégré

