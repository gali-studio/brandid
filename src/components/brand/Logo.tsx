import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

interface LogoProps {
  /** Destination ; null pour un logo sans lien. */
  to?: string | null;
  size?: "sm" | "md";
  /** Sur fond sombre. */
  inverse?: boolean;
  className?: string;
}

/** Logotype BrandID. Seule façon d'afficher la marque dans l'interface. */
const Logo = ({ to = "/", size = "md", inverse, className }: LogoProps) => {
  const cls = cn(
    "inline-flex items-center font-logo font-bold tracking-tight",
    size === "sm" ? "text-base" : "text-xl",
    inverse ? "text-white" : "text-ink",
    className,
  );
  const mark = <span>Brand<span className={inverse ? "text-brand" : "text-brand-ink"}>ID</span></span>;
  return to ? <Link to={to} aria-label="BrandID, accueil" className={cls}>{mark}</Link> : <span className={cls}>{mark}</span>;
};

export default Logo;
