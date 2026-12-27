import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { ensurePublishLicence, isLicenceError, toastLicenceRequired } from "@/lib/licence";
import { useUser } from "@/hooks/useUser";
import TagInput from "@/components/ui/TagInput";
import { track } from "@/lib/analytics";

// ─── Types ────────────────────────────────────────────────────
interface ProjectSettingsDrawerProps {
  open: boolean;
  onClose: () => void;
  brandBookId: string;
  slug: string;
  shareToken: string | null;
  currentStatus: string;
  onStatusChange: (status: string) => void;
  initialTags?: string[];
}

// ─── Plan ranking ────────────────────────────────────────────
const PLAN_RANK: Record<string, number> = {
  starter: 0,
  free: 0,
  pro: 1,
  studio: 2,
  bespoke: 2,
};

// ─── Material Symbols loader ─────────────────────────────────
let symbolsLoaded = false;
function ensureMaterialSymbols() {
  if (symbolsLoaded || typeof document === "undefined") return;
  const id = "material-symbols-rounded-link";
  if (!document.getElementById(id)) {
    const link = document.createElement("link");
    link.id = id;
    link.rel = "stylesheet";
    link.href =
      "https://fonts.googleapis.com/css2?family=Material+Symbols+Rounded:opsz,wght,FILL,GRAD@20,400,0,0";
    document.head.appendChild(link);
  }
  symbolsLoaded = true;
}

function Icon({ name, size = 20, className = "" }: { name: string; size?: number; className?: string }) {
  return (
    <span
      className={`material-symbols-rounded ${className}`}
      style={{ fontSize: size, lineHeight: 1 }}
    >
      {name}
    </span>
  );
}

// ─── Add-content items (compact BlockPicker echo) ───────────
const CONTENT_ITEMS = [
  { type: "image", label: "Image", icon: "image" },
  { type: "text", label: "Texte", icon: "notes" },
  { type: "colors_pro", label: "Couleurs", icon: "palette" },
  { type: "typography", label: "Typographie", icon: "text_fields" },
  { type: "dodont", label: "Do/Don't", icon: "rule" },
  { type: "tokens", label: "Tokens", icon: "token" },
  { type: "icon_library", label: "Icônes", icon: "interests" },
  { type: "file", label: "Fichier", icon: "attach_file" },
];

// ─── Card with gray background ───────────────────────────────
function GrayCard({
  icon,
  label,
  onClick,
  disabled,
}: {
  icon: string;
  label: string;
  onClick?: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="flex items-center gap-3 rounded-xl bg-[#F5F4F2] p-4 ring-1 ring-transparent transition-all hover:bg-white hover:ring-[rgba(0,0,0,0.08)] disabled:cursor-not-allowed disabled:opacity-60"
    >
      <Icon name={icon} size={20} className="text-[#1A1A18]" />
      <span className="text-xs font-medium text-[#6B6967]">{label}</span>
    </button>
  );
}

