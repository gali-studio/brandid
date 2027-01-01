import { useLocation } from "react-router-dom";
import { BookText, CircleHelp, ExternalLink, LifeBuoy, Mail, PlayCircle } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { PRODUCT_EMAIL } from "@/lib/contact";
import { replayTour } from "@/lib/tours";
import Tip from "@/components/onboarding/Tip";
import { menuBox, menuItem } from "./menuStyles";

/** Toute l'aide au même endroit. La visite n'est proposée que là où elle existe. */
const HelpMenu = () => {
  const { pathname } = useLocation();
  const hasTour = pathname === "/dashboard" || /^\/brand\/(?!new$)[^/]+$/.test(pathname);
  return (
    <DropdownMenu>
      <Tip label="Aide" side="right">
      <DropdownMenuTrigger
        aria-label="Aide"
        data-tour="menu-aide"
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-ink-soft transition-colors hover:bg-inset hover:text-ink data-[state=open]:bg-inset md:h-9 md:w-9"
      >
        <CircleHelp size={18} aria-hidden />
      </DropdownMenuTrigger>
      </Tip>
      <DropdownMenuContent align="end" className={menuBox}>
        {hasTour && (
          <>
            {/* Le menu doit être refermé avant que la visite cherche ses repères. */}
            <DropdownMenuItem className={menuItem} onSelect={() => setTimeout(replayTour, 200)}><PlayCircle size={16} aria-hidden /> Revoir la visite guidée</DropdownMenuItem>
            <DropdownMenuSeparator className="bg-line" />
          </>
        )}
        <DropdownMenuItem asChild className={menuItem}>
          <a href="/aide" target="_blank" rel="noopener"><LifeBuoy size={16} aria-hidden /> Centre d'aide <ExternalLink size={12} className="ml-auto text-ink-faint" aria-label="Nouvel onglet" /></a>
        </DropdownMenuItem>
        <DropdownMenuItem asChild className={menuItem}>
          <a href="/documentation" target="_blank" rel="noopener"><BookText size={16} aria-hidden /> Documentation <ExternalLink size={12} className="ml-auto text-ink-faint" aria-label="Nouvel onglet" /></a>
        </DropdownMenuItem>
        <DropdownMenuItem asChild className={menuItem}>
          <a href={`mailto:${PRODUCT_EMAIL}`}><Mail size={16} aria-hidden /> Nous écrire</a>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default HelpMenu;
