import { ArrowRight } from "lucide-react";
import { useBrandNav } from "@/hooks/useBrandNav";
import { BETA_ACCESS_MAILTO, licenceState, RENEW_MAILTO, type Licence } from "@/lib/licence";

const longDate = (d: Date) => d.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });

export function licenceText(licence: Licence | undefined): { text: string; renew: boolean } {
  const l = licenceState(licence);
  if (!l) return { text: "Pas de licence : la marque ne peut pas être publiée.", renew: false };
  const kind = licence!.status === "beta" ? "Accès bêta" : "Licence";
  if (l.state === "cut") return { text: "Échue. Le lien public est hors ligne.", renew: true };
  if (l.state === "grace") return { text: `Échue. Le lien public reste en ligne jusqu'au ${longDate(l.cutoff)}.`, renew: true };
  return { text: `${kind} jusqu'au ${longDate(l.end)}.`, renew: l.state === "soon" };
}

/** Une licence par marque : ce qui est couvert, jusqu'à quand. */
const LicencesTab = ({ workspaceId }: { workspaceId?: string }) => {
  const { brands, licences } = useBrandNav(workspaceId);
  const list = brands.filter((b) => b.status !== "archived");
  return (
    <>
      <p className="text-sm text-ink-soft">Créer et faire valider est gratuit. Une licence d'un an par marque permet de la publier.</p>
      {list.length > 0 && (
        <ul className="mt-5 border-t border-line">
          {list.map((b) => {
            const { text, renew } = licenceText(licences[b.id]);
            return (
              <li key={b.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-line py-3">
                <span className="h-5 w-5 shrink-0 rounded-sm" style={{ background: b.primary_color }} aria-hidden />
                <div className="min-w-0 flex-1 basis-48">
                  <p className="truncate text-sm font-medium text-ink">{b.name}</p>
                  <p className="text-small text-ink-soft">{text}</p>
                </div>
                {renew && <a href={RENEW_MAILTO(b.name)} className="action-link">Renouveler</a>}
              </li>
            );
          })}
        </ul>
      )}
      <div className="mt-4 flex flex-wrap gap-x-6">
        <a href={BETA_ACCESS_MAILTO} className="action-link">Demander l'accès bêta</a>
        <a href="/pricing" target="_blank" rel="noopener" className="action-link">Voir les tarifs <ArrowRight className="h-4 w-4" aria-hidden /></a>
      </div>
    </>
  );
};

export default LicencesTab;
