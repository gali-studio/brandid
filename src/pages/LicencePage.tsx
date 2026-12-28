import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, Check, CircleAlert, Clock } from "lucide-react";
import Logo from "@/components/brand/Logo";
import { Button } from "@/components/ui/button";
import { FEATURES } from "@/config/features";
import { useIsAdmin } from "@/hooks/useIsAdmin";
import { usePageMeta } from "@/hooks/usePageMeta";
import { useUser } from "@/hooks/useUser";
import { supabase } from "@/integrations/supabase/client";
import { fetchLicences, licenceState } from "@/lib/licence";
import { formatXof, invoiceMailto, LICENCE_PRICE, licencePath, METHODS, paymentStatus, startPayment, type Method, type PaymentStatus } from "@/lib/payment";
import NotFound from "@/pages/NotFound";

const POLL_MS = 4_000;
const POLL_MAX = 45; // environ 3 minutes, puis on rend la main

interface Brand { id: string; name: string; slug: string; status: string }

const longDate = (d: Date) => d.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });

const Result = ({ brand, paymentId }: { brand: Brand; paymentId: string }) => {
  const [status, setStatus] = useState<PaymentStatus | "slow">("pending");
  const [reason, setReason] = useState<string | null>(null);
  const [end, setEnd] = useState<Date | null>(null);
  const [round, setRound] = useState(0);

  useEffect(() => {
    let stop = false;
    let timer: ReturnType<typeof setTimeout>;
    const check = async (n: number) => {
      const res = await paymentStatus(paymentId);
      if (stop) return;
      if (res.status === "pending") {
        if (n >= POLL_MAX) return setStatus("slow");
        timer = setTimeout(() => check(n + 1), POLL_MS);
        return;
      }
      if (res.status === "accepted") {
        const l = licenceState((await fetchLicences([brand.id]))[brand.id]);
        if (stop) return;
        setEnd(l?.end ?? null);
      }
      setReason(res.reason ?? null);
      setStatus(res.status);
    };
    setStatus("pending");
    check(1);
    return () => {
      stop = true;
      clearTimeout(timer);
    };
  }, [paymentId, brand.id, round]);

  const view = {
    pending: { icon: Clock, tone: "bg-inset text-ink", title: "Nous vérifions votre paiement", text: "Validez-le sur votre téléphone si ce n'est pas fait. Cette page se met à jour toute seule." },
    slow: { icon: Clock, tone: "bg-warning-soft text-warning", title: "La confirmation prend plus de temps que prévu", text: "Si vous avez été débité, ne payez pas une seconde fois : la licence s'activera dès que l'opérateur aura confirmé. Vous pouvez fermer cette page." },
    accepted: { icon: Check, tone: "bg-success-soft text-success", title: "Paiement reçu", text: `La licence de ${brand.name} est active${end ? ` jusqu'au ${longDate(end)}` : ""}.` },
    refused: {
      icon: CircleAlert,
      tone: "bg-danger-soft text-danger",
      title: "Le paiement n'a pas abouti",
      text: reason === "EXPIRED" || reason === "ABANDONED" ? "La demande a expiré avant votre validation." : "Votre opérateur ne l'a pas accepté. Vérifiez votre solde ou choisissez un autre moyen de paiement.",
    },
    unknown: { icon: CircleAlert, tone: "bg-danger-soft text-danger", title: "Paiement introuvable", text: "Ce paiement n'est pas rattaché à votre compte. Écrivez à contact@brandid.online si vous avez été débité." },
  }[status];

  return (
    <section aria-live="polite" className="rounded-card border border-line bg-white p-6 text-center sm:p-10">
      <span className={`mx-auto flex h-12 w-12 items-center justify-center rounded-full ${view.tone}`}><view.icon className="h-5 w-5" aria-hidden /></span>
      <h1 className="mt-5 text-heading font-bold text-ink">{view.title}</h1>
      <p className="mx-auto mt-2 max-w-md text-base text-ink-soft">{view.text}</p>
      <div className="mt-6 flex justify-center">
        {status === "accepted" && (
          <Button asChild className="h-12 px-6 text-base font-bold">
            <Link to={`/brand/${brand.slug}${brand.status === "published" ? "" : "?publier=1"}`}>{brand.status === "published" ? "Ouvrir la marque" : "Publier le brand book"}</Link>
          </Button>
        )}
        {status === "refused" && <Button asChild variant="black" className="h-12 px-6"><Link to={licencePath(brand.slug)}>Réessayer</Link></Button>}
        {status === "slow" && <Button variant="outline" className="h-12 px-6" onClick={() => setRound((r) => r + 1)}>Vérifier à nouveau</Button>}
      </div>
    </section>
  );
};

const Checkout = ({ brand }: { brand: Brand }) => {
  const [method, setMethod] = useState<Method | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const pay = async () => {
    if (!method) return setError("Choisissez un moyen de paiement.");
    setBusy(true);
    setError(null);
    const res = await startPayment(brand.id, method);
    if (res.url) return window.location.assign(res.url);
    setBusy(false);
    setError(res.error ?? null);
  };

  return (
    <>
      <h1 className="text-heading font-bold text-ink sm:text-object">Licence de {brand.name}</h1>
      <p className="mt-2 text-base text-ink-soft">Un an de publication pour cette marque, sans prélèvement automatique.</p>

      <div className="cells mt-8 grid-cols-1">
        <section className="p-6 sm:p-8">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-base font-semibold text-ink">Licence annuelle, 1 marque</h2>
            <p className="text-heading font-bold text-ink">{formatXof(LICENCE_PRICE)}</p>
          </div>
          <ul className="mt-4 space-y-2 text-sm text-ink-soft">
            {["Lien public stable, avec mot de passe si vous le souhaitez", "Mises à jour illimitées pendant un an", "Prix tout compris, rien à ajouter"].map((t) => (
              <li key={t} className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden /> {t}</li>
            ))}
          </ul>
        </section>

        <section className="p-6 sm:p-8">
          <fieldset>
            <legend className="text-base font-semibold text-ink">Payer avec</legend>
            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {METHODS.map((m) => (
                <label key={m.id} className={`flex min-h-14 cursor-pointer items-center rounded-xl border-2 px-4 text-sm font-semibold text-ink focus-within:ring-2 focus-within:ring-ink ${method === m.id ? "border-ink bg-inset" : "border-line hover:border-line-strong"}`}>
                  <input type="radio" name="moyen" value={m.id} checked={method === m.id} onChange={() => { setMethod(m.id); setError(null); }} className="sr-only" />
                  {m.label}
                </label>
              ))}
            </div>
          </fieldset>
          {error && <p role="alert" className="mt-4 text-sm font-medium text-danger">{error}</p>}
          <Button onClick={pay} disabled={busy} className="mt-6 h-12 w-full text-base font-bold">
            {busy ? "Ouverture du paiement…" : `Payer ${formatXof(LICENCE_PRICE)}`}
          </Button>
          <p className="mt-3 text-small text-ink-soft">Vous validez sur la page sécurisée de Jèko, puis vous revenez ici. BrandID ne voit jamais votre code.</p>
        </section>

        <section className="p-6 sm:p-8">
          <h2 className="text-base font-semibold text-ink">Vous payez depuis un autre pays que la Côte d'Ivoire ?</h2>
          <p className="mt-1 text-sm text-ink-soft">Nous vous envoyons une facture et activons la licence à réception du paiement.</p>
          <a href={invoiceMailto(brand.name)} className="action-link mt-1">Demander une facture</a>
        </section>
      </div>
    </>
  );
};

/** Paiement d'une licence. Tant que FEATURES.payment est faux, seuls les administrateurs y accèdent, pour les essais. */
const LicencePage = () => {
  const { slug } = useParams();
  const [params] = useSearchParams();
  const { user, loading } = useUser();
  const isAdmin = useIsAdmin(user?.id);
  const [brand, setBrand] = useState<Brand | null | undefined>(undefined);
  const paymentId = params.get("paiement");
  usePageMeta({ title: "Licence de publication", robots: "noindex, nofollow" });

  useEffect(() => {
    if (!user) return;
    supabase.from("brand_books").select("id, name, slug, status").eq("slug", slug ?? "").maybeSingle().then(({ data }) => setBrand((data as Brand) ?? null));
  }, [slug, user]);

  if (loading || brand === undefined || (!FEATURES.payment && isAdmin === null)) return <p className="py-24 text-center text-sm text-ink-soft">Chargement…</p>;
  if (!brand || (!FEATURES.payment && !isAdmin)) return <NotFound />;

  return (
    <div className="min-h-screen bg-page">
      <header className="flex h-16 items-center justify-between border-b border-line px-4 sm:px-8">
        <Link to={`/brand/${brand.slug}`} className="flex min-h-11 items-center gap-2 text-sm font-medium text-ink-soft hover:text-ink">
          <ArrowLeft className="h-4 w-4" aria-hidden /> Retour à la marque
        </Link>
        <Logo size="sm" />
      </header>
      <main className="mx-auto max-w-2xl px-4 py-10 sm:py-14">
        {!FEATURES.payment && <p className="mb-6 rounded-xl bg-warning-soft px-4 py-3 text-sm text-warning">Page d'essai, visible des administrateurs. En mode test, Jèko encaisse 100 F CFA et la licence dure un jour.</p>}
        {paymentId ? <Result key={paymentId} brand={brand} paymentId={paymentId} /> : <Checkout brand={brand} />}
      </main>
    </div>
  );
};

export default LicencePage;
