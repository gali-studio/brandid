---
name: Color Palette — Titan Pro
description: Active design system. Warm gray page bg, white floating cards, pill buttons, 28px radius
type: design
---

# Titan Pro (designsystems.surf inspired)

## Page & surfaces
- `--page-bg` / `--background` : `#EDEDEC` (warm gray page)
- `--card-bg` / `--card` : `#FFFFFF` (floating white cards)
- `--card-dark` / `--inverse-surface` : `#1E1E1C` (pricing/inverse)
- `--card-inner` / `--muted` : `#F5F4F2` (cards inside cards)

## Text
- Primary `#1A1A18` (--foreground)
- Secondary `#6B6967` (--muted-foreground)
- Tertiary `#9E9A97`

## Accent
- Orange `#FF6600` (--primary), hover `#E55A00` (--primary-deep)

## Borders (very subtle, 0.5px)
- `rgba(0,0,0,0.06)` default · `0.10` medium · `0.16` strong

## Radius
- Pill `999px` (buttons, badges, inputs) → `rounded-full`
- Card `28px` (containers) → `rounded-[28px]`
- Card-sm `16px` (inner) → `rounded-2xl`
- Tag `10px` → `rounded-[10px]`

## Component classes (in index.css @layer components)
`.card`, `.card-inner`, `.card-dark`, `.card-feature`,
`.btn-primary`, `.btn-black`, `.btn-ghost`, `.btn-fullwidth`,
`.badge-pill`, `.badge-orange`, `.section-num`,
`.input-pill`, `.input-search`,
`.navbar-titan`, `.nav-logo`, `.nav-link-titan`

## Typography
Geist (primary) → Inter → Instrument Sans fallback.
Headings: 700, letter-spacing -0.02em.

## Migration rules
- NO solid borders by default (use `border-[rgba(0,0,0,0.06)]` 0.5px when needed)
- NO shadows (page/card contrast is enough)
- ALL buttons → `rounded-full` pill
- ALL containers → `rounded-[28px]`, inner → `rounded-2xl`
- Navbar fonds dans le page-bg (no border-bottom, no blur)
