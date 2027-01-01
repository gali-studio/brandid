import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

const longDate = (iso: string) => new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });

/** Supprimer le compte : le nom de l'espace de travail à recopier, 30 jours pour revenir sur sa décision. */
const DangerZone = ({ workspaceName }: { workspaceName?: string }) => {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState("");
  const [busy, setBusy] = useState(false);
  const matches = !!workspaceName && typed.trim() === workspaceName.trim();

  const request = async () => {
    setBusy(true);
    const { data, error } = await supabase.rpc("request_account_deletion", { p_workspace_name: typed });
    setBusy(false);
    if (error) { toast.error("Suppression non programmée. Réessayez ou écrivez-nous."); return; }
    await supabase.auth.signOut({ scope: "global" });
    toast.success(`Compte supprimé le ${longDate(data)}. Reconnectez-vous avant cette date pour annuler.`, { duration: 15000 });
    navigate("/login");
  };

  return (
    <section className="mt-6 rounded-card border border-danger/40 p-5" aria-labelledby="zone-dangereuse">
      <h3 id="zone-dangereuse" className="text-body font-semibold text-danger">Zone dangereuse</h3>
      <p className="mt-1.5 text-sm text-ink-soft">
        Supprimer le compte efface vos marques, leurs fichiers et leurs liens publics, 30 jours après la demande. Vous reconnecter avant ce terme annule la suppression.
      </p>
      {!open ? (
        <button type="button" onClick={() => setOpen(true)} className="mt-2 inline-flex min-h-11 items-center text-sm font-semibold text-danger hover:underline">
          Supprimer le compte
        </button>
      ) : (
        <form className="mt-4 space-y-3" onSubmit={(e) => { e.preventDefault(); if (matches && !busy) request(); }}>
          <label htmlFor="confirmer-suppression" className="block text-sm text-ink">
            Pour confirmer, saisissez le nom de votre espace de travail : <strong>{workspaceName}</strong>
          </label>
          <input
            id="confirmer-suppression"
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            autoComplete="off"
            className="min-h-11 w-full rounded-lg border border-line bg-white px-3 text-base text-ink outline-none focus:border-danger"
          />
          <div className="flex flex-wrap gap-2">
            <button type="submit" disabled={!matches || busy} className="inline-flex min-h-11 items-center rounded-full border border-danger px-5 text-sm font-semibold text-danger hover:bg-danger-soft disabled:cursor-not-allowed disabled:opacity-50">
              {busy ? "Programmation…" : "Programmer la suppression"}
            </button>
            <button type="button" onClick={() => { setOpen(false); setTyped(""); }} className="btn-ghost">Garder mon compte</button>
          </div>
        </form>
      )}
    </section>
  );
};

export default DangerZone;
