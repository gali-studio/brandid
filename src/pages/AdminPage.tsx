import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useUser } from "@/hooks/useUser";
import { useIsAdmin } from "@/hooks/useIsAdmin";
import { usePageMeta } from "@/hooks/usePageMeta";
import { cn } from "@/lib/utils";
import { accessState, endBeta, grantBeta, listBrands, recordPayment, type AccessState, type AdminBrand } from "@/lib/admin";
import NotFound from "@/pages/NotFound";

const ACCESS: Record<AccessState, { label: string; dot: string }> = {
  none: { label: "Sans accès", dot: "bg-ink-faint" },
  beta: { label: "Bêta", dot: "bg-success" },
  soon: { label: "Bêta, bientôt terminée", dot: "bg-warning" },
  ended: { label: "Accès terminé", dot: "bg-danger" },
  paid: { label: "Licence payée", dot: "bg-success" },
};
const FILTERS = [
  { id: "all", label: "Toutes", match: () => true },
  { id: "without", label: "Sans accès", match: (s: AccessState) => s === "none" || s === "ended" },
  { id: "with", label: "En bêta", match: (s: AccessState) => s === "beta" || s === "soon" },
  { id: "soon", label: "À prolonger", match: (s: AccessState) => s === "soon" },
] as const;
const STATUS: Record<string, string> = { draft: "Brouillon", published: "Publiée", archived: "Archivée" };
const day = (iso: string) => new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });

