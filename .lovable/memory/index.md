# Project Memory

## Core
- **Reference:** the project Knowledge (Settings → Knowledge) is the source of truth. If a memory below contradicts it, the Knowledge wins.
- **Stack & Arch:** React SPA, Vite, Supabase (Lovable Cloud), Tailwind. NO Next.js (no SSR, API routes, Middleware). Trust logic lives in the database (RLS, SECURITY DEFINER functions, triggers) or in Edge Functions.
- **Workflow:** code arrives mainly through GitHub (branch main). When asked to apply a migration or deploy an Edge Function already in the repo, apply it as is, without rewriting it or touching other files.
- **Security:** security is server-side. The anon role has NO SELECT policy on content tables; public and reviewer access goes through SECURITY DEFINER functions that check token, expiry, revocation, password unlock and licence. Licences, payments and subscriptions are written by the service role only. Client-side route protection is UI only.
- **Product (MVP):** create, get client approval, publish, renew. Free creation, annual publishing licence per brand (1 brand = 1 brand book at MVP). Prices in FCFA, all-inclusive (VAT absorbed): never write "HT". Only the legal notice names the publisher, GALI STUDIO SARL. Out-of-MVP features are hidden by src/config/features.ts (analytics, performance, CDN links, editor invites, asset version comparison, legacy billing, reader tracking); Presentation Mode is kept. Never advertise Live CDN Links, analytics, API, Figma/Canva/Slack integrations, user counts or ratings.
- **Resilience:** DB status keys (e.g. badges) MUST fallback to 'pending' to prevent runtime crashes.
- **Constraints:** Charter editor is Desktop-only. Review, public and payment views are mobile-first.
- **Design System:** "Titan Pro" — page #EDEDEC, white cards, inner card #F5F4F2, dark #1E1E1C, text #1A1A18 / #6B6967 / #9E9A97, primary #FF6600. Interface font Geist; logo font Outfit; icons Remixicon for new screens. Radii: pill 999px, card 28px, card-sm 16px, tag 10px. No shadows; 0.5px rgba borders only when needed. Use semantic tokens only.
- **Contacts:** product@brandid.online (product, support), contact@brandid.online (sales, beta access).

## Memories
- [Project Description](mem://project/description) — Platform for brand identity, guidelines, and assets
- [Typography](mem://style/typographie) — Outdated: interface font is now Geist (see Core)
- [Color Palette](mem://style/color-palette) — Titan Pro: #EDEDEC page, white floating cards, pill buttons, 28px radius, #FF6600 accent
- [Brand Viewer](mem://features/brand-viewer) — Sticky sidebar, collaborative comments, section status
- [Block Editor](mem://features/block-editor) — No external libs (no TipTap), 9 block types, native drag-and-drop
- [Assets Hub](mem://features/assets-hub) — Centralized grid, visual comparison slider
- [Publishing](mem://features/publishing) — Share full project or chapters via secure links
- [Public Viewer](mem://features/public-viewer) — Read-only /p/[token], SHA-256 password hash, SEO
- [Live CDN Links](mem://features/cdn-live-links) — Out of MVP scope, do not advertise
- [Presentation Mode](mem://features/presentation-mode) — Fullscreen, keyboard nav, dynamic progress
- [Integrations](mem://features/integrations) — Out of MVP scope, do not advertise
- [Auth Rules](mem://auth/authentication-rules) — Google OAuth, strict workspace requirements
- [Pricing Plans](mem://pricing/plans) — Archived: replaced by the annual publishing licence per brand (see Core)
- [Onboarding](mem://features/onboarding) — 4 steps tied to onboarding_done profile attribute
- [Search Palette](mem://features/search-palette) — Cmd+K global search navigation
- [Inspiration](mem://project/inspiration) — Brandpad.io (viewer) & Brandfetch.com (assets)
- [i18n Architecture](mem://i18n/architecture) — Custom LanguageContext, translations.ts, fallback FR
- [Database Security](mem://tech/database-security) — Outdated: see Core › Security
- [Collaboration](mem://features/collaboration) — Roles, email invites via Edge Function
- [Test Credentials](mem://project/test-credentials) — Demo account agencegali@gmail.com
- [Slug Generation](mem://tech/slug-generation) — Append 4 random chars to slugs to prevent collisions
- [Analytics](mem://features/analytics) — Out of MVP scope, do not advertise
- [Public Tracking](mem://features/public-tracking) — Silent tracking via visitor_token in localStorage
- [Email Infra](mem://tech/email-infrastructure) — notify.brandid.online, process-email-queue Edge Function
- [Dashboard Metrics](mem://ux/dashboard-metrics) — Active projects count includes draft status
- [Brand Score](mem://features/brand-score) — 70% sections validated + 30% assets present
- [Blog System](mem://features/blog-system) — Dynamic /blog/:slug, data in src/data/blogArticles.ts
