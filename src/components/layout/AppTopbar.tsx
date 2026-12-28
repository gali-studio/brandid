import { Link } from "react-router-dom";
import { AlignLeft, Plus, Search } from "lucide-react";
import Logo from "@/components/brand/Logo";
import BellLink from "./BellLink";
import { openSearch } from "./AppSidebar";

/** En-tête du téléphone. Sur ordinateur, tout est dans le menu de gauche et dans la page. */
const AppTopbar = ({ onMenuClick }: { onMenuClick: () => void }) => (
  <header className="flex h-14 shrink-0 items-center gap-1 border-b border-line bg-page px-2 md:hidden">
    <button type="button" onClick={onMenuClick} aria-label="Ouvrir le menu" className="flex h-11 w-11 items-center justify-center rounded-lg text-ink-soft">
      <AlignLeft size={20} aria-hidden />
    </button>
    <Logo to="/dashboard" />
    <span className="flex-1" />
    <button type="button" onClick={openSearch} data-tour="recherche" aria-label="Rechercher" className="flex h-11 w-11 items-center justify-center rounded-lg text-ink-soft">
      <Search size={18} aria-hidden />
    </button>
    <BellLink />
    <Link to="/brand/new" data-tour="nouvelle-marque" aria-label="Nouvelle marque" className="ml-1 flex h-11 w-11 items-center justify-center rounded-full bg-brand text-on-brand hover:bg-brand-hover">
      <Plus size={20} aria-hidden />
    </Link>
  </header>
);

export default AppTopbar;
