import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useUser } from "@/hooks/useUser";
import { useIsAdmin } from "@/hooks/useIsAdmin";
import { usePageMeta } from "@/hooks/usePageMeta";
import { cn } from "@/lib/utils";
import { accessState, assignPackSeat, cancelActivation, lastActivation, type Activation, endBeta, grantBeta, listBrands, listOpenPacks, OFFERS, recordPayment, type AccessState, type AdminBrand, type Offer, type OpenPack } from "@/lib/admin";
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

const fcfa = (n: number) => `${n.toLocaleString("fr-FR")} F CFA`;
const offerLabel = (id: Offer) => OFFERS.find((o) => o.id === id)?.label ?? id;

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
  const [offer, setOffer] = useState<Offer>("unit");
  const [chosen, setChosen] = useState<string[]>([]);
  const [premiumSeats, setPremiumSeats] = useState("");
  const [premiumAmount, setPremiumAmount] = useState("");
  const [packs, setPacks] = useState<OpenPack[]>([]);
  const [assigning, setAssigning] = useState<{ brand: AdminBrand; pack: OpenPack } | null>(null);
  const [cancelling, setCancelling] = useState<{ brand: AdminBrand; activation: Activation } | null>(null);
  const [reason, setReason] = useState("");
  const [release, setRelease] = useState(false);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const [list, open] = await Promise.all([listBrands(), listOpenPacks()]);
    setPacks(open);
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

  const picked = OFFERS.find((o) => o.id === offer)!;
  const seats = picked.seats ?? Number(premiumSeats);
  const amount = picked.amount ?? Number(premiumAmount);
  // Une facture ne sert que les marques d'une même agence.
  const siblings = paying ? (brands ?? []).filter((b) => b.workspace_id === paying.workspace_id) : [];
  const tooMany = picked.seats !== null && chosen.length > picked.seats;

  const startPaying = (b: AdminBrand) => {
    setReference("");
    setOffer("unit");
    setChosen([b.brand_book_id]);
    setPremiumSeats("");
    setPremiumAmount("");
    setPaying(b);
  };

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
    const res = await recordPayment({
      offer,
      reference,
      brandIds: chosen,
      ...(offer === "premium" ? { seats, amount } : {}),
    });
    setBusy(false);
    if (res.error) return void toast.error(res.error);
    const done = chosen.length > 1 ? `${chosen.length} licences actives` : `Licence de ${paying.name} active jusqu'au ${day(res.end!)}`;
    toast.success(res.remaining ? `${done}. ${res.remaining} à attribuer dans l'année.` : done);
    setPaying(null);
    load();
  };
  const assign = async () => {
    if (!assigning) return;
    setBusy(true);
    const res = await assignPackSeat(assigning.pack.payment_id, assigning.brand.brand_book_id);
    setBusy(false);
    if (res.error) return void toast.error(res.error);
    toast.success(`Licence de ${assigning.brand.name} active jusqu'au ${day(res.end!)}`);
    setAssigning(null);
    load();
  };
  const startCancelling = async (brand: AdminBrand) => {
    const activation = await lastActivation(brand.brand_book_id);
    if (!activation) return void toast.error("Aucun paiement à annuler pour cette marque.");
    setReason("");
    setRelease(false);
    setCancelling({ brand, activation });
  };

  const cancel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cancelling) return;
    setBusy(true);
    const res = await cancelActivation(cancelling.brand.brand_book_id, reason, release);
    setBusy(false);
    if (res.error) return void toast.error(res.error);
    const name = cancelling.brand.name;
    toast.success(res.cut ? `Activation annulée. ${name} n'a plus de licence.` : `Activation annulée. ${name} reste active jusqu'au ${day(res.end!)}.`);
    setCancelling(null);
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
          const pack = packs.find((p) => p.workspace_id === b.workspace_id && !p.brand_book_ids.includes(b.brand_book_id));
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
                <Button variant="outline" size="sm" className="h-11 md:h-9" onClick={() => startPaying(b)}>Paiement reçu</Button>
                {state === "paid" && (
                  <Button variant="ghost" size="sm" className="h-11 md:h-9" onClick={() => startCancelling(b)}>Annuler l'activation</Button>
                )}
                {pack && (
                  <Button variant="outline" size="sm" className="h-11 md:h-9" onClick={() => setAssigning({ brand: b, pack })}>
                    {pack.offer === "unit" ? "Licence à attribuer" : "Licence du pack"} ({pack.remaining})
                  </Button>
                )}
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
        <DialogContent className="max-h-[90dvh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Paiement reçu de {paying?.workspace_name}</DialogTitle>
            <DialogDescription>
              Pour une facture réglée. Chaque marque choisie est prolongée d'un an à partir de son échéance, ou d'aujourd'hui si elle est passée.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={pay} className="space-y-4">
            <fieldset>
              <legend className="mb-2 text-small font-medium text-ink">Offre</legend>
              <div className="grid grid-cols-2 gap-2">
                {OFFERS.map((o) => (
                  <button
                    key={o.id}
                    type="button"
                    aria-pressed={offer === o.id}
                    onClick={() => setOffer(o.id)}
                    className={cn(
                      "min-h-14 rounded-xl border px-3 py-2 text-left text-sm font-medium transition-colors",
                      offer === o.id ? "border-ink bg-ink text-white" : "border-line-strong text-ink hover:bg-inset",
                    )}
                  >
                    {o.label}
                    <span className="block text-xs font-normal">
                      {o.amount ? `${o.seats} marque${o.seats > 1 ? "s" : ""} · ${fcfa(o.amount)}` : "Plus de 15, sur devis"}
                    </span>
                  </button>
                ))}
              </div>
            </fieldset>

            {offer === "premium" && (
              <div className="grid grid-cols-2 gap-2">
                <label className="text-small font-medium text-ink">
                  Nombre de licences
                  <input type="number" required min={16} max={500} value={premiumSeats} onChange={(e) => setPremiumSeats(e.target.value)} className="input-pill mt-1.5 w-full" />
                </label>
                <label className="text-small font-medium text-ink">
                  Montant en F CFA
                  <input type="number" required min={1} value={premiumAmount} onChange={(e) => setPremiumAmount(e.target.value)} className="input-pill mt-1.5 w-full" />
                </label>
              </div>
            )}

            <fieldset>
              <legend className="mb-1 text-small font-medium text-ink">Marques à activer maintenant</legend>
              <div className="max-h-48 overflow-y-auto">
                {siblings.map((b) => (
                  <label key={b.brand_book_id} className="flex min-h-11 items-center gap-3 text-sm text-ink">
                    <input
                      type="checkbox"
                      className="h-4 w-4"
                      checked={chosen.includes(b.brand_book_id)}
                      onChange={(e) => setChosen((ids) => (e.target.checked ? [...ids, b.brand_book_id] : ids.filter((id) => id !== b.brand_book_id)))}
                    />
                    <span className="min-w-0 flex-1 truncate">{b.name}</span>
                  </label>
                ))}
              </div>
              <p className={cn("mt-1 text-small", tooMany ? "text-danger" : "text-ink-soft")} aria-live="polite">
                {picked.seats === null
                  ? `${chosen.length} choisie${chosen.length > 1 ? "s" : ""}`
                  : tooMany
                    ? `${offerLabel(offer)} : ${picked.seats} marque${picked.seats > 1 ? "s" : ""} au plus.`
                    : `${chosen.length} sur ${picked.seats}${picked.seats > chosen.length ? `, ${picked.seats - chosen.length} à attribuer plus tard` : ""}`}
              </p>
            </fieldset>

            <div>
              <label htmlFor="payment-reference" className="mb-1.5 block text-small font-medium text-ink">Numéro de la facture Zoho Books</label>
              <input id="payment-reference" value={reference} onChange={(e) => setReference(e.target.value)} required minLength={3} maxLength={60} placeholder="INV-000123" className="input-pill w-full" />
            </div>
            <Button type="submit" disabled={busy || chosen.length === 0 || tooMany} className="h-12 w-full">
              {busy ? "Enregistrement…" : amount > 0 ? `Enregistrer ${fcfa(amount)}` : "Enregistrer le paiement"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={!!assigning} onOpenChange={(o) => !o && setAssigning(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Attribuer une licence à {assigning?.brand.name} ?</DialogTitle>
            <DialogDescription>
              {assigning && `${offerLabel(assigning.pack.offer)}, facture ${assigning.pack.reference} : ${assigning.pack.remaining} à attribuer avant le ${day(assigning.pack.deadline)}. La marque est prolongée d'un an.`}
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button variant="outline" onClick={() => setAssigning(null)}>Annuler</Button>
            <Button onClick={assign} disabled={busy}>Attribuer la licence</Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={!!cancelling} onOpenChange={(o) => !o && setCancelling(null)}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Annuler l'activation de {cancelling?.brand.name} ?</DialogTitle>
            <DialogDescription>
              {cancelling &&
                `${cancelling.activation.reference ? `Facture ${cancelling.activation.reference}` : "Paiement en ligne"}, ${fcfa(cancelling.activation.amount_xof)}, activée le ${day(cancelling.activation.activated_at)}. `}
              L'année accordée est retirée. S'il ne reste pas de temps, la page publiée est coupée tout de suite. Le paiement reste enregistré et aucun remboursement n'est fait.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={cancel} className="space-y-4">
            <div>
              <label htmlFor="cancel-reason" className="mb-1.5 block text-small font-medium text-ink">Motif</label>
              <textarea
                id="cancel-reason"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                required
                minLength={3}
                maxLength={200}
                rows={3}
                placeholder="Mauvaise marque, paiement remboursé…"
                className="input-pill h-auto w-full rounded-xl py-3"
              />
            </div>
            {cancelling?.activation.provider === "manual" && (
              <label className="flex min-h-11 items-center gap-3 text-sm text-ink">
                <input type="checkbox" className="h-4 w-4" checked={release} onChange={(e) => setRelease(e.target.checked)} />
                <span>Rendre la licence à la facture, pour une autre marque</span>
              </label>
            )}
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button type="button" variant="outline" onClick={() => setCancelling(null)}>Garder la licence</Button>
              <Button type="submit" variant="destructive" disabled={busy}>Annuler l'activation</Button>
            </div>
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
