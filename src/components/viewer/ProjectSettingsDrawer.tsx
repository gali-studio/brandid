import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Copy, ExternalLink, X } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { renewHref, ensurePublishLicence, fetchLicences, isLicenceError, licenceState, shortDate, toastLicenceRequired } from "@/lib/licence";
import { fetchPublication, savePublication, toDateInput, validateOptions, type PublicationLayout, type PublicationLink } from "@/lib/publication";
import { Switch } from "@/components/ui/switch";
import { track } from "@/lib/analytics";
import MissingSections from "@/components/viewer/MissingSections";

interface ProjectSettingsDrawerProps {
  open: boolean;
  onClose: () => void;
  brandBookId: string;
  brandName: string;
  brandSlug: string;
  currentStatus: string;
  onStatusChange: (status: string) => void;
  chapters: React.ComponentProps<typeof MissingSections>["chapters"];
  onGoToSection: (sectionId: string) => void;
}

const fieldClass =
  "w-full rounded-full bg-muted px-4 py-2.5 text-sm text-foreground outline-none focus:ring-1 focus:ring-primary/40";

const LAYOUTS: { id: PublicationLayout; label: string; hint: string }[] = [
  { id: "document", label: "Document", hint: "Une page à parcourir et à consulter." },
  { id: "planches", label: "Planches", hint: "Une section par écran, pour présenter." },
];

const LayoutThumb = ({ id }: { id: PublicationLayout }) => (
  <svg viewBox="0 0 120 72" className="w-full rounded-lg bg-muted" aria-hidden>
    {id === "document" ? (
      <>
        <rect x="8" y="8" width="24" height="56" rx="3" fill="#fff" />
        <rect x="38" y="8" width="74" height="20" rx="3" fill="#1A1A18" />
        <rect x="38" y="32" width="74" height="15" rx="3" fill="#fff" />
        <rect x="38" y="51" width="74" height="13" rx="3" fill="#fff" />
      </>
    ) : (
      <>
        <rect x="8" y="8" width="20" height="56" rx="3" fill="#1A1A18" />
        <rect x="31" y="8" width="81" height="56" rx="3" fill="#fff" />
        <rect x="38" y="30" width="22" height="7" rx="1.5" fill="#1A1A18" />
        <rect x="68" y="18" width="37" height="36" rx="2.5" fill="#FF5E1F" />
      </>
    )}
  </svg>
);