const AdminPage = () => {
  usePageMeta({ title: "Accès bêta", robots: "noindex, nofollow" });
  const { user } = useUser();
  const isAdmin = useIsAdmin(user?.id);
  const [brands, setBrands] = useState<AdminBrand[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["id"]>("all");
  const [search, setSearch] = useState("");
  const [granting, setGranting] = useState<AdminBrand | null>(null);
  const [ending, setEnding] = useState<AdminBrand | null>(null);
  const [months, setMonths] = useState(3);
  const [paying, setPaying] = useState<AdminBrand | null>(null);
  const [reference, setReference] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const list = await listBrands();
    setFailed(!list);
    if (list) setBrands(list);
  }, []);

  useEffect(() => {
    if (isAdmin) load();
  }, [isAdmin, load]);

  const shown = useMemo(() => {
    const q = search.trim().toLowerCase();
    const f = FILTERS.find((x) => x.id === filter)!;
    return (brands ?? []).filter(
      (b) => f.match(accessState(b)) && (!q || `${b.name} ${b.workspace_name} ${b.owner_email ?? ""}`.toLowerCase().includes(q)),
    );
  }, [brands, filter, search]);

  if (isAdmin === false) return <NotFound />;
  if (isAdmin === null || (!brands && !failed)) return <p className="py-16 text-center text-sm text-ink-soft">Chargement…</p>;

  const grant = async () => {
    if (!granting) return;
    setBusy(true);
    const res = await grantBeta(granting.brand_book_id, months);
    setBusy(false);
    if (res.error) return void toast.error(res.error);
    toast.success(`${granting.name} peut publier jusqu'au ${day(res.end!)}`);
    setGranting(null);
    load();
  };
  const pay = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!paying) return;
    setBusy(true);
    const res = await recordPayment(paying.brand_book_id, reference);
    setBusy(false);
    if (res.error) return void toast.error(res.error);
    toast.success(`Licence de ${paying.name} active jusqu'au ${day(res.end!)}`);
    setPaying(null);
    load();
  };
  const end = async () => {
    if (!ending) return;
    setBusy(true);
    const ok = await endBeta(ending.brand_book_id);
    setBusy(false);
    if (!ok) return void toast.error("L'accès n'a pas pu être retiré. Réessayez.");
    toast.success(`Accès bêta de ${ending.name} terminé`);
    setEnding(null);
    load();
  };

  return (
    <div className="max-w-5xl pb-10">
      <h1 className="text-2xl font-bold text-ink">Accès bêta</h1>
      <p className="mt-1 text-sm text-ink-soft">
        Accordez à une marque le droit de publier. Le contenu des brand books n'est jamais affiché ici.
      </p>

      <div className="mb-4 mt-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex max-w-full gap-1 overflow-x-auto rounded-full bg-white p-1 md:w-fit">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              aria-pressed={filter === f.id}
              onClick={() => setFilter(f.id)}
              className={cn(
                "min-h-11 shrink-0 whitespace-nowrap rounded-full px-4 text-sm font-medium transition-colors md:min-h-9",
                filter === f.id ? "bg-ink text-white" : "text-ink-soft hover:text-ink",
              )}
            >
              {f.label} ({(brands ?? []).filter((b) => f.match(accessState(b))).length})
            </button>
          ))}
        </div>
        <input
          type="search"
          aria-label="Rechercher une marque, une agence ou un email"
          placeholder="Marque, agence ou email"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="input-pill md:max-w-xs"
        />
      </div>

      {failed && (
        <div className="rounded-xl bg-white border border-line p-6 text-sm text-ink-soft">
          La liste n'a pas pu être chargée. <button type="button" onClick={load} className="font-medium text-brand-ink hover:underline">Réessayer</button>
        </div>
      )}

      <ul className="space-y-2">
        {shown.map((b) => {
          const state = accessState(b);
          const running = state === "beta" || state === "soon";
          return (
            <li key={b.brand_book_id} className="grid gap-4 rounded-xl bg-white border border-line p-4 md:grid-cols-[1.3fr_1fr_auto] md:items-center md:p-5">
              <div className="min-w-0">
                <p className="truncate text-base font-semibold text-ink">{b.name}</p>
                <p className="truncate text-small text-ink-soft">{b.workspace_name}{b.owner_email ? ` · ${b.owner_email}` : ""}</p>
                <p className="mt-1 text-small text-ink-faint">
                  {STATUS[b.status] ?? b.status} · {b.sections_filled} sur {b.sections_total} sections remplies
                </p>
              </div>
              <div>
                <p className="flex items-center gap-2 text-sm font-medium text-ink">
                  <span className={cn("h-2 w-2 rounded-full", ACCESS[state].dot)} aria-hidden /> {ACCESS[state].label}
                </p>
                {b.licence_end && (
                  <p className="mt-0.5 text-small text-ink-soft">{state === "ended" ? "Depuis le" : "Jusqu'au"} {day(b.licence_end)}</p>
                )}
              </div>
              <div className="flex flex-wrap gap-2 md:justify-end">
                <Button variant="outline" size="sm" className="h-11 md:h-9" onClick={() => { setReference(""); setPaying(b); }}>Paiement reçu</Button>
                {state !== "paid" && (
                  <Button variant="outline" size="sm" className="h-11 md:h-9" onClick={() => { setMonths(3); setGranting(b); }}>
                    {running ? "Prolonger" : "Accorder l'accès"}
                  </Button>
                )}
                  {running && (
                    <Button variant="destructive" size="sm" className="h-11 md:h-9" onClick={() => setEnding(b)}>Mettre fin</Button>
                  )}
              </div>
            </li>
          );
        })}
      </ul>
      {brands && shown.length === 0 && (
        <p className="rounded-xl bg-white border border-line px-6 py-12 text-center text-sm text-ink-soft">
          {brands.length === 0 ? "Aucune marque pour l'instant." : "Aucune marque ne correspond à ce filtre."}
        </p>
      )}

      <Dialog open={!!granting} onOpenChange={(o) => !o && setGranting(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Accès bêta pour {granting?.name}</DialogTitle>
            <DialogDescription>L'agence pourra publier cette marque sans payer, à partir d'aujourd'hui.</DialogDescription>
          </DialogHeader>
          <fieldset>
            <legend className="mb-2 text-small font-medium text-ink">Durée à partir d'aujourd'hui</legend>
            <div className="grid grid-cols-4 gap-2">
              {[1, 2, 3, 6].map((m) => (
                <button
                  key={m}
                  type="button"
                  aria-pressed={months === m}
                  onClick={() => setMonths(m)}
                  className={cn(
                    "h-12 rounded-xl border text-sm font-medium transition-colors",
                    months === m ? "border-ink bg-ink text-white" : "border-line-strong text-ink hover:bg-inset",
                  )}
                >
                  {m} mois
                </button>
              ))}
            </div>
            {granting && ["beta", "soon"].includes(accessState(granting)) && (
              <p className="mt-3 text-small text-ink-soft">
                Accès actuel jusqu'au {day(granting.licence_end!)}. Une durée plus courte ne le réduit pas.
              </p>
            )}
          </fieldset>
          <Button onClick={grant} disabled={busy} className="h-12">{busy ? "Enregistrement…" : "Accorder l'accès"}</Button>
        </DialogContent>
      </Dialog>

      <Dialog open={!!paying} onOpenChange={(o) => !o && setPaying(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Paiement reçu pour {paying?.name}</DialogTitle>
            <DialogDescription>
              Pour un client qui a réglé 35 000 F CFA sur facture. La licence est prolongée d'un an à partir de son échéance, ou d'aujourd'hui si elle est passée.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={pay} className="space-y-4">
            <div>
              <label htmlFor="payment-reference" className="mb-1.5 block text-small font-medium text-ink">Numéro de la facture Zoho Books</label>
              <input id="payment-reference" value={reference} onChange={(e) => setReference(e.target.value)} required minLength={3} maxLength={60} placeholder="INV-000123" className="input-pill w-full" />
            </div>
            <Button type="submit" disabled={busy} className="h-12 w-full">{busy ? "Enregistrement…" : "Activer la licence pour un an"}</Button>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={!!ending} onOpenChange={(o) => !o && setEnding(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Mettre fin à l'accès de {ending?.name} ?</DialogTitle>
            <DialogDescription>
              {ending?.status === "published"
                ? "Son lien public cessera de fonctionner tout de suite. Le contenu est conservé."
                : "L'agence ne pourra plus publier cette marque. Le contenu est conservé."}
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button variant="outline" onClick={() => setEnding(null)}>Garder l'accès</Button>
            <Button variant="destructive" onClick={end} disabled={busy}>Mettre fin à l'accès</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminPage;
