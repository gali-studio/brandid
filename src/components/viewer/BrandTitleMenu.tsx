import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronDown, Copy, ExternalLink, FileCode, FileJson, Folder, Moon, Play, Printer, Settings, Sun } from "lucide-react";
import { toast } from "sonner";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { menuBox, menuItem } from "@/components/layout/menuStyles";
import type { ViewerTheme } from "@/hooks/useViewerTheme";
import { readableOn } from "@/lib/color-utils";
import { downloadFile, exportCount, fetchBrandBookTokens, generateCSS, generateStyleDictionaryJSON } from "@/lib/exportTokens";
import { fetchPublicLink } from "@/lib/publicLink";

interface Props {
  brand: { id: string; slug: string; name: string; color: string; published: boolean };
  theme: ViewerTheme;
  onThemeChange: (theme: ViewerTheme) => void;
  onPresent: () => void;
  onPrint: () => void;
}

const fileName = (name: string) => name.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "tokens";

/** Le nom de la marque ouvre tout ce qui la concerne ; la barre ne garde que les gestes du parcours. */
const BrandTitleMenu = ({ brand, theme, onThemeChange, onPresent, onPrint }: Props) => {
  const [link, setLink] = useState<string | null | undefined>(undefined);
  const [exportable, setExportable] = useState(false);
  const base = `/brand/${brand.slug}`;

  // Lu au montage puis à chaque ouverture : la copie part ainsi directement du clic, ce que Safari exige.
  const refresh = useCallback(() => {
    if (brand.published) void fetchPublicLink(brand.id).then(setLink);
    else setLink(null);
    fetchBrandBookTokens(brand.id).then((t) => setExportable(exportCount(t) > 0), () => setExportable(false));
  }, [brand.id, brand.published]);
  useEffect(refresh, [refresh]);
  const onOpenChange = (open: boolean) => open && refresh();

  const state = !brand.published ? "Brouillon, non publié" : link === undefined ? null : link ? "En ligne" : "Lien public inactif";

  const copy = () =>
    navigator.clipboard.writeText(link!).then(
      () => toast.success("Lien public copié"),
      () => toast.error("Copie impossible. Ouvrez le lien puis copiez l'adresse."),
    );

  const exportTokens = async (format: "css" | "json") => {
    try {
      const tokens = await fetchBrandBookTokens(brand.id);
      const total = exportCount(tokens);
      if (total === 0) return void toast.info("Rien à exporter. Ajoutez un bloc « Couleurs » ou « Tokens ».");
      if (format === "css") downloadFile(`${fileName(brand.name)}-tokens.css`, "text/css", generateCSS(tokens));
      else downloadFile(`${fileName(brand.name)}-tokens.json`, "application/json", generateStyleDictionaryJSON(tokens));
      toast.success(`${total} valeur${total > 1 ? "s" : ""} exportée${total > 1 ? "s" : ""}`);
    } catch {
      toast.error("Export impossible. Réessayez.");
    }
  };

  const dark = theme === "dark";
  return (
    <DropdownMenu onOpenChange={onOpenChange}>
      <h1 className="min-w-0">
        <DropdownMenuTrigger
          aria-label={`${brand.name}, menu de la marque`}
          data-tour="menu-marque"
          className="flex min-h-11 w-full min-w-0 items-center gap-2.5 rounded-lg px-2 text-left transition-colors hover:bg-inset data-[state=open]:bg-inset md:min-h-9"
        >
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-xs font-bold" style={{ background: brand.color, color: readableOn(brand.color) }} aria-hidden>{brand.name.charAt(0).toUpperCase()}</span>
          <span className="truncate text-sm font-semibold text-ink">{brand.name}</span>
          <ChevronDown size={14} className="shrink-0 text-ink-soft" aria-hidden />
        </DropdownMenuTrigger>
      </h1>
      <DropdownMenuContent align="start" className={menuBox}>
        {state && (
          <p className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-ink-soft">
            <span className={`h-2 w-2 rounded-full ${link ? "bg-success" : "bg-line-strong"}`} aria-hidden /> {state}
          </p>
        )}
        {link && (
          <>
            <DropdownMenuItem className={menuItem} onSelect={copy}><Copy size={16} aria-hidden /> Copier le lien public</DropdownMenuItem>
            <DropdownMenuItem asChild className={menuItem}><a href={link} target="_blank" rel="noopener"><ExternalLink size={16} aria-hidden /> Voir en ligne</a></DropdownMenuItem>
            <DropdownMenuSeparator className="bg-line" />
          </>
        )}
        <DropdownMenuItem asChild className={menuItem}><Link to={`${base}/assets`}><Folder size={16} aria-hidden /> Fichiers</Link></DropdownMenuItem>
        <DropdownMenuItem asChild className={menuItem}><Link to={`${base}/settings`}><Settings size={16} aria-hidden /> Identité et paramètres</Link></DropdownMenuItem>
        <DropdownMenuItem className={menuItem} onSelect={onPrint}><Printer size={16} aria-hidden /> Télécharger en PDF</DropdownMenuItem>
        {exportable && (
          <>
            <DropdownMenuItem className={menuItem} onSelect={() => void exportTokens("css")}><FileCode size={16} aria-hidden /> Variables CSS</DropdownMenuItem>
            <DropdownMenuItem className={menuItem} onSelect={() => void exportTokens("json")}><FileJson size={16} aria-hidden /> Tokens JSON</DropdownMenuItem>
          </>
        )}
        <DropdownMenuSeparator className="bg-line" />
        <DropdownMenuItem className={`${menuItem} md:hidden`} onSelect={onPresent}><Play size={16} aria-hidden /> Présenter</DropdownMenuItem>
        <DropdownMenuItem className={menuItem} onSelect={() => onThemeChange(dark ? "light" : "dark")}>
          {dark ? <Sun size={16} aria-hidden /> : <Moon size={16} aria-hidden />} {dark ? "Aperçu en mode clair" : "Aperçu en mode sombre"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default BrandTitleMenu;
