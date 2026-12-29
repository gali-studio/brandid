import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Copy, ExternalLink, Folder, MoreHorizontal, Pencil, RotateCcw, Send, Settings, Upload } from "lucide-react";
import { toast } from "sonner";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { menuBox, menuItem } from "@/components/layout/menuStyles";
import { fetchPublicLink } from "@/lib/publicLink";

/** Actions directes sur une marque, depuis la liste. */
const BrandMenu = ({ brand }: { brand: { id: string; name: string; slug: string; status: string } }) => {
  const navigate = useNavigate();
  const [link, setLink] = useState<string | null>(null);
  const base = `/brand/${brand.slug}`;

  // Lien lu à l'ouverture : la copie part alors directement du clic, ce que Safari exige.
  const onOpenChange = (open: boolean) => {
    if (open && brand.status === "published") void fetchPublicLink(brand.id).then(setLink);
  };

  const copy = () =>
    navigator.clipboard.writeText(link!).then(
      () => toast.success("Lien public copié"),
      () => toast.error("Copie impossible. Ouvrez le lien puis copiez l'adresse."),
    );

  return (
    <DropdownMenu onOpenChange={onOpenChange}>
      <DropdownMenuTrigger
        aria-label={`Actions sur ${brand.name}`}
        className="relative z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-ink-soft transition-colors hover:bg-inset hover:text-ink data-[state=open]:bg-inset md:h-9 md:w-9"
      >
        <MoreHorizontal size={18} aria-hidden />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className={menuBox}>
        {brand.status === "archived" ? (
          <DropdownMenuItem className={menuItem} onSelect={() => navigate(`${base}/settings?onglet=archiver`)}><RotateCcw size={16} aria-hidden /> Restaurer</DropdownMenuItem>
        ) : (
          <>
            {link && (
              <>
                <DropdownMenuItem className={menuItem} onSelect={copy}><Copy size={16} aria-hidden /> Copier le lien public</DropdownMenuItem>
                <DropdownMenuItem asChild className={menuItem}>
                  <a href={link} target="_blank" rel="noopener"><ExternalLink size={16} aria-hidden /> Voir en ligne</a>
                </DropdownMenuItem>
                <DropdownMenuSeparator className="bg-line" />
              </>
            )}
            <DropdownMenuItem className={menuItem} onSelect={() => navigate(base)}><Pencil size={16} aria-hidden /> Ouvrir l'éditeur</DropdownMenuItem>
            <DropdownMenuItem className={menuItem} onSelect={() => navigate(`${base}?revue=1`)}><Send size={16} aria-hidden /> Envoyer en revue</DropdownMenuItem>
            <DropdownMenuItem className={menuItem} onSelect={() => navigate(`${base}?publier=1`)}><Upload size={16} aria-hidden /> {brand.status === "published" ? "Réglages de publication" : "Publier"}</DropdownMenuItem>
            <DropdownMenuSeparator className="bg-line" />
            <DropdownMenuItem className={menuItem} onSelect={() => navigate(`${base}/assets`)}><Folder size={16} aria-hidden /> Fichiers</DropdownMenuItem>
            <DropdownMenuItem className={menuItem} onSelect={() => navigate(`${base}/settings`)}><Settings size={16} aria-hidden /> Identité et paramètres</DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default BrandMenu;
