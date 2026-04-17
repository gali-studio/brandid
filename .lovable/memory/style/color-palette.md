---
name: Color Palette — Titan
description: Active design system. Warm titanium grays, pure electric orange, asymmetric cinematic layouts.
type: design
---
**Palette "Titan" (active)** — Gris chaud de précision, orange électrique.

## Surfaces (light)
- `--background` / `--surface` : `#F7F6F4` (warm titanium base)
- `--surface-container-lowest` : `#FFFFFF` (cards, popovers)
- `--surface-container-low` / `--muted` : `#EBEBEA` (sections alternées)
- `--surface-container-high` / `--accent` / `--border` : `#DDDCDB` (hover, ghost border)
- `--inverse-surface` : `#272420` (deep forge — sections ROI dark)

## Text
- `--foreground` / `on-surface` : `#1B1A18` (titres, corps)
- `--secondary` / `--muted-foreground` / `on-surface-variant` : `#6E6C6A` (labels, sous-titres)

## Brand
- `--primary` / `--primary-container` / `--ring` : `#FF6600` (orange pur électrique)
- `--primary-deep` : `#CC4A00` (texte sur fonds orange clair, pills)
- Pill orange clair : `bg-primary/10 text-[hsl(var(--primary-deep))]`

## Sidebar
- Background : `#FFFFFF` (blanc pur, cf. mockup)
- Active item : `bg-sidebar-accent` (#EBEBEA) + dot `bg-primary`

## Règles
- Toujours utiliser tokens sémantiques (`bg-background`, `text-foreground`, etc.) — JAMAIS `#FF6600` en dur sauf cas isolés.
- Le primary `#FF6600` est numériquement identique à l'ancien `--primary-container` ; ce qui change c'est qu'il devient le primary principal partout.
- Conserver radius 14px (`--radius: 0.875rem`).
