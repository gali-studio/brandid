import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowLeft, ArrowRight, Check, X, Sparkles } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useUser } from "@/hooks/useUser";
import { toast } from "sonner";
import UpgradeModal from "@/components/dashboard/UpgradeModal";

const stepLabels = ["Projet", "Template", "Accès", "Créer"];

const countries = [
  { value: "CI", label: "Côte d'Ivoire" },
  { value: "SN", label: "Sénégal" },
  { value: "ML", label: "Mali" },
  { value: "CM", label: "Cameroun" },
  { value: "TG", label: "Togo" },
  { value: "BJ", label: "Bénin" },
  { value: "RW", label: "Rwanda" },
  { value: "GN", label: "Guinée" },
  { value: "MG", label: "Madagascar" },
];

const sectors = [
  "Tech", "Finance", "Santé", "Éducation", "Retail", "Agroalimentaire", "Immobilier", "Média",
];

interface Template {
  id: string;
  name: string;
  desc: string;
  color: string;
  pro: boolean;
  chapters: string[];
}

const templates: Template[] = [
  { id: "complete", name: "Complet", desc: "Charte complète 12 chapitres", color: "#FF6600", pro: false, chapters: ["Identité", "Logo", "Couleurs", "Typographie", "Iconographie", "Photographie", "Mise en page", "Papeterie", "Digital", "Réseaux sociaux", "Ton de voix", "Applications"] },
  { id: "visual", name: "Visuel", desc: "Focus identité visuelle", color: "#3B82F6", pro: false, chapters: ["Logo", "Couleurs", "Typographie", "Iconographie", "Photographie", "Mise en page"] },
  { id: "minimal", name: "Minimal", desc: "Essentiel en 4 chapitres", color: "#10B981", pro: false, chapters: ["Logo", "Couleurs", "Typographie", "Ton de voix"] },
  { id: "motion", name: "Motion", desc: "Animation & mouvement", color: "#8B5CF6", pro: true, chapters: ["Logo animé", "Transitions", "Micro-interactions", "Guidelines vidéo", "Sound design"] },
  { id: "retail", name: "Retail", desc: "Packaging & point de vente", color: "#EC4899", pro: true, chapters: ["Packaging", "PLV", "Signalétique", "Merchandising", "Uniformes"] },
  { id: "bespoke", name: "Bespoke", desc: "Sur mesure haut de gamme", color: "#E8A838", pro: true, chapters: ["Stratégie", "Identité", "Univers visuel", "Expérience", "Guidelines complètes"] },
];

interface InvitedMember {
  email: string;
  role: string;
}