/** Panneau « Publier » : lien public, protection et expiration. */
const ProjectSettingsDrawer = ({
  open,
  onClose,
  brandBookId,
  brandName,
  brandSlug,
  currentStatus,
  onStatusChange,
  chapters,
  onGoToSection,
}: ProjectSettingsDrawerProps) => {
  const isPublished = currentStatus === "published";
  const [link, setLink] = useState<PublicationLink | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const [saving, setSaving] = useState(false);
  const [licence, setLicence] = useState<ReturnType<typeof licenceState>>(null);
  const [usePassword, setUsePassword] = useState(false);
  const [password, setPassword] = useState("");
  const [expiresOn, setExpiresOn] = useState("");
  const [layout, setLayout] = useState<PublicationLayout>("document");

  const apply = useCallback((next: PublicationLink | null) => {
    setLink(next);
    setUsePassword(!!next?.protected);
    setPassword("");
    setExpiresOn(toDateInput(next?.expiresAt ?? null));
    setLayout(next?.layout ?? "document");
  }, []);

  const load = useCallback(async () => {
    setState("loading");
    try {
      apply(await fetchPublication(brandBookId));
      setState("ready");
    } catch {
      setState("error");
    }
  }, [brandBookId, apply]);

  useEffect(() => {
    if (!open) return;
    load();
    void fetchLicences([brandBookId]).then((r) => setLicence(licenceState(r[brandBookId])));
  }, [open, load, brandBookId]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const publicUrl = link ? `${window.location.origin}/p/${link.token}` : null;
  const expired = !!link?.expiresAt && new Date(link.expiresAt) <= new Date();
  const changed =
    layout !== (link?.layout ?? "document") || usePassword !== !!link?.protected || password !== "" || expiresOn !== toDateInput(link?.expiresAt ?? null);

  const copy = async (url: string, message: string) => {
    try {
      await navigator.clipboard.writeText(url);
      toast.success(message);
    } catch {
      toast.info("Copiez le lien affiché dans le panneau.");
    }
  };

  const save = async () => {
    const options = { usePassword, password, expiresOn, layout };
    const invalid = validateOptions(options, link);
    if (invalid) return void toast.error(invalid);
    setSaving(true);
    try {
      if (!(await ensurePublishLicence(brandBookId, brandSlug))) return;
      const next = await savePublication(brandBookId, options);
      if (!isPublished) {
        const { error } = await supabase
          .from("brand_books")
          .update({ status: "published", share_token: next.token } as any)
          .eq("id", brandBookId);
        if (error) throw error;
        track("brand_book_published", { source: "settings_drawer" });
        const { logChange } = await import("@/lib/changelog");
        await logChange({
          brand_book_id: brandBookId,
          action: "publish",
          entity_type: "brand_book",
          metadata: { scope: "full", password_protected: next.protected, expires_at: next.expiresAt },
        });
        onStatusChange("published");
      }
      apply(next);
      if (isPublished && link) toast.success("Réglages du lien enregistrés");
      else await copy(`${window.location.origin}/p/${next.token}`, isPublished ? "Nouveau lien créé et copié" : "Brand book publié, lien copié");
    } catch (e: any) {
      if (isLicenceError(e)) toastLicenceRequired(brandSlug);
      else toast.error(e?.message ?? "Publication impossible. Réessayez.");
    } finally {
      setSaving(false);
    }
  };

  return createPortal(
    <>
      <div
        className={`fixed inset-0 z-40 bg-foreground/20 transition-opacity duration-200 ${open ? "opacity-100" : "pointer-events-none opacity-0"}`}
        onClick={onClose}
      />
      <aside
        role="dialog"
        aria-label="Publier"
        aria-hidden={!open}
        className={`fixed bottom-0 right-0 top-0 z-50 flex w-[360px] max-w-full flex-col bg-card transition-[transform,visibility] duration-200 ease-out ${
          open ? "visible translate-x-0" : "invisible translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between px-6 pb-2 pt-5">
          <h2 className="text-lg font-bold text-foreground">Publier</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="flex h-11 w-11 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto px-6 pb-6 pt-2">
          {state === "loading" && <div className="h-28 animate-pulse rounded-2xl bg-muted" aria-label="Chargement" />}

          {state === "error" && (
            <div className="rounded-2xl bg-muted p-4 text-sm text-foreground">
              <p>Les réglages du lien n'ont pas pu être chargés.</p>
              <button type="button" onClick={load} className="mt-2 font-semibold text-brand-ink hover:underline">Réessayer</button>
            </div>
          )}

          {state === "ready" && (
            <>
              <MissingSections active={open} chapters={chapters} onGoTo={(id) => { onClose(); onGoToSection(id); }} />
              {isPublished && licence && licence.state !== "ok" && (
                <section role="status" className="rounded-2xl border border-line bg-white p-4">
                  <p className={`text-sm font-semibold ${licence.state === "cut" ? "text-danger" : "text-warning"}`}>
                    {licence.state === "cut" ? "Le lien public est coupé" : licence.state === "grace" ? `Licence échue depuis le ${shortDate(licence.end)}` : `Licence valable jusqu'au ${shortDate(licence.end)}`}
                  </p>
                  <p className="mt-1 text-small text-ink-soft">
                    {licence.state === "cut"
                      ? "Vos lecteurs voient une page d'expiration avec le nom de votre agence et son email de contact, s'il est renseigné. Le contenu est conservé."
                      : `Sans renouvellement, le lien sera coupé le ${shortDate(licence.cutoff)}. Vos lecteurs ne voient aucun avertissement d'ici là.`}
                  </p>
                  <a href={renewHref({ name: brandName, slug: brandSlug })} className="action-link mt-1">Renouveler la licence</a>
                </section>
              )}
              {isPublished && publicUrl ? (
                <section className="space-y-3 rounded-2xl bg-muted p-4">
                  <p className="text-sm font-semibold text-foreground">{licence?.state === "cut" ? "Hors ligne" : expired ? "Lien expiré" : "En ligne"}</p>
                  <p className="text-xs text-muted-foreground">
                    {licence?.state === "cut"
                      ? "Le même lien fonctionnera à nouveau après le renouvellement."
                      : expired
                      ? "Vos lecteurs ne voient plus ce brand book. Choisissez une nouvelle date ci-dessous."
                      : "Vos modifications sont visibles tout de suite. Le lien ne change pas."}
                  </p>
                  <p className="select-all break-all font-mono text-xs text-foreground">{publicUrl}</p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => copy(publicUrl, "Lien copié")}
                      className="flex min-h-11 items-center gap-1.5 rounded-full border border-line bg-card px-4 py-2 text-xs font-semibold text-foreground hover:opacity-85"
                    >
                      <Copy className="h-3.5 w-3.5" aria-hidden /> Copier le lien
                    </button>
                    <a
                      href={publicUrl}
                      target="_blank"
                      rel="noopener"
                      className="flex min-h-11 items-center gap-1.5 rounded-full border border-line bg-card px-4 py-2 text-xs font-semibold text-foreground hover:opacity-85"
                    >
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden /> Ouvrir
                    </a>
                  </div>
                </section>
              ) : (
                <p className="text-sm text-muted-foreground">
                  La publication crée un lien que vous envoyez à votre client et à ses prestataires. Aucun compte n'est
                  nécessaire pour le consulter.
                </p>
              )}

              <fieldset className="space-y-3">
                <legend className="text-sm font-semibold text-foreground">Présentation du brand book</legend>
                <div className="grid grid-cols-2 gap-2">
                  {LAYOUTS.map((l) => (
                    <label
                      key={l.id}
                      className={`cursor-pointer rounded-2xl border-2 p-3 focus-within:ring-2 focus-within:ring-ink ${layout === l.id ? "border-ink" : "border-line hover:border-line-strong"}`}
                    >
                      <input type="radio" name="publish-layout" value={l.id} checked={layout === l.id} onChange={() => setLayout(l.id)} className="sr-only" />
                      <LayoutThumb id={l.id} />
                      <span className="mt-2.5 block text-sm font-semibold text-foreground">{l.label}</span>
                      <span className="mt-0.5 block text-xs text-muted-foreground">{l.hint}</span>
                    </label>
                  ))}
                </div>
                {isPublished && publicUrl && !expired && layout !== link?.layout && (
                  <a href={`${publicUrl}?rendu=${layout}`} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center gap-1.5 text-small font-medium text-brand-ink hover:underline">
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden /> Voir ce rendu avant d'enregistrer
                  </a>
                )}
              </fieldset>

              <section className="space-y-4">
                <h3 className="text-sm font-semibold text-foreground">Accès au lien</h3>
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-4">
                    <label htmlFor="publish-protect" className="text-sm text-foreground">Protéger par mot de passe</label>
                    <Switch id="publish-protect" checked={usePassword} onCheckedChange={setUsePassword} />
                  </div>
                  {usePassword && (
                    <input
                      type="password"
                      autoComplete="new-password"
                      aria-label="Mot de passe du lien"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={link?.protected ? "Laisser vide pour garder l'actuel" : "Mot de passe du lien"}
                      className={fieldClass}
                    />
                  )}
                </div>
                <div className="space-y-2">
                  <label htmlFor="publish-expiry" className="block text-sm text-foreground">Expiration du lien (facultatif)</label>
                  <input
                    id="publish-expiry"
                    type="date"
                    value={expiresOn}
                    onChange={(e) => setExpiresOn(e.target.value)}
                    className={fieldClass}
                  />
                  <p className="text-xs text-muted-foreground">Le lien cesse de fonctionner à la fin de ce jour.</p>
                </div>
              </section>

              <button
                type="button"
                onClick={save}
                disabled={saving || (isPublished && !!link && !changed)}
                className="w-full rounded-full bg-primary py-3 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {saving ? "Enregistrement…" : !isPublished ? "Publier" : link ? "Enregistrer les réglages" : "Créer un nouveau lien"}
              </button>
            </>
          )}
        </div>
      </aside>
    </>,
    document.body,
  );
};

export default ProjectSettingsDrawer;
