import { Link } from "react-router-dom";
import Logo from "@/components/brand/Logo";
import ThemeSwitch from "@/components/shared/ThemeSwitch";
import { APP_VERSION } from "@/lib/version";

const GROUPS = [
  {
    title: "Produit",
    links: [
      { label: "Fonctionnalités", to: "/fonctionnalites" },
      { label: "Tarifs", to: "/pricing" },
      { label: "Modèles", to: "/templates" },
      { label: "Feuille de route", to: "/roadmap" },
      { label: "Nouveautés", to: "/changelog" },
    ],
  },
  {
    title: "Ressources",
    links: [
      { label: "Prise en main", to: "/documentation" },
      { label: "Aide", to: "/aide" },
      { label: "Blog", to: "/blog" },
    ],
  },
];

const LEGAL = [
  { label: "Mentions légales", to: "/mentions-legales" },
  { label: "Conditions d'utilisation", to: "/cgu" },
  { label: "Politique de confidentialité", to: "/confidentialite" },
  { label: "Cookies", to: "/cookies" },
];

const Footer = () => (
  <footer className="titan-container mt-16 pb-10">
    <div className="grid grid-cols-2 gap-8 border-t border-line pt-10 md:grid-cols-[2fr_1fr_1fr]">
      <div className="col-span-2 flex flex-col items-start gap-2 md:col-span-1">
        <Logo />
        <p className="text-small text-ink-soft">Le brand book en ligne des agences, studios et freelances.</p>
        <a href="mailto:contact@brandid.online" className="inline-flex min-h-11 items-center text-small font-medium text-brand-ink hover:underline md:min-h-0">
          contact@brandid.online
        </a>
      </div>
      {GROUPS.map((g) => (
        <nav key={g.title} aria-label={g.title}>
          <p className="text-label font-semibold uppercase tracking-[0.08em] text-ink-faint">{g.title}</p>
          <ul className="mt-2">
            {g.links.map((l) => (
              <li key={l.to}>
                <Link to={l.to} className="flex min-h-11 items-center text-small text-ink-soft transition-colors hover:text-ink md:min-h-8">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      ))}
    </div>
    <div className="mt-10 flex flex-col gap-3 border-t border-line pt-6 text-small text-ink-soft md:flex-row md:items-center md:justify-between">
      <p>© {new Date().getFullYear()} BrandID · Tous droits réservés · Version {APP_VERSION} bêta</p>
      <ThemeSwitch className="self-start md:self-auto" />
      <nav aria-label="Informations légales">
        <ul className="flex flex-col md:flex-row md:flex-wrap md:gap-x-6">
          {LEGAL.map((l) => (
            <li key={l.to}>
              <Link to={l.to} className="flex min-h-11 items-center transition-colors hover:text-ink md:min-h-8">{l.label}</Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  </footer>
);

export default Footer;