// ─── Advanced row ─────────────────────────────────────────────
function AdvancedRow({
  icon,
  title,
  description,
  rightSlot,
  onClick,
  expanded,
  locked,
  children,
}: {
  icon: string;
  title: string;
  description: string;
  rightSlot?: React.ReactNode;
  onClick?: () => void;
  expanded?: boolean;
  locked?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <div className={`rounded-xl ${locked ? "opacity-60" : ""}`}>
      <button
        type="button"
        onClick={onClick}
        className="flex w-full items-center gap-3 rounded-xl px-2 py-3 text-left transition-colors hover:bg-[rgba(0,0,0,0.02)]"
      >
        <Icon name={icon} size={20} className="text-[#6B6967]" />
        <div className="flex-1 min-w-0">
          <p className="text-sm text-[#1A1A18]">{title}</p>
          <p className="truncate text-xs text-[#9E9A97]">{description}</p>
        </div>
        {rightSlot ?? (
          <Icon name={expanded ? "expand_less" : "chevron_right"} size={16} className="text-[#9E9A97]" />
        )}
      </button>
      {children && (
        <div className="px-2 pb-3 pt-1 animate-in fade-in slide-in-from-top-1 duration-150">
          {children}
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// MAIN COMPONENT
// ═══════════════════════════════════════════════════════════════
const ProjectSettingsDrawer = ({
  open,
  onClose,
  brandBookId,
  slug,
  shareToken,
  currentStatus,
  onStatusChange,
  initialTags = [],
}: ProjectSettingsDrawerProps) => {
  const navigate = useNavigate();
  const { subscription } = useUser();

  const userPlan = (subscription?.plan as string) ?? "starter";
  const isPro = (PLAN_RANK[userPlan] ?? 0) >= PLAN_RANK.pro;
  const isPublished = currentStatus === "published";

  // Publication state
  const [publishing, setPublishing] = useState(false);
  const [generatedToken, setGeneratedToken] = useState<string | null>(shareToken);
  const [copied, setCopied] = useState(false);

  // Advanced UI state
  const [expanded, setExpanded] = useState<null | "schedule" | "password" | "slug">(null);
  const [scheduledAt, setScheduledAt] = useState("");
  const [usePassword, setUsePassword] = useState(false);
  const [password, setPassword] = useState("");
  const [customSlug, setCustomSlug] = useState("");

  const drawerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    ensureMaterialSymbols();
  }, []);

  // Load latest publication config
  useEffect(() => {
    if (!open) return;
    setGeneratedToken(shareToken);
    const load = async () => {
      const { data } = await supabase
        .from("publication_configs")
        .select("*")
        .eq("brand_book_id", brandBookId)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      if (data) {
        const d = data as any;
        if (d.token) setGeneratedToken(d.token);
        if (d.password_hash) setUsePassword(true);
        if (d.expires_at) setScheduledAt(d.expires_at.substring(0, 16));
        if (d.link_name) setCustomSlug(d.link_name);
      }
    };
    load();
  }, [open, brandBookId, shareToken]);

  // Escape key
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const publicUrl = generatedToken
    ? `${window.location.origin}/p/${generatedToken}`
    : null;

  // ─── Actions ───────────────────────────────────────────────
  const requirePro = () => {
    if (!isPro) {
      toast.error("Passez au plan Pro pour débloquer cette fonctionnalité", {
        action: { label: "Voir les plans", onClick: () => navigate("/pricing") },
      });
      return false;
    }
    return true;
  };

  const handlePublish = async () => {
    setPublishing(true);

    if (!(await ensurePublishLicence(brandBookId))) {
      setPublishing(false);
      return;
    }

    let passwordHash: string | null = null;
    if (usePassword && password) {
      const { data: hashRes, error: hashErr } = await supabase.functions.invoke("hash-publication-password", {
        body: { password },
      });
      if (hashErr || !hashRes?.hash) {
        toast.error("Erreur lors du chiffrement du mot de passe");
        setPublishing(false);
        return;
      }
      passwordHash = hashRes.hash;
    }

    const configPayload: any = {
      brand_book_id: brandBookId,
      scope: "full",
      selected_ids: [],
      link_name: customSlug || null,
      password_hash: passwordHash,
      expires_at: scheduledAt ? new Date(scheduledAt).toISOString() : null,
    };

    const { data: inserted, error: configErr } = await supabase
      .from("publication_configs")
      .insert(configPayload)
      .select()
      .single();

    if (configErr) {
      toast.error(configErr.message);
      setPublishing(false);
      return;
    }

    const token = (inserted as any).token;
    setGeneratedToken(token);

    const { error: publishErr } = await supabase
      .from("brand_books")
      .update({ status: "published", share_token: token } as any)
      .eq("id", brandBookId);
    if (publishErr) {
      if (isLicenceError(publishErr)) toastLicenceRequired();
      else toast.error(publishErr.message);
      setPublishing(false);
      return;
    }
    track("brand_book_published", { source: "settings_drawer" });

    try {
      const { logChange } = await import("@/lib/changelog");
      await logChange({
        brand_book_id: brandBookId,
        action: "publish",
        entity_type: "brand_book",
        metadata: {
          scope: "full",
          link_name: customSlug || null,
          password_protected: !!(usePassword && password),
          expires_at: scheduledAt || null,
        },
      });
    } catch { /* silent */ }

    const url = `${window.location.origin}/p/${token}`;
    await navigator.clipboard.writeText(url);
    toast.success(isPublished ? "✓ Mis à jour ! Lien copié." : "✓ Publié ! Lien copié.");
    onStatusChange("published");
    setPublishing(false);
  };

  const handleCopy = async () => {
    if (!publicUrl) return;
    await navigator.clipboard.writeText(publicUrl);
    setCopied(true);
    toast.success("Lien copié");
    setTimeout(() => setCopied(false), 1500);
  };

  const handlePreview = () => {
    const token = generatedToken || shareToken;
    if (!token) {
      toast("Publiez d'abord pour prévisualiser");
      return;
    }
    window.open(`/p/${token}?preview=true`, "_blank");
  };

  // ─── Render ────────────────────────────────────────────────
  if (typeof document === "undefined") return null;

  return createPortal(
    <>
      {/* Overlay */}
      <div
        className={`fixed inset-0 z-40 bg-[#1A1A18]/20 transition-opacity duration-200 ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        onClick={onClose}
      />

      {/* Drawer */}
      <aside
        ref={drawerRef}
        role="dialog"
        aria-label="Paramètres du projet"
        className={`fixed right-0 top-0 bottom-0 z-50 flex w-[320px] max-w-full flex-col bg-white transition-transform duration-250 ease-out ${
          open ? "translate-x-0 shadow-[-8px_0_32px_rgba(0,0,0,0.08)]" : "translate-x-full"
        }`}
        style={{ transitionDuration: "250ms" }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 ring-1 ring-[rgba(0,0,0,0.06)]">
          <h3 className="text-sm font-semibold text-[#1A1A18]">
            Paramètres du projet
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="text-[#9E9A97] transition-colors hover:text-[#1A1A18]"
          >
            <Icon name="close" size={20} />
          </button>
        </div>

        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto">
          {/* SECTION 1 — Add content */}
          <section className="px-4 py-4">
            <p className="mb-3 text-[10px] font-medium uppercase tracking-[0.1em] text-[#9E9A97]">
              Ajouter du contenu
            </p>
            <div className="grid grid-cols-2 gap-2">
              {CONTENT_ITEMS.map((it) => (
                <GrayCard
                  key={it.type}
                  icon={it.icon}
                  label={it.label}
                  onClick={() => {
                    onClose();
                    toast("Astuce : utilisez « + Ajouter un bloc » dans la section concernée", {
                      duration: 3500,
                    });
                  }}
                />
              ))}
            </div>
          </section>

          <div className="mx-4 h-px bg-[rgba(0,0,0,0.06)]" />

          {/* SECTION 2 — Edit project */}
          <section className="px-4 py-4">
            <p className="mb-3 text-[10px] font-medium uppercase tracking-[0.1em] text-[#9E9A97]">
              Modifier le projet
            </p>
            <div className="grid grid-cols-2 gap-2">
              <GrayCard
                icon="brush"
                label="Styles"
                onClick={() => navigate(`/brand/${slug}/settings?tab=styles`)}
              />
              <GrayCard
                icon="settings"
                label="Paramètres"
                onClick={() => navigate(`/brand/${slug}/settings`)}
              />
            </div>
          </section>

          <div className="mx-4 h-px bg-[rgba(0,0,0,0.06)]" />

          {/* SECTION 2.5 — Tags / mots-clés */}
          <section className="px-4 py-4">
            <p className="mb-2 text-[10px] font-medium uppercase tracking-[0.1em] text-[#9E9A97]">
              Mots-clés
            </p>
            <TagInput brandBookId={brandBookId} initialTags={initialTags} />
            <p className="mt-2 text-xs text-[#9E9A97]">
              Utilisés pour organiser et retrouver vos projets
            </p>
          </section>

          <div className="mx-4 h-px bg-[rgba(0,0,0,0.06)]" />

          {/* SECTION 3 — Publish */}
          <section className="px-4 py-4">
            <p className="mb-3 text-[10px] font-medium uppercase tracking-[0.1em] text-[#9E9A97]">
              Publier
            </p>

            <div className="mb-4 flex items-center justify-between">
              <span className="text-xs text-[#9E9A97]">Statut</span>
              <span
                className={`rounded-full px-3 py-1 text-xs font-medium ${
                  isPublished
                    ? "bg-[rgba(34,197,94,0.1)] text-[#16a34a]"
                    : "bg-[rgba(0,0,0,0.06)] text-[#6B6967]"
                }`}
              >
                {isPublished ? "Publié" : "Brouillon"}
              </span>
            </div>

            {publicUrl && isPublished && (
              <div className="mb-3 rounded-xl bg-[#F5F4F2] p-3">
                <p className="break-all font-mono text-xs text-[#FF6600]">
                  {publicUrl}
                </p>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="mt-2 float-right rounded-full bg-[#1A1A18] px-3 py-1.5 text-xs font-medium text-white transition-opacity hover:opacity-90"
                >
                  {copied ? "Copié ✓" : "Copier"}
                </button>
                <div className="clear-both" />
              </div>
            )}

            <button
              type="button"
              onClick={handlePublish}
              disabled={publishing}
              className={`w-full rounded-full py-3 text-sm font-semibold transition-all disabled:cursor-not-allowed disabled:opacity-50 ${
                isPublished
                  ? "bg-white text-[#1A1A18] ring-1 ring-[rgba(0,0,0,0.1)] hover:bg-[#F5F4F2]"
                  : "bg-[#FF6600] text-white hover:opacity-90"
              }`}
            >
              {publishing
                ? "Publication…"
                : isPublished
                  ? "Mettre à jour →"
                  : "Publier →"}
            </button>

            <button
              type="button"
              onClick={handlePreview}
              className="mt-2 block w-full text-center text-sm text-[#9E9A97] transition-colors hover:text-[#6B6967]"
            >
              Afficher un aperçu
            </button>
          </section>

          <div className="mx-4 h-px bg-[rgba(0,0,0,0.06)]" />

          {/* SECTION 4 — Advanced */}
          <section className="px-4 py-3">
            <div className="mb-2 flex items-center gap-2">
              <span className="rounded-md bg-[#FF6600] px-2 py-0.5 text-[10px] font-bold text-white">
                PRO
              </span>
              <h4 className="text-xs font-semibold text-[#1A1A18]">
                Paramètres avancés
              </h4>
            </div>

            <div className="flex flex-col">
              {/* Schedule */}
              <AdvancedRow
                icon="schedule"
                title="Programmer la publication"
                description="Définir la date et l'heure de publication"
                locked={!isPro}
                expanded={expanded === "schedule"}
                onClick={() => {
                  if (!requirePro()) return;
                  setExpanded(expanded === "schedule" ? null : "schedule");
                }}
              >
                {expanded === "schedule" && (
                  <>
                    <input
                      type="datetime-local"
                      value={scheduledAt}
                      onChange={(e) => setScheduledAt(e.target.value)}
                      className="w-full rounded-xl bg-[#F5F4F2] px-4 py-2 text-sm text-[#1A1A18] outline-none focus:bg-white focus:ring-1 focus:ring-[rgba(255,102,0,0.3)]"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        toast.success("Date enregistrée — sera appliquée à la prochaine publication");
                        setExpanded(null);
                      }}
                      className="mt-2 rounded-full bg-[#1A1A18] px-4 py-2 text-xs font-medium text-white"
                    >
                      Confirmer
                    </button>
                  </>
                )}
              </AdvancedRow>

              <div className="h-px bg-[rgba(0,0,0,0.06)]" />

              {/* Password */}
              <AdvancedRow
                icon="password"
                title="Protection par mot de passe"
                description="Accorder l'accès avec un mot de passe"
                locked={!isPro}
                onClick={() => {
                  if (!requirePro()) return;
                  setExpanded(expanded === "password" ? null : "password");
                }}
                rightSlot={
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (!requirePro()) return;
                      setUsePassword(!usePassword);
                      if (!usePassword) setExpanded("password");
                    }}
                    className={`relative h-5 w-9 rounded-full transition-colors ${
                      usePassword ? "bg-[#1A1A18]" : "bg-[rgba(0,0,0,0.15)]"
                    }`}
                    aria-label="Activer le mot de passe"
                  >
                    <span
                      className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform ${
                        usePassword ? "translate-x-[18px]" : "translate-x-0.5"
                      }`}
                    />
                  </button>
                }
              >
                {expanded === "password" && usePassword && (
                  <>
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Mot de passe..."
                      className="w-full rounded-xl bg-[#F5F4F2] px-4 py-2 text-sm text-[#1A1A18] outline-none focus:bg-white focus:ring-1 focus:ring-[rgba(255,102,0,0.3)]"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!password) {
                          toast.error("Saisissez un mot de passe");
                          return;
                        }
                        toast.success("Mot de passe enregistré — appliqué à la prochaine publication");
                        setExpanded(null);
                      }}
                      className="mt-2 rounded-full bg-[#1A1A18] px-4 py-2 text-xs font-medium text-white"
                    >
                      Enregistrer
                    </button>
                  </>
                )}
              </AdvancedRow>

              <div className="h-px bg-[rgba(0,0,0,0.06)]" />

              {/* Custom slug */}
              <AdvancedRow
                icon="link"
                title="Lien personnalisé"
                description="Personnaliser la fin de l'URL publique"
                locked={!isPro}
                expanded={expanded === "slug"}
                onClick={() => {
                  if (!requirePro()) return;
                  setExpanded(expanded === "slug" ? null : "slug");
                }}
              >
                {expanded === "slug" && (
                  <>
                    <div className="flex items-center gap-1 rounded-xl bg-[#F5F4F2] px-3 py-2">
                      <span className="shrink-0 text-xs text-[#9E9A97]">
                        brandid.online/p/
                      </span>
                      <input
                        type="text"
                        value={customSlug}
                        onChange={(e) =>
                          setCustomSlug(
                            e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""),
                          )
                        }
                        placeholder="mon-projet"
                        className="flex-1 min-w-0 bg-transparent text-xs text-[#1A1A18] outline-none placeholder-[#9E9A97]"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        if (!customSlug) {
                          toast.error("Saisissez un slug");
                          return;
                        }
                        toast.success("Slug enregistré — appliqué à la prochaine publication");
                        setExpanded(null);
                      }}
                      className="mt-2 rounded-full bg-[#1A1A18] px-4 py-2 text-xs font-medium text-white"
                    >
                      Enregistrer
                    </button>
                  </>
                )}
              </AdvancedRow>
            </div>

            {/* Free trial CTA */}
            {!isPro && (
              <div className="mt-4 rounded-xl bg-[rgba(255,102,0,0.04)] p-4">
                <p className="mb-1 text-center text-sm font-semibold text-[#FF6600]">
                  Essai gratuit de 7 jours
                </p>
                <p className="text-center text-xs text-[#9E9A97]">
                  Accédez à tous les paramètres avancés Pro
                </p>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    navigate("/pricing");
                  }}
                  className="mt-3 w-full rounded-full bg-[#FF6600] py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-90"
                >
                  Démarrer l'essai
                </button>
              </div>
            )}
          </section>
        </div>
      </aside>
    </>,
    document.body,
  );
};

export default ProjectSettingsDrawer;
