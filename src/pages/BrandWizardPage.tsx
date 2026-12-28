import { usePageMeta } from "@/hooks/usePageMeta";
import { readableOn } from "@/lib/color-utils";
import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, Check, Sparkles, FileText, AlertCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useUser } from "@/hooks/useUser";
import { toast } from "sonner";
import UpgradeModal from "@/components/dashboard/UpgradeModal";
import SearchableSelect from "@/components/ui/SearchableSelect";
import TemplateIllustration from "@/components/brand/TemplateIllustration";
import { TEMPLATES } from "@/data/templates";
import { INDUSTRIES } from "@/data/industries";
import { COUNTRIES } from "@/data/countries";
import { track } from "@/lib/analytics";
import { FEATURES } from "@/config/features";

type StepId = "identity" | "template" | "members" | "review";

// L'étape Membres suit la décision D16 : invitations d'éditeurs masquées au MVP.
const STEPS: { id: StepId; label: string }[] = [
  { id: "identity", label: "Identité" },
  { id: "template", label: "Modèle" },
  ...(FEATURES.editorInvites ? [{ id: "members" as StepId, label: "Membres" }] : []),
  { id: "review", label: "Vérification" },
];


const CHAPTER_COLORS = [
  "#FF5E1F", "#8B5CF6", "#06B6D4", "#10B981", "#F59E0B",
  "#EF4444", "#3B82F6", "#EC4899", "#84CC16", "#E8A838",
  "#14B8A6", "#F97316", "#A855F7", "#22C55E", "#0EA5E9",
  "#FB7185", "#6366F1",
];

const templates = TEMPLATES;

interface InvitedMember {
  email: string;
  role: string;
}

