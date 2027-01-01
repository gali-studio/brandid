import type { Config } from "tailwindcss";

export default {
  darkMode: ["class"],
  content: ["./pages/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./app/**/*.{ts,tsx}", "./src/**/*.{ts,tsx}"],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      fontFamily: {
        // Les polices changent selon la surface : voir src/lib/surface.ts et src/index.css.
        sans: ["var(--font-sans)"],
        title: ["var(--font-title)"],
        logo: ["'Figtree Variable'", "sans-serif"],
      },
      // Échelle nommée. Minimum 12px ; 11px réservé aux surtitres en capitales (text-label).
      fontSize: {
        label: ["0.6875rem", { lineHeight: "1rem" }],
        small: ["0.8125rem", { lineHeight: "1.25rem" }],
        body: ["0.9375rem", { lineHeight: "1.5rem" }],
        heading: ["1.375rem", { lineHeight: "1.75rem" }],
        object: ["1.75rem", { lineHeight: "2.125rem" }],
        figure: ["2rem", { lineHeight: "2.25rem" }],
      },
      boxShadow: {
        card: "0 1px 2px rgba(26,26,24,0.04)",
        float: "0 12px 32px -8px rgba(26,26,24,0.18)",
        sheet: "0 -8px 32px rgba(26,26,24,0.16)",
      },
      colors: {
        // Jetons BrandId (docs/06-design/design-system.md)
        page: "hsl(var(--page))",
        inset: "hsl(var(--inset))",
        night: "hsl(var(--night))",
        ink: { DEFAULT: "hsl(var(--ink))", soft: "hsl(var(--ink-soft))", faint: "hsl(var(--ink-faint))" },
        line: { DEFAULT: "var(--line)", soft: "var(--line-soft)", strong: "var(--line-strong)" },
        brand: {
          DEFAULT: "hsl(var(--brand))",
          hover: "hsl(var(--brand-hover))",
          ink: "hsl(var(--brand-ink))",
          soft: "var(--brand-soft)",
        },
        // Blanc sur orange (3,1:1) : boutons en 16 px gras, jamais du petit texte. Décision du fondateur, 28 déc. 2026.
        repere: {
          DEFAULT: "hsl(var(--repere) / <alpha-value>)",
          ink: "hsl(var(--repere-ink) / <alpha-value>)",
          soft: "hsl(var(--repere) / 0.08)",
        },
        "on-brand": "#FFFFFF",
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
          container: "hsl(var(--primary-container))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        sidebar: {
          DEFAULT: "hsl(var(--sidebar-background))",
          foreground: "hsl(var(--sidebar-foreground))",
          primary: "hsl(var(--sidebar-primary))",
          "primary-foreground": "hsl(var(--sidebar-primary-foreground))",
          accent: "hsl(var(--sidebar-accent))",
          "accent-foreground": "hsl(var(--sidebar-accent-foreground))",
          border: "hsl(var(--sidebar-border))",
          ring: "hsl(var(--sidebar-ring))",
        },
        surface: {
          DEFAULT: "hsl(var(--surface))",
          "container-low": "hsl(var(--surface-container-low))",
          "container": "hsl(var(--surface-container))",
          "container-high": "hsl(var(--surface-container-high))",
          "container-highest": "hsl(var(--surface-container-highest))",
          "container-lowest": "hsl(var(--surface-container-lowest))",
        },
        "on-surface": "hsl(var(--foreground))",
        "on-surface-variant": "hsl(var(--on-surface-variant))",
        "inverse-surface": "hsl(var(--inverse-surface))",
        "on-primary": "hsl(var(--primary-foreground))",
        "outline-variant": "hsl(var(--outline-variant))",
        success: { DEFAULT: "hsl(var(--success))", soft: "hsl(var(--success) / 0.1)" },
        warning: { DEFAULT: "hsl(var(--warning))", soft: "hsl(var(--warning) / 0.12)" },
        danger: { DEFAULT: "hsl(var(--destructive))", soft: "hsl(var(--destructive) / 0.1)" },
        error: "hsl(var(--error))",
        info: "hsl(var(--info))",
      },
      borderRadius: {
        // 6 (repères), 10 (étiquettes), 12 (éléments internes), 16 (cartes), pilule
        DEFAULT: "6px",
        sm: "6px",
        md: "10px",
        lg: "10px",
        xl: "12px",
        "2xl": "12px",
        "3xl": "16px",
        card: "24px",
        panel: "12px",
        pill: "999px",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        slideUp: {
          from: { opacity: "0", transform: "translateY(12px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        fadeIn: {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        scaleIn: {
          from: { opacity: "0", transform: "scale(0.95)" },
          to: { opacity: "1", transform: "scale(1)" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        shimmer: "shimmer 2s infinite linear",
        slideUp: "slideUp 0.4s ease-out",
        fadeIn: "fadeIn 0.3s ease-out",
        scaleIn: "scaleIn 0.3s ease-out",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config;
