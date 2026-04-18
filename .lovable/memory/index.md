# Project Memory

## Core
- **Stack & Arch:** React SPA, Vite, Supabase, Tailwind. NO Next.js (no SSR, API routes, Middleware). Client-side logic only.
- **UI "No-Line" Rule:** STRICTLY NO `border-*` solid, `divide-*`, or `ring-*`. Use tonal contrast or `ring-outline-variant/15` (Ghost Border). Fixed 14px radius.
- **Resilience:** DB status keys (e.g. badges) MUST fallback to 'pending' to prevent runtime crashes.
- **Constraints:** Charter editor is Desktop-only. Dashboard/public views are responsive.
- **Security:** RLS PERMISSIVE. All route protection is client-side.
- **Design System:** "Titan" palette — surface #F7F6F4 (warm titanium), on-surface #1B1A18, inverse-surface #272420 dark, primary #FF6600 pure orange, secondary #6E6C6A. Use semantic tokens only.

## Memories
- [Project Description](mem://project/description) — Platform for brand identity, guidelines, and assets
- [Typography](mem://style/typographie) — Instrument Sans extrabold/black, specific tracking/leading rules
- [Color Palette](mem://style/color-palette) — Titan Pro: #EDEDEC page, white floating cards, pill buttons, 28px radius, #FF6600 accent
- [Brand Viewer](mem://features/brand-viewer) — Sticky sidebar, collaborative comments, section status
- [Block Editor](mem://features/block-editor) — No external libs (no TipTap), 9 block types, native drag-and-drop
- [Assets Hub](mem://features/assets-hub) — Centralized grid, visual comparison slider
- [Publishing](mem://features/publishing) — Share full project or chapters via secure links
- [Public Viewer](mem://features/public-viewer) — Read-only /p/[token], SHA-256 password hash, SEO
- [Live CDN Links](mem://features/cdn-live-links) — Stable URLs pointing to the current asset version
- [Presentation Mode](mem://features/presentation-mode) — Fullscreen, keyboard nav, dynamic progress
- [Integrations](mem://features/integrations) — Figma, Canva, GDrive, .ASE exports
- [Auth Rules](mem://auth/authentication-rules) — Google OAuth, strict workspace requirements
- [Pricing Plans](mem://pricing/plans) — Pro (10€), Studio (22€), CinetPay, feature gating
- [Onboarding](mem://features/onboarding) — 4 steps tied to onboarding_done profile attribute
- [Search Palette](mem://features/search-palette) — Cmd+K global search navigation
- [Inspiration](mem://project/inspiration) — Brandpad.io (viewer) & Brandfetch.com (assets)
- [i18n Architecture](mem://i18n/architecture) — Custom LanguageContext, translations.ts, fallback FR
- [Database Security](mem://tech/database-security) — RLS PERMISSIVE, workspace ownership
- [Collaboration](mem://features/collaboration) — Roles, email invites via Edge Function
- [Test Credentials](mem://project/test-credentials) — Demo account agencegali@gmail.com
- [Slug Generation](mem://tech/slug-generation) — Append 4 random chars to slugs to prevent collisions
- [Analytics](mem://features/analytics) — Pro plan access_logs for views, geo, heatmap
- [Public Tracking](mem://features/public-tracking) — Silent tracking via visitor_token in localStorage
- [Email Infra](mem://tech/email-infrastructure) — notify.brandid.online, process-email-queue Edge Function
- [Dashboard Metrics](mem://ux/dashboard-metrics) — Active projects count includes draft status
- [Brand Score](mem://features/brand-score) — 70% sections validated + 30% assets present
- [Blog System](mem://features/blog-system) — Dynamic /blog/:slug, data in src/data/blogArticles.ts