const BrandWizardPage = () => {
  usePageMeta({ title: "Nouvelle marque", robots: "noindex, nofollow" });
  const navigate = useNavigate();
  const { workspace, loading: userLoading } = useUser();
  const [searchParams] = useSearchParams();
  const [step, setStep] = useState(0);
  const current = STEPS[step].id;
  const goTo = (id: StepId) => setStep(STEPS.findIndex((x) => x.id === id));
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const [creating, setCreating] = useState(false);

  // Étape 1
  const [name, setName] = useState("");
  const [country, setCountry] = useState("");
  const [sector, setSector] = useState("");
  const [color, setColor] = useState("#1A1A18");

  // Étape 2 — pas de template sélectionné par défaut (l'aperçu reste en mode placeholder)
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(() => {
    const wanted = searchParams.get("template");
    return templates.find((t) => t.id === wanted)?.id ?? null;
  });

  // Étape 3
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<"editor" | "viewer">("editor");
  const [members, setMembers] = useState<InvitedMember[]>([]);
  const [inviteError, setInviteError] = useState("");

  const template = templates.find((t) => t.id === selectedTemplate) ?? null;

  const slug =
    (name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") || "projet") +
    "-" +
    Math.random().toString(36).slice(2, 6);

  const canContinue =
    current === "identity" ? name.trim() !== "" : current === "template" ? !!selectedTemplate : true;

  const addMember = () => {
    const trimmed = inviteEmail.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!trimmed) { setInviteError("Saisissez une adresse email"); return; }
    if (!emailRegex.test(trimmed)) { setInviteError("Adresse email invalide"); return; }
    if (members.some((m) => m.email === trimmed)) {
      setInviteError("Cette adresse est déjà ajoutée");
      return;
    }
    setMembers([...members, { email: trimmed, role: inviteRole }]);
    setInviteEmail("");
    setInviteError("");
  };

  const handleCreate = async () => {
    if (!template) return;
    const { data: { user: currentUser } } = await supabase.auth.getUser();
    if (!currentUser) {
      toast.error("Veuillez vous connecter");
      navigate("/login");
      return;
    }

    let { data: ws } = await supabase
      .from("workspaces")
      .select("*")
      .eq("owner_id", currentUser.id)
      .order("created_at", { ascending: true })
      .limit(1)
      .maybeSingle();

    if (!ws) {
      const { data: member } = await supabase
        .from("workspace_members")
        .select("workspace_id, workspaces(*)")
        .eq("user_id", currentUser.id)
        .limit(1)
        .maybeSingle();
      ws = (member as any)?.workspaces ?? null;
    }

    if (!ws) {
      const { data: newWs, error: wsErr } = await supabase
        .from("workspaces")
        .insert({ owner_id: currentUser.id, name: "Mon Workspace" })
        .select()
        .single();
      if (wsErr || !newWs) {
        toast.error("Workspace introuvable. Rechargez la page.");
        return;
      }
      ws = newWs;
    }

    setCreating(true);

    const { data: bb, error } = await supabase
      .from("brand_books")
      .insert({
        workspace_id: ws.id,
        name,
        slug,
        primary_color: color,
        sector,
        country,
        chapters_count: template.chapters.length,
        members_count: 1 + members.length,
      } as any)
      .select()
      .single();

    if (!error && bb) track("brand_book_created", { chapters: template.chapters.length });
    if (error || !bb) {
      toast.error(error?.message ?? "Erreur de création");
      setCreating(false);
      return;
    }

    const sectionsByChapter: Record<string, { title: string; type: string }[]> = {
      "Identité": [{ title: "Vision & Mission", type: "default" }, { title: "Valeurs", type: "default" }, { title: "Positionnement", type: "default" }],
      "Identité de marque": [{ title: "Vision & Mission", type: "default" }, { title: "Valeurs", type: "default" }, { title: "Positionnement", type: "default" }],
      "Logo": [{ title: "Logo principal", type: "logo" }, { title: "Versions", type: "logo" }, { title: "Zone de protection", type: "default" }, { title: "Usages interdits", type: "default" }],
      "Couleurs": [{ title: "Palette principale", type: "colors" }, { title: "Couleurs secondaires", type: "colors" }, { title: "Dégradés", type: "default" }, { title: "Applications couleur", type: "default" }],
      "Typographie": [{ title: "Police primaire", type: "typography" }, { title: "Police secondaire", type: "typography" }, { title: "Hiérarchie", type: "default" }],
      "Iconographie": [{ title: "Style d'icônes", type: "default" }, { title: "Grille", type: "default" }],
      "Photographie": [{ title: "Direction artistique", type: "default" }, { title: "Cadrage", type: "default" }],
      "Mise en page": [{ title: "Grille de mise en page", type: "default" }, { title: "Marges", type: "default" }],
      "Papeterie": [{ title: "Carte de visite", type: "default" }, { title: "En-tête", type: "default" }],
      "Digital": [{ title: "Site web", type: "default" }, { title: "App mobile", type: "default" }],
      "Réseaux sociaux": [{ title: "Templates posts", type: "default" }, { title: "Stories", type: "default" }],
      "Ton de voix": [{ title: "Personnalité", type: "default" }, { title: "À faire, à éviter", type: "default" }],
      "Applications": [{ title: "Signalétique", type: "default" }, { title: "Goodies", type: "default" }],
    };

    const chaptersToInsert = template.chapters.map((title, i) => ({
      brand_book_id: (bb as any).id,
      title,
      sort_order: i,
    }));

    const { data: insertedChapters, error: chaptersError } = await supabase
      .from("chapters")
      .insert(chaptersToInsert as any)
      .select();

    let contentError = chaptersError;
    if (insertedChapters) {
      const sectionsToInsert: any[] = [];
      (insertedChapters as any[]).forEach((ch) => {
        const defs = sectionsByChapter[ch.title] || [{ title: "Introduction", type: "default" }];
        defs.forEach((def, j) => {
          sectionsToInsert.push({
            chapter_id: ch.id,
            title: def.title,
            sort_order: j,
            content_type: def.type,
          });
        });
      });
      const { error: sectionsError } = await supabase.from("sections").insert(sectionsToInsert as any);
      contentError = contentError ?? sectionsError;
    }

    try {
      const { logChange } = await import("@/lib/changelog");
      await logChange({
        brand_book_id: (bb as any).id,
        action: "create",
        entity_type: "brand_book",
        entity_label: (bb as any).name,
        metadata: { template: template.name, chapters: template.chapters.length },
      });
    } catch { /* silent */ }

    if (contentError) {
      toast.error("Brand book créé, mais ses chapitres n'ont pas pu être enregistrés. Supprimez-le puis réessayez, ou contactez-nous.");
    } else {
      toast.success(`« ${name} » est créé`);
    }
    navigate(`/brand/${(bb as any).slug}?new=true`);
  };

  // ─── Styles partagés ───
  const inputClass =
    "w-full bg-inset border border-line rounded-2xl px-5 py-3.5 text-sm text-ink placeholder:text-ink-faint focus:border-brand/30 focus:bg-white focus:outline-none transition-all";
  const labelClass =
    "block text-xs font-medium text-ink-soft uppercase tracking-wide mb-1.5";

  if (userLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-page">
        <div className="space-y-4 w-[320px]">
          <div className="h-4 w-3/4 rounded bg-line animate-pulse" />
          <div className="h-4 w-full rounded bg-line animate-pulse" />
          <div className="h-4 w-1/2 rounded bg-line animate-pulse" />
        </div>
      </div>
    );
  }

  if (!userLoading && !workspace) {
    return (
      <div className="flex h-screen items-center justify-center bg-page">
        <div className="rounded-card bg-white border border-line p-8 text-center max-w-sm">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-brand-soft text-brand-ink text-2xl">⚠️</div>
          <h2 className="text-lg font-bold text-ink mb-1">Workspace introuvable</h2>
          <p className="text-sm text-ink-soft mb-4">Votre espace de travail n'a pas pu être chargé.</p>
          <div className="flex gap-2 justify-center">
            <button onClick={() => window.location.reload()} className="bg-white border border-line-strong rounded-full text-sm text-ink px-4 py-2 hover:bg-line-soft">
              Réessayer
            </button>
            <a href="mailto:product@brandid.online" className="bg-brand text-on-brand rounded-full text-sm px-4 py-2 hover:opacity-90">
              Contacter le support
            </a>
          </div>
        </div>
      </div>
    );
  }

  // ─── Stepper ───
  const Stepper = () => (
    <div className="flex items-center justify-center mb-8">
      {STEPS.map(({ label }, i) => {
        const isCurrent = step === i;
        const isDone = step > i;
        return (
          <div key={i} className="flex items-center">
            <button
              type="button"
              onClick={() => { if (i < step) setStep(i); }}
              disabled={i > step}
              className="flex flex-col items-center gap-2"
            >
              <div
                className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold transition-all ${
                  isCurrent
                    ? "bg-brand text-on-brand"
                    : isDone
                    ? "bg-ink text-white"
                    : "bg-line text-ink-faint"
                }`}
              >
                {isDone ? <Check className="h-4 w-4" /> : i + 1}
              </div>
              <span
                className={`text-xs font-medium ${
                  isCurrent ? "text-ink" : isDone ? "text-ink-soft" : "text-ink-faint"
                }`}
              >
                {label}
              </span>
            </button>
            {i < STEPS.length - 1 && (
              <div
                className={`w-8 sm:w-20 h-px mx-3 mb-6 ${
                  step > i ? "bg-ink" : "bg-line-strong"
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );

  // ─── Header de l'aperçu (avatar + nom + secteur) ───
  const PreviewHeader = () => (
    <div className="flex items-center gap-3">
      <div
        className="flex h-9 w-9 items-center justify-center rounded-xl text-sm font-bold shrink-0"
        style={{ backgroundColor: color, color: readableOn(color) }}
      >
        {name ? name.charAt(0).toUpperCase() : "?"}
      </div>
      <div className="min-w-0">
        <p className={`text-sm font-semibold truncate ${name ? "text-ink" : "text-ink-faint"}`}>
          {name || "Nom de la marque"}
        </p>
        <p className={`text-xs truncate ${sector ? "text-ink-soft" : "text-ink-faint"}`}>
          {INDUSTRIES.find((s) => s.value === sector)?.label || "Secteur"}
        </p>
      </div>
    </div>
  );

  // ─── Aperçu adaptatif ───
  const PreviewCard = () => {
    const showChapters = !!template;
    return (
      <div className="bg-white rounded-card border border-line p-6 sticky top-6">
        <p className="text-label uppercase tracking-[0.1em] text-ink-faint mb-4">Aperçu</p>

        <div className="bg-inset rounded-xl p-5">
          <PreviewHeader />

          {!showChapters && (
            <>
              <div className="h-px bg-line my-4" />
              <div className="flex flex-col items-center text-center py-6">
                <FileText className="h-8 w-8 text-ink-faint" strokeWidth={1.5} />
                <p className="text-xs text-ink-faint leading-relaxed mt-3">
                  Choisissez un modèle à l'étape suivante : ses chapitres s'afficheront ici.
                </p>
              </div>
            </>
          )}

          {showChapters && template && (
            <div className="animate-in fade-in duration-200">
              <p className="text-label uppercase tracking-[0.1em] text-ink-faint mt-4 mb-3">
                Chapitres
              </p>
              <div className="space-y-0">
                {template.chapters.map((ch, i) => (
                  <div key={i} className="flex items-center gap-2 py-1">
                    <span
                      className="h-1.5 w-1.5 rounded-full shrink-0"
                      style={{ backgroundColor: CHAPTER_COLORS[i % CHAPTER_COLORS.length] }}
                    />
                    <span className="text-xs text-ink-soft">{ch}</span>
                  </div>
                ))}
              </div>

              <div className="mt-4 pt-3 border-t border-line">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-ink-faint">Brand Score</p>
                    <p className="text-xl font-bold leading-tight" style={{ color }}>0</p>
                    <div className="h-1.5 bg-line rounded-full mt-1 w-full overflow-hidden">
                      <div className="h-full rounded-full" style={{ width: "0%", backgroundColor: color }} />
                    </div>
                  </div>
                  <span className="bg-line rounded-full text-xs text-ink-faint px-3 py-1 shrink-0">
                    {template.chapters.length} ch · {template.name}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-page flex flex-col">
      {/* Topbar minimale */}
      <header className="px-8 pt-6 pb-2 relative">
        <div className="max-w-5xl mx-auto flex items-center justify-between relative">
          <button
            onClick={() => navigate("/dashboard")}
            className="flex items-center gap-1.5 text-sm text-ink-soft hover:text-ink transition-colors"
          >
            <ArrowLeft className="h-4 w-4" /> Mes marques
          </button>
          <h1 className="text-base font-bold text-ink sm:absolute sm:left-1/2 sm:-translate-x-1/2">Nouvelle marque</h1>
        </div>
      </header>

      {/* Contenu */}
      <main className="flex-1 max-w-5xl mx-auto w-full px-8 pt-6 pb-28">
        <Stepper />

        {/* ÉTAPE 1 — Identité */}
        {current === "identity" && (
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-5 items-start animate-scaleIn">
            <div className="bg-white rounded-card border border-line p-8">
              <h2 className="text-xl font-bold text-ink mb-1">Identité de la marque</h2>
              <p className="text-sm text-ink-faint mb-8">
                Seul le nom est obligatoire.
              </p>

              <div>
                <label className={labelClass} htmlFor="brand-name">Nom de la marque</label>
                <input
                  id="brand-name"
                  type="text"
                  autoFocus
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter" && canContinue) setStep(step + 1); }}
                  placeholder="Ex : Atelier Kora"
                  className={inputClass}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
                <div>
                  <label className={labelClass}>Secteur d'activité</label>
                  <SearchableSelect
                    options={INDUSTRIES}
                    value={sector}
                    onChange={setSector}
                    label="Secteur d'activité"
                    placeholder="Sélectionner un secteur..."
                    searchPlaceholder="Rechercher un secteur d'activité..."
                  />
                </div>
                <div>
                  <label className={labelClass}>Pays</label>
                  <SearchableSelect
                    options={COUNTRIES}
                    value={country}
                    onChange={setCountry}
                    label="Pays"
                    placeholder="Sélectionner un pays..."
                    searchPlaceholder="Rechercher un pays..."
                  />
                </div>
              </div>

              {/* Couleur primaire */}
              <div className="mt-4">
                <label className={labelClass}>Couleur primaire</label>
                <div className="bg-inset border border-line rounded-2xl p-3 flex flex-wrap items-center gap-3">
                  <label
                    className="relative h-10 w-10 rounded-xl shrink-0 cursor-pointer ring-1 ring-black/5 overflow-hidden"
                    style={{ backgroundColor: color }}
                    aria-label="Choisir une couleur personnalisée"
                  >
                    <input
                      type="color"
                      value={color}
                      onChange={(e) => setColor(e.target.value)}
                      className="absolute inset-0 opacity-0 cursor-pointer"
                    />
                  </label>
                  <input
                    type="text"
                    value={color.toUpperCase()}
                    onChange={(e) => {
                      const v = e.target.value.trim();
                      if (/^#[0-9A-Fa-f]{0,6}$/.test(v)) setColor(v);
                    }}
                    spellCheck={false}
                    aria-label="Code de la couleur"
                    className="bg-white rounded-xl px-3 py-2 text-sm font-mono text-ink w-28 outline-none border border-line focus:border-brand/30 transition-colors"
                  />
                  <div className="flex flex-wrap gap-1.5 basis-full sm:basis-0 sm:flex-1">
                    {[
                      "#1A1A18", "#FF5E1F", "#E11D48", "#F59E0B",
                      "#16A34A", "#06B6D4", "#3B82F6", "#8B5CF6",
                      "#EC4899", "#A33E00",
                    ].map((preset) => {
                      const active = preset.toLowerCase() === color.toLowerCase();
                      return (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => setColor(preset)}
                          aria-label={`Choisir ${preset}`}
                          className={`h-9 w-9 rounded-full transition-transform md:h-7 md:w-7 hover:scale-110 ${
                            active ? "ring-2 ring-offset-2 ring-offset-inset" : "ring-1 ring-black/5"
                          }`}
                          style={{
                            backgroundColor: preset,
                            ...(active ? { boxShadow: `0 0 0 2px ${preset}` } : {}),
                          }}
                        />
                      );
                    })}
                  </div>
                </div>
                <p className="text-xs text-ink-faint mt-1.5">
                  Cette couleur sera utilisée comme accent principal de votre brand book.
                </p>
              </div>

            </div>

            <PreviewCard />
          </div>
        )}

        {/* ÉTAPE 2 — Template */}
        {current === "template" && (
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-5 items-start animate-scaleIn">
            <div className="bg-white rounded-card border border-line p-8">
              <h2 className="text-xl font-bold text-ink mb-1">
                Choisissez votre point de départ
              </h2>
              <p className="text-sm text-ink-faint">
                Le modèle définit les chapitres de départ de votre brand book.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-6">
                {templates.map((t) => {
                  const selected = selectedTemplate === t.id;
                  return (
                    <button
                      key={t.id}
                      onClick={() => {
                        setSelectedTemplate(t.id);
                      }}
                      className={`flex flex-col overflow-hidden text-left bg-inset rounded-xl cursor-pointer border-2 transition-all ${
                        selected
                          ? "border-brand bg-brand-soft"
                          : "border-transparent hover:border-brand/30"
                      }`}
                      aria-pressed={selected}
                    >
                      <TemplateIllustration id={t.id} eager sizes="(min-width: 640px) 320px, 92vw" />
                      <div className="w-full p-4">
                      <div className="flex justify-between items-start mb-2 gap-2">
                        <h3 className="text-sm font-bold text-ink flex items-center gap-2">
                          {t.name}
                          </h3>
                        {t.recommended && (
                          <span className="shrink-0 rounded-full bg-brand-soft px-2 py-0.5 text-xs font-medium text-brand-ink">Recommandé</span>
                        )}
                      </div>

                      <p className="text-xs text-ink-faint leading-relaxed mb-3">{t.description}</p>

                      <div className="flex flex-wrap gap-1">
                        {t.chapters.slice(0, 3).map((c) => (
                          <span
                            key={c}
                            className="bg-white rounded-full text-xs text-ink-soft px-2 py-0.5"
                          >
                            {c}
                          </span>
                        ))}
                        {t.chapters.length > 3 && (
                          <span className="text-xs text-ink-faint self-center">
                            +{t.chapters.length - 3} {t.chapters.length - 3 > 1 ? "autres" : "autre"}
                          </span>
                        )}
                      </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <PreviewCard />
          </div>
        )}

        {/* ÉTAPE 3 — Membres */}
        {current === "members" && (
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-5 items-start animate-scaleIn">
            <div className="bg-white rounded-card border border-line p-8">
              <h2 className="text-xl font-bold text-ink mb-1">Invitez votre équipe</h2>
              <p className="text-sm text-ink-faint mb-8">
                Optionnel — vous pouvez inviter après la création.
              </p>

              {/* Form */}
              <div className="flex flex-col gap-3">
                {/* ROW 1 — email full width */}
                <div>
                  <label className={labelClass}>Adresse email</label>
                  <input
                    type="email"
                    value={inviteEmail}
                    onChange={(e) => { setInviteEmail(e.target.value); setInviteError(""); }}
                    onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addMember())}
                    placeholder="collaborateur@agence.com"
                    className={inputClass}
                  />
                  {inviteError && (
                    <p className="text-xs text-danger mt-1.5 flex items-center gap-1">
                      <AlertCircle className="h-3 w-3" /> {inviteError}
                    </p>
                  )}
                </div>

                {/* ROW 2 — role pills + bouton */}
                <div className="flex items-center gap-3">
                  <div className="flex bg-inset rounded-full p-1 gap-1 flex-1">
                    {(["editor", "viewer"] as const).map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setInviteRole(r)}
                        className={`flex-1 py-2 text-sm rounded-full transition-all ${
                          inviteRole === r
                            ? "bg-white text-ink font-semibold shadow-card"
                            : "text-ink-faint"
                        }`}
                      >
                        {r === "editor" ? "Éditeur" : "Viewer"}
                      </button>
                    ))}
                  </div>

                  <button
                    onClick={addMember}
                    className="bg-ink text-white rounded-full px-5 py-2.5 text-sm font-semibold hover:opacity-85 transition-opacity shrink-0"
                  >
                    + Ajouter
                  </button>
                </div>
              </div>

              {/* List */}
              {members.length > 0 && (
                <div className="mt-6">
                  <p className="text-label uppercase tracking-wide text-ink-faint font-medium mb-3">
                    {members.length} invitation{members.length > 1 ? "s" : ""} en attente
                  </p>
                  <div className="space-y-2">
                    {members.map((m, i) => (
                      <div
                        key={i}
                        className="flex items-center gap-3 bg-inset rounded-2xl px-4 py-3"
                      >
                        <div
                          className="flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold text-white shrink-0"
                          style={{ backgroundColor: CHAPTER_COLORS[i % CHAPTER_COLORS.length] }}
                        >
                          {m.email[0].toUpperCase()}
                        </div>
                        <span className="text-sm text-ink flex-1 min-w-0 truncate">{m.email}</span>
                        <span className="text-label uppercase tracking-wide text-ink-soft font-medium">
                          {m.role === "editor" ? "Éditeur" : "Viewer"}
                        </span>
                        <button
                          onClick={() => setMembers(members.filter((_, j) => j !== i))}
                          className="text-ink-faint hover:text-danger transition-colors text-lg leading-none ml-1"
                          aria-label={`Retirer ${m.email}`}
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Info bloc */}
              {members.length === 0 && (
                <div className="mt-6 bg-inset rounded-2xl p-5 flex gap-3">
                  <span className="text-base">💡</span>
                  <div>
                    <p className="text-xs font-semibold text-ink mb-1.5">Droits d'accès</p>
                    <p className="text-xs text-ink-soft leading-relaxed">
                      <strong>Éditeur</strong> — peut modifier les chapitres et blocs.<br />
                      <strong>Viewer</strong> — lecture seule, peut approuver les sections.
                    </p>
                  </div>
                </div>
              )}

              <button
                onClick={() => goTo("review")}
                className="text-sm text-ink-faint hover:text-ink-soft mt-6 block text-center mx-auto transition-colors"
              >
                Passer cette étape →
              </button>
            </div>

            <PreviewCard />
          </div>
        )}

        {/* ÉTAPE 4 — Révision */}
        {current === "review" && (
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-5 items-start animate-scaleIn">
            <div className="bg-white rounded-card border border-line p-8">
              <h2 className="text-xl font-bold text-ink mb-1">Prêt à créer ?</h2>
              <p className="text-sm text-ink-faint mb-8">
                Vérifiez avant de lancer la création.
              </p>

              <div className="flex flex-col">
                {[
                  { label: "Nom", value: name || "—", edit: "identity" as StepId },
                  { label: "Secteur", value: INDUSTRIES.find((x) => x.value === sector)?.label || "—", edit: "identity" as StepId },
                  { label: "Pays", value: COUNTRIES.find((c) => c.value === country)?.label || "—", edit: "identity" as StepId },
                  {
                    label: "Modèle",
                    value: template ? `${template.name} · ${template.chapters.length} chapitres` : "—",
                    edit: "template" as StepId,
                  },
                  ...(FEATURES.editorInvites
                    ? [{ label: "Membres invités", value: members.length > 0 ? `${members.length} invités` : "Aucun pour l'instant", edit: "members" as StepId }]
                    : []),
                ].map((row) => (
                  <div
                    key={row.label}
                    className="flex justify-between items-center py-3 border-b border-line last:border-0 gap-3"
                  >
                    <span className="text-label uppercase tracking-wide text-ink-faint">
                      {row.label}
                    </span>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-medium text-ink text-right">
                        {row.value}
                      </span>
                      <button
                        onClick={() => goTo(row.edit)}
                        className="text-xs text-brand-ink hover:underline"
                      >
                        Modifier
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <PreviewCard />
          </div>
        )}
      </main>

      {/* Barre sticky bas */}
      <div className="fixed bottom-0 left-0 right-0 bg-page/90 backdrop-blur-sm border-t border-line py-4 z-40">
        <div className="max-w-5xl mx-auto px-8 flex justify-between items-center">
          {step === 0 ? (
            <button
              onClick={() => navigate("/dashboard")}
              className="text-sm text-ink-faint hover:text-ink-soft transition-colors"
            >
              Annuler
            </button>
          ) : (
            <button
              onClick={() => setStep(step - 1)}
              className="bg-white border border-line rounded-full px-6 py-2.5 text-sm text-ink hover:bg-line-soft transition-colors flex items-center gap-1.5"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Retour
            </button>
          )}

          <span className="hidden whitespace-nowrap text-xs text-ink-faint sm:inline">
            Étape {step + 1} sur {STEPS.length}
          </span>

          {current !== "review" ? (
            <button
              onClick={() => setStep(step + 1)}
              disabled={!canContinue}
              className={`min-h-11 whitespace-nowrap bg-brand text-on-brand rounded-full px-8 text-sm font-semibold transition-all duration-150 ${
                !canContinue
                  ? "opacity-40 cursor-not-allowed"
                  : "hover:bg-brand-hover active:scale-[0.97]"
              }`}
            >
              Continuer →
            </button>
          ) : (
              <button
                onClick={handleCreate}
                disabled={creating || !template}
                className="rounded-full px-8 py-3 text-sm font-bold text-on-brand bg-brand hover:bg-brand-hover active:scale-[0.97] disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-150 flex items-center gap-2"
              >
              {creating ? (
                <>
                  <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" strokeDasharray="60" strokeLinecap="round" />
                  </svg>
                  Création en cours...
                </>
              ) : (
                <>Créer le brand book</>
              )}
            </button>
          )}
        </div>
      </div>

      <UpgradeModal open={upgradeOpen} onClose={() => setUpgradeOpen(false)} />
    </div>
  );
};

export default BrandWizardPage;
