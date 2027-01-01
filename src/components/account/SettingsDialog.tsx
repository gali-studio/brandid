import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";
import { useUser } from "@/hooks/useUser";
import { ACCOUNT_CHANGED, SETTINGS_PARAM, SETTINGS_TABS, settingsHref, toSettingsTab, type SettingsTab } from "@/lib/settings";
import LicencesTab from "./LicencesTab";
import SettingsField from "./SettingsField";
import PhoneInput from "./PhoneInput";
import DangerZone from "./DangerZone";
import Flag from "@/components/ui/Flag";
import { dialCountry, parsePhone } from "@/lib/phone";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const failed = (message: string) => { toast.error(message); return false; };
const saved = (message: string) => { toast.success(message); window.dispatchEvent(new Event(ACCOUNT_CHANGED)); return true; };

const PhoneValue = ({ phone }: { phone: string }) => {
  const { code, local } = parsePhone(phone);
  const country = dialCountry(code);
  return (
    <span className="inline-flex items-center gap-2">
      {country && <Flag code={code} />}
      {country ? `${country.dial} ${local}` : phone}
    </span>
  );
};

/** Paramètres du compte, ouverts par-dessus la page en cours : on règle, on ferme, on est au même endroit. */
const SettingsDialog = () => {
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const { user, workspace } = useUser();
  const tab = toSettingsTab(new URLSearchParams(search).get(SETTINGS_PARAM));
  const show = (next: SettingsTab | null) => navigate(settingsHref(pathname, search, next), { replace: true });

  const name = (user?.user_metadata?.full_name as string) ?? "";
  const phone = (user?.user_metadata?.phone as string) ?? "";

  const saveName = async (full_name: string) => {
    if (!full_name) return failed("Indiquez votre nom.");
    const { error } = await supabase.auth.updateUser({ data: { full_name } });
    if (error) return failed("Nom non enregistré. Réessayez.");
    await supabase.from("profiles").update({ full_name }).eq("id", user!.id);
    return saved("Nom mis à jour");
  };
  const savePhone = async (next: string) => {
    const { error } = await supabase.auth.updateUser({ data: { phone: next } });
    return error ? failed("Téléphone non enregistré. Réessayez.") : saved("Téléphone mis à jour");
  };
  const saveEmail = async (email: string) => {
    if (!EMAIL.test(email)) return failed("L'adresse email n'est pas valide.");
    const { error } = await supabase.auth.updateUser({ email });
    return error ? failed(error.message) : saved("Confirmez le changement avec le lien reçu par email");
  };
  const saveWorkspace = async (patch: { name?: string; contact_email?: string | null }, message: string) => {
    if (!workspace) return failed("Espace de travail introuvable. Rechargez la page.");
    const { error } = await supabase.from("workspaces").update(patch).eq("id", workspace.id);
    return error ? failed("Modification non enregistrée. Réessayez.") : saved(message);
  };
  const savePassword = async (password: string) => {
    if (password.length < 8) return failed("Le mot de passe doit faire au moins 8 caractères.");
    const { error } = await supabase.auth.updateUser({ password });
    return error ? failed(error.message) : saved("Mot de passe mis à jour");
  };
  const signOutEverywhere = async () => {
    await supabase.auth.signOut({ scope: "global" });
    navigate("/login");
  };

  return (
    <Dialog open={tab !== null && !!user} onOpenChange={(open) => !open && show(null)}>
      <DialogContent
        // Le focus entre dans la fenêtre sans surligner un onglet au hasard.
        onOpenAutoFocus={(e) => { e.preventDefault(); (e.currentTarget as HTMLElement).focus(); }}
        // Échap annule d'abord la saisie en cours.
        onEscapeKeyDown={(e) => { if (e.target instanceof HTMLInputElement) e.preventDefault(); }}
        className="block outline-none h-[90dvh] gap-0 overflow-hidden p-0 sm:h-[min(640px,85dvh)] sm:max-w-2xl"
      >
        <DialogTitle className="sr-only">Paramètres</DialogTitle>
        <DialogDescription className="sr-only">Compte, agence, licences et sécurité</DialogDescription>
        <Tabs value={tab ?? "compte"} onValueChange={(v) => show(v as SettingsTab)} className="flex h-full flex-col">
          <TabsList className="h-auto shrink-0 justify-start gap-1 overflow-x-auto rounded-none border-b border-line bg-white py-2 pl-3 pr-16 text-ink-soft">
            {SETTINGS_TABS.map((t) => (
              <TabsTrigger key={t.id} value={t.id} className="min-h-11 rounded-lg px-3 text-sm font-medium data-[state=active]:bg-inset data-[state=active]:font-semibold data-[state=active]:text-ink data-[state=active]:shadow-none md:min-h-9">{t.label}</TabsTrigger>
            ))}
          </TabsList>
          <div className="min-h-0 flex-1 overflow-y-auto px-5 py-6 sm:px-10 sm:py-8">
            <TabsContent value="compte" className="mt-0">
              <SettingsField title="Nom" value={name || "Non renseigné"} initial={name} action="Changer le nom" autoComplete="name" onSave={saveName} />
              <SettingsField title="Adresse email" value={user?.email} type="email" action="Changer l'adresse email" autoComplete="email" placeholder="nouvelle@adresse.com" hint="Le changement prend effet après confirmation par email." onSave={saveEmail} />
              <SettingsField title="Téléphone" value={phone ? <PhoneValue phone={phone} /> : "Non renseigné"} initial={phone} action={phone ? "Changer le numéro" : "Ajouter un numéro"} onSave={savePhone}
                control={(field) => <PhoneInput {...field} />} />
            </TabsContent>
            <TabsContent value="agence" className="mt-0">
              <SettingsField title="Nom de l'agence ou du studio" value={workspace?.name} initial={workspace?.name} action="Changer le nom" autoComplete="organization"
                onSave={async (v) => (v ? saveWorkspace({ name: v }, "Nom de l'agence mis à jour") : failed("Indiquez le nom de l'agence."))} />
              <SettingsField title="Email de contact pour vos clients" value={workspace?.contact_email || "Non renseigné"} initial={workspace?.contact_email ?? ""} type="email" action={workspace?.contact_email ? "Changer l'email" : "Ajouter un email"} placeholder="contact@votre-agence.com"
                hint="Affiché publiquement, avec le nom de l'agence, si la licence d'une marque expire."
                onSave={async (v) => (v && !EMAIL.test(v) ? failed("L'email de contact n'est pas valide.") : saveWorkspace({ contact_email: v || null }, "Email de contact mis à jour"))} />
            </TabsContent>
            <TabsContent value="licences" className="mt-0"><LicencesTab workspaceId={workspace?.id} /></TabsContent>
            <TabsContent value="securite" className="mt-0">
              <SettingsField title="Mot de passe" value="••••••••" type="password" action="Changer le mot de passe" autoComplete="new-password" placeholder="Minimum 8 caractères" onSave={savePassword} />
              <section className="py-5">
                <h3 className="text-body font-semibold text-ink">Appareils connectés</h3>
                <p className="mt-1.5 text-sm text-ink-soft">Ferme votre session sur tous les appareils, y compris celui-ci.</p>
                <button type="button" onClick={signOutEverywhere} className="mt-1 inline-flex min-h-11 items-center text-sm font-medium text-danger hover:underline md:min-h-8">Se déconnecter partout</button>
              </section>
              <DangerZone workspaceName={workspace?.name} />
            </TabsContent>
          </div>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
};

export default SettingsDialog;
