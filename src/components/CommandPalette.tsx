import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, BookOpen, BookText, Building, LifeBuoy, LogOut, Plus, Shield, Ticket, User } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { supabase } from "@/integrations/supabase/client";
import { useUser } from "@/hooks/useUser";

const plain = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
/** « epice » trouve « Épicé » ; chaque mot saisi doit apparaître. */
export const matches = (value: string, search: string) => (plain(search).split(/\s+/).every((w) => plain(value).includes(w)) ? 1 : 0);

interface Hit { id: string; name: string; slug: string; primary_color: string; status: string }

/** Recherche globale (⌘K ou Ctrl K) : toutes les marques, puis les pages et les actions. */
const CommandPalette = ({ open, onClose }: { open: boolean; onClose: () => void }) => {
  const navigate = useNavigate();
  const { user, workspace } = useUser();
  const [brands, setBrands] = useState<Hit[]>([]);

  useEffect(() => {
    if (!open || !workspace?.id) return;
    let live = true;
    supabase
      .from("brand_books")
      .select("id, name, slug, primary_color, status")
      .eq("workspace_id", workspace.id)
      .order("updated_at", { ascending: false })
      .then(({ data }) => { if (live) setBrands(data ?? []); });
    return () => { live = false; };
  }, [open, workspace?.id]);

  const go = (path: string) => { onClose(); navigate(path); };
  const signOut = async () => { await supabase.auth.signOut(); go("/login"); };
  const openTab = (path: string) => { onClose(); window.open(path, "_blank", "noopener"); };

  const item = "min-h-11 cursor-pointer gap-3 rounded-lg px-3 text-sm text-ink data-[selected=true]:bg-inset data-[selected=true]:text-ink";
  const icon = "shrink-0 text-ink-faint";

  return (
    <Dialog open={open && !!user} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="max-w-lg gap-0 sm:top-[12vh] sm:translate-y-0 overflow-hidden rounded-card border-line bg-white p-0">
        <DialogTitle className="sr-only">Rechercher</DialogTitle>
        <DialogDescription className="sr-only">Une marque, une page ou une action</DialogDescription>
        <Command filter={matches} className="bg-white text-ink">
          <CommandInput placeholder="Une marque, une page, une action…" className="h-14 pr-10 text-base" />
          <CommandList className="max-h-[50vh] p-1.5">
            <CommandEmpty className="py-10 text-center text-sm text-ink-soft">Aucun résultat</CommandEmpty>
            {brands.length > 0 && (
              <CommandGroup heading="Marques">
                {brands.map((b) => (
                  <CommandItem key={b.id} value={`${b.name} ${b.slug}`} onSelect={() => go(b.status === "archived" ? `/brand/${b.slug}/settings` : `/brand/${b.slug}`)} className={item}>
                    <span className="h-4 w-4 shrink-0 rounded-sm" style={{ background: b.primary_color }} aria-hidden />
                    <span className="min-w-0 flex-1 truncate">{b.name}</span>
                    {b.status === "archived" && <span className="text-xs text-ink-faint">Archivée</span>}
                  </CommandItem>
                ))}
              </CommandGroup>
            )}
            <CommandGroup heading="Actions">
              <CommandItem onSelect={() => go("/brand/new")} className={item}><Plus size={16} className={icon} aria-hidden /> Nouvelle marque</CommandItem>
              <CommandItem onSelect={signOut} className={item}><LogOut size={16} className={icon} aria-hidden /> Se déconnecter</CommandItem>
            </CommandGroup>
            <CommandGroup heading="Aller à">
              <CommandItem onSelect={() => go("/dashboard")} className={item}><BookOpen size={16} className={icon} aria-hidden /> Mes marques</CommandItem>
              <CommandItem onSelect={() => go("/notifications")} className={item}><Bell size={16} className={icon} aria-hidden /> Notifications</CommandItem>
              <CommandItem value="Paramètres Mon compte" onSelect={() => go("/dashboard?parametres=compte")} className={item}><User size={16} className={icon} aria-hidden /> Mon compte</CommandItem>
              <CommandItem value="Paramètres Mon agence" onSelect={() => go("/dashboard?parametres=agence")} className={item}><Building size={16} className={icon} aria-hidden /> Mon agence</CommandItem>
              <CommandItem value="Paramètres Licences" onSelect={() => go("/dashboard?parametres=licences")} className={item}><Ticket size={16} className={icon} aria-hidden /> Licences</CommandItem>
              <CommandItem value="Paramètres Sécurité mot de passe" onSelect={() => go("/dashboard?parametres=securite")} className={item}><Shield size={16} className={icon} aria-hidden /> Sécurité</CommandItem>
              <CommandItem onSelect={() => openTab("/aide")} className={item}><LifeBuoy size={16} className={icon} aria-hidden /> Centre d'aide</CommandItem>
              <CommandItem onSelect={() => openTab("/documentation")} className={item}><BookText size={16} className={icon} aria-hidden /> Documentation</CommandItem>
            </CommandGroup>
          </CommandList>
        </Command>
      </DialogContent>
    </Dialog>
  );
};

export default CommandPalette;