const BrandWizardPage = () => {
  const navigate = useNavigate();
  const { workspace, loading: userLoading } = useUser();
  const [step, setStep] = useState(0);
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const [creating, setCreating] = useState(false);

  // Step 0
  const [name, setName] = useState("");
  const [client, setClient] = useState("");
  const [domain, setDomain] = useState("");
  const [country, setCountry] = useState("");
  const [sector, setSector] = useState("");
  const [color, setColor] = useState("#FF6600");

  // Step 1
  const [selectedTemplate, setSelectedTemplate] = useState("complete");

  // Step 2
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState("viewer");
  const [members, setMembers] = useState<InvitedMember[]>([]);

  const template = templates.find((t) => t.id === selectedTemplate)!;
  const slug = (name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") || "projet")
    + "-" + Math.random().toString(36).slice(2, 6);

  const canNext = [
    name.trim() !== "" && client.trim() !== "",
    true,
    true,
    true,
  ];

  const addMember = () => {
    if (!inviteEmail.trim() || !inviteEmail.includes("@")) return;
    if (members.some((m) => m.email === inviteEmail)) return;
    setMembers([...members, { email: inviteEmail, role: inviteRole }]);
    setInviteEmail("");
    toast.success(`${inviteEmail} invité`);
  };

  const handleCreate = async () => {
    // Re-verify workspace exists directly from DB
    const { data: { user: currentUser } } = await supabase.auth.getUser();
    if (!currentUser) { toast.error("Veuillez vous connecter"); navigate("/login"); return; }

    let { data: ws } = await supabase
      .from("workspaces")
      .select("*")
      .eq("owner_id", currentUser.id)
      .order("created_at", { ascending: true })
      .limit(1)
      .maybeSingle();

    // Fallback: check as member
    if (!ws) {
      const { data: member } = await supabase
        .from("workspace_members")
        .select("workspace_id, workspaces(*)")
        .eq("user_id", currentUser.id)
        .limit(1)
        .maybeSingle();
      ws = (member as any)?.workspaces ?? null;
    }

    // Last resort: create workspace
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

    if (error || !bb) {
      toast.error(error?.message ?? "Erreur de création");
      setCreating(false);
      return;
    }

    // Section definitions per chapter
    const sectionsByChapter: Record<string, { title: string; type: string }[]> = {
      "Identité": [{ title: "Vision & Mission", type: "default" }, { title: "Valeurs", type: "default" }, { title: "Positionnement", type: "default" }],
      "Logo": [{ title: "Logo principal", type: "logo" }, { title: "Versions", type: "logo" }, { title: "Zone de protection", type: "default" }, { title: "Usages interdits", type: "default" }],
      "Couleurs": [{ title: "Palette principale", type: "colors" }, { title: "Couleurs secondaires", type: "colors" }, { title: "Dégradés", type: "default" }, { title: "Applications couleur", type: "default" }],
      "Typographie": [{ title: "Police primaire", type: "typography" }, { title: "Police secondaire", type: "typography" }, { title: "Hiérarchie", type: "default" }],
      "Iconographie": [{ title: "Style d'icônes", type: "default" }, { title: "Grille", type: "default" }],
      "Photographie": [{ title: "Direction artistique", type: "default" }, { title: "Cadrage", type: "default" }],
      "Mise en page": [{ title: "Grille de mise en page", type: "default" }, { title: "Marges", type: "default" }],
      "Papeterie": [{ title: "Carte de visite", type: "default" }, { title: "En-tête", type: "default" }],
      "Digital": [{ title: "Site web", type: "default" }, { title: "App mobile", type: "default" }],
      "Réseaux sociaux": [{ title: "Templates posts", type: "default" }, { title: "Stories", type: "default" }],
      "Ton de voix": [{ title: "Personnalité", type: "default" }, { title: "Do & Don't", type: "default" }],
      "Applications": [{ title: "Signalétique", type: "default" }, { title: "Goodies", type: "default" }],
    };

    // Insert chapters
    const chaptersToInsert = template.chapters.map((title, i) => ({
      brand_book_id: (bb as any).id,
      title,
      sort_order: i,
    }));

    const { data: insertedChapters } = await supabase
      .from("chapters")
      .insert(chaptersToInsert as any)
      .select();

    // Insert sections for each chapter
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
      await supabase.from("sections").insert(sectionsToInsert as any);
    }

    toast.success(`✓ "${name}" créé avec succès — Bienvenue dans BrandId`);
    navigate(`/brand/${(bb as any).slug}`);
  };

  const inputClass = "w-full rounded-lg border border-border bg-background px-3 py-[9px] text-[13px] text-foreground placeholder:text-muted-foreground/50 focus:border-primary focus:outline-none";
  const labelClass = "block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1.5";

  // Loading state
  if (userLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-muted">
        <div className="space-y-4 w-[320px]">
          <div className="h-4 w-3/4 rounded bg-border animate-pulse" />
          <div className="h-4 w-full rounded bg-border animate-pulse" />
          <div className="h-4 w-1/2 rounded bg-border animate-pulse" />
        </div>
      </div>
    );
  }

  // Error state — no workspace found even after auto-create
  if (!userLoading && !workspace) {
    return (
      <div className="flex h-screen items-center justify-center bg-muted">
        <div className="rounded-2xl border border-border bg-card p-8 text-center max-w-sm">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10 text-destructive text-2xl">⚠️</div>
          <h2 className="text-[18px] font-bold text-foreground mb-1">Workspace non trouvé</h2>
          <p className="text-[13px] text-muted-foreground mb-4">Votre espace de travail n'a pas pu être chargé.</p>
          <div className="flex gap-2 justify-center">
            <Button onClick={() => window.location.reload()} variant="outline" className="text-[12px]">Réessayer</Button>
            <Button asChild className="text-[12px]">
              <a href="mailto:support@brandid.io">Contacter le support</a>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col bg-muted overflow-hidden">
      {/* Header */}
      <header className="sticky top-0 z-[100] flex h-[52px] items-center justify-between border-b border-border bg-card px-4">
        <button onClick={() => navigate("/dashboard")} className="flex items-center gap-2 text-[13px] text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="h-4 w-4" /> Retour
        </button>
        <Link to="/dashboard" className="flex items-center">
          <span className="text-[20px] font-bold text-foreground" style={{ letterSpacing: "-0.01em" }}>brand</span>
          <span className="text-[20px] font-bold text-primary" style={{ letterSpacing: "-0.01em" }}>id</span>
        </Link>
        <div className="w-20" />
      </header>

      {/* Stepper */}
      <div className="flex items-center justify-center gap-0 py-5 bg-card border-b border-border">
        {stepLabels.map((label, i) => (
          <div key={i} className="flex items-center">
            <div className="flex items-center gap-2">
              <div
                className={`flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-bold transition-all ${
                  step > i
                    ? "bg-[#DCFCE7] text-success"
                    : step === i
                    ? "bg-primary text-primary-foreground"
                    : "bg-secondary text-muted-foreground"
                }`}
              >
                {step > i ? <Check className="h-3.5 w-3.5" /> : i + 1}
              </div>
              <span className={`text-[12px] font-medium ${step >= i ? "text-foreground" : "text-muted-foreground"}`}>
                {label}
              </span>
            </div>
            {i < 3 && <div className={`mx-3 h-px w-10 ${step > i ? "bg-success" : "bg-border"}`} />}
          </div>
        ))}
      </div>

      {/* Content + Preview */}
      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-[880px] px-6 py-8 grid gap-6" style={{ gridTemplateColumns: "1fr 260px", alignItems: "start" }}>
          {/* Main content */}
          <div className="animate-scaleIn">
            {/* Step 0 — Project info */}
            {step === 0 && (
              <div className="rounded-2xl border border-border bg-card p-6 space-y-5">
                <div>
                  <h2 className="text-[18px] font-bold text-foreground mb-1" style={{ letterSpacing: "-0.01em" }}>Informations du projet</h2>
                  <p className="text-[12px] text-muted-foreground">Renseignez les détails de base</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className={labelClass}>Nom du projet *</label>
                    <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex: Acme Corp" className={inputClass} />
                  </div>
                  <div>
                    <label className={labelClass}>Nom du client *</label>
                    <input type="text" value={client} onChange={(e) => setClient(e.target.value)} placeholder="Ex: Acme Inc." className={inputClass} />
                  </div>
                </div>

                <div>
                  <label className={labelClass}>Domaine web</label>
                  <input type="text" value={domain} onChange={(e) => setDomain(e.target.value)} placeholder="Ex: acme.com" className={inputClass} />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className={labelClass}>Pays</label>
                    <select value={country} onChange={(e) => setCountry(e.target.value)} className={inputClass}>
                      <option value="">Sélectionner</option>
                      {countries.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className={labelClass}>Secteur</label>
                    <select value={sector} onChange={(e) => setSector(e.target.value)} className={inputClass}>
                      <option value="">Sélectionner</option>
                      {sectors.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                </div>

                <div>
                  <label className={labelClass}>Couleur principale</label>
                  <div className="flex items-center gap-3">
                    <input type="color" value={color} onChange={(e) => setColor(e.target.value)} className="h-9 w-9 cursor-pointer rounded-lg border border-border p-0.5" />
                    <input type="text" value={color} onChange={(e) => setColor(e.target.value)} className={`${inputClass} w-28 uppercase`} maxLength={7} />
                    <div className="h-9 w-9 rounded-lg border border-border" style={{ backgroundColor: color }} />
                  </div>
                </div>
              </div>
            )}

            {/* Step 1 — Template */}
            {step === 1 && (
              <div className="rounded-2xl border border-border bg-card p-6 space-y-5">
                <div>
                  <h2 className="text-[18px] font-bold text-foreground mb-1" style={{ letterSpacing: "-0.01em" }}>Choisir un template</h2>
                  <p className="text-[12px] text-muted-foreground">Sélectionnez la structure de votre brand book</p>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {templates.map((t) => {
                    const selected = selectedTemplate === t.id;
                    return (
                      <button
                        key={t.id}
                        onClick={() => {
                          if (t.pro) { setUpgradeOpen(true); return; }
                          setSelectedTemplate(t.id);
                        }}
                        className={`relative rounded-xl border-2 p-4 text-left transition-all ${
                          t.pro ? "opacity-50 cursor-not-allowed" :
                          selected ? "border-current bg-current/5" : "border-border bg-card hover:border-current/30"
                        }`}
                        style={{ color: t.color } as any}
                        disabled={t.pro}
                      >
                        {t.pro && (
                          <span className="absolute top-3 right-3 inline-flex items-center gap-0.5 rounded-full bg-foreground px-2 py-0.5 text-[9px] font-bold text-background">
                            <Sparkles className="h-2.5 w-2.5" /> Pro
                          </span>
                        )}
                        <div className="h-[3px] w-10 rounded-full mb-3" style={{ backgroundColor: t.color }} />
                        <p className="text-[13px] font-semibold text-foreground">{t.name}</p>
                        <p className="text-[11px] text-muted-foreground">{t.desc}</p>
                        <p className="text-[10px] text-muted-foreground mt-1">{t.chapters.length} chapitres</p>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Step 2 — Access */}
            {step === 2 && (
              <div className="rounded-2xl border border-border bg-card p-6 space-y-5">
                <div>
                  <h2 className="text-[18px] font-bold text-foreground mb-1" style={{ letterSpacing: "-0.01em" }}>Accès et membres</h2>
                  <p className="text-[12px] text-muted-foreground">Invitez des collaborateurs à ce projet</p>
                </div>

                <div className="flex items-end gap-2">
                  <div className="flex-1">
                    <label className={labelClass}>Email</label>
                    <input
                      type="email" value={inviteEmail}
                      onChange={(e) => setInviteEmail(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && addMember()}
                      placeholder="email@exemple.com" className={inputClass}
                    />
                  </div>
                  <div className="w-28">
                    <label className={labelClass}>Rôle</label>
                    <select value={inviteRole} onChange={(e) => setInviteRole(e.target.value)} className={inputClass}>
                      <option value="viewer">Viewer</option>
                      <option value="editor">Éditeur</option>
                      <option value="admin">Admin</option>
                    </select>
                  </div>
                  <Button onClick={addMember} className="h-[38px] rounded-lg bg-primary px-4 text-[12px] font-semibold text-primary-foreground hover:bg-primary/90">
                    Inviter
                  </Button>
                </div>

                {members.length > 0 && (
                  <div className="space-y-2">
                    {members.map((m, i) => (
                      <div key={i} className="flex items-center justify-between rounded-lg border border-border px-3 py-2">
                        <div className="flex items-center gap-2.5">
                          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
                            {m.email.charAt(0).toUpperCase()}
                          </div>
                          <span className="text-[12px] text-foreground">{m.email}</span>
                          <span className="text-[10px] text-muted-foreground capitalize">{m.role}</span>
                        </div>
                        <button onClick={() => setMembers(members.filter((_, j) => j !== i))} className="text-muted-foreground hover:text-destructive transition-colors">
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <p className="text-[11px] text-muted-foreground">Gratuit sur le plan Starter</p>
              </div>
            )}

            {/* Step 3 — Confirmation */}
            {step === 3 && (
              <div className="rounded-2xl border border-border bg-card p-6 space-y-5">
                <div>
                  <h2 className="text-[18px] font-bold text-foreground mb-1" style={{ letterSpacing: "-0.01em" }}>Récapitulatif</h2>
                  <p className="text-[12px] text-muted-foreground">Vérifiez avant de créer</p>
                </div>
                <div className="space-y-3">
                  {[
                    ["Projet", name || "—"],
                    ["Client", client || "—"],
                    ["Template", template.name],
                    ["Chapitres", String(template.chapters.length)],
                    ["Membres", String(1 + members.length)],
                    ["Pays", countries.find((c) => c.value === country)?.label || "—"],
                    ["Secteur", sector || "—"],
                  ].map(([k, v]) => (
                    <div key={k} className="flex items-center justify-between border-b border-border pb-2 last:border-0">
                      <span className="text-[12px] text-muted-foreground">{k}</span>
                      <span className="text-[12px] font-medium text-foreground">{v}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Nav buttons */}
            <div className="mt-6 flex justify-between">
              <button
                onClick={() => step === 0 ? navigate("/dashboard") : setStep(step - 1)}
                className="flex items-center gap-1.5 text-[13px] font-medium text-muted-foreground hover:text-foreground transition-colors"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                {step === 0 ? "Annuler" : "Précédent"}
              </button>
              {step < 3 ? (
                <Button
                  onClick={() => setStep(step + 1)}
                  disabled={!canNext[step]}
                  className="h-9 gap-1.5 rounded-lg bg-primary px-5 text-[13px] font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-40"
                >
                  Suivant <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              ) : (
                <Button
                  onClick={handleCreate}
                  disabled={creating}
                  className="h-9 gap-1.5 rounded-lg bg-foreground px-5 text-[13px] font-semibold text-background hover:bg-foreground/90 disabled:opacity-60"
                >
                  {creating ? (
                    <>
                      <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                        <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" strokeDasharray="60" strokeLinecap="round" />
                      </svg>
                      Création en cours…
                    </>
                  ) : (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      Créer le projet BrandId →
                    </>
                  )}
                </Button>
              )}
            </div>
          </div>

          {/* Live preview */}
          <div className="sticky top-[72px]">
            <div className="rounded-2xl border border-border bg-card overflow-hidden">
              <div className="h-[3px]" style={{ backgroundColor: color }} />
              <div className="p-4">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-2">Aperçu</p>
                <div className="flex items-center gap-2 mb-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg text-[11px] font-bold" style={{ backgroundColor: color + "22", color }}>
                    {name ? name.charAt(0).toUpperCase() : "?"}
                  </div>
                  <div>
                    <p className="text-[13px] font-semibold text-foreground">{name || "Nom du projet"}</p>
                    <div className="flex gap-1">
                      {country && <span className="text-[9px] rounded-full bg-secondary px-1.5 py-0.5 text-muted-foreground">{country}</span>}
                      {sector && <span className="text-[9px] rounded-full bg-secondary px-1.5 py-0.5 text-muted-foreground">{sector}</span>}
                    </div>
                  </div>
                </div>

                <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">Chapitres</p>
                <div className="space-y-1">
                  {template.chapters.map((ch, i) => (
                    <div key={i} className="flex items-center gap-2 rounded-md bg-secondary/50 px-2 py-1">
                      <div className="h-1 w-1 rounded-full" style={{ backgroundColor: color }} />
                      <span className="text-[11px] text-foreground">{ch}</span>
                    </div>
                  ))}
                </div>

                {members.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-border">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">Membres ({1 + members.length})</p>
                    <div className="flex -space-x-1.5">
                      <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-[8px] font-bold text-primary-foreground border-2 border-card">
                        Vous
                      </div>
                      {members.slice(0, 5).map((m, i) => (
                        <div key={i} className="flex h-6 w-6 items-center justify-center rounded-full bg-secondary text-[8px] font-bold text-foreground border-2 border-card">
                          {m.email.charAt(0).toUpperCase()}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <UpgradeModal open={upgradeOpen} onClose={() => setUpgradeOpen(false)} />
    </div>
  );
};

export default BrandWizardPage;
