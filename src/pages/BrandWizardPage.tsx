import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowLeft, ArrowRight, Check, X, Sparkles, Lightbulb, Mail } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useUser } from "@/hooks/useUser";
import { toast } from "sonner";
import UpgradeModal from "@/components/dashboard/UpgradeModal";

const stepLabels = ["Info", "Template", "Members", "Review"];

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
  { value: "US", label: "United States" },
  { value: "GB", label: "United Kingdom" },
  { value: "DE", label: "Germany" },
  { value: "JP", label: "Japan" },
  { value: "FR", label: "France" },
];

const sectors = [
  "Technology", "Fashion", "Automotive", "Food & Beverage",
  "Finance", "Santé", "Éducation", "Retail", "Agroalimentaire", "Immobilier", "Média",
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
  { id: "design-system", name: "Design System", desc: "17 chapitres · façon Atlassian", color: "#8B5CF6", pro: false, chapters: [
    "Identité de marque", "Logo", "Design Tokens", "Couleurs", "Typographie",
    "Espacement", "Grille & Layout", "Iconographie", "Illustrations",
    "Élévation & Ombres", "Bordures & Radius", "Composants", "Patterns",
    "Motion & Animation", "Ton de voix", "Accessibilité", "Applications",
  ] },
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

const quickAddMembers = [
  { name: "Sarah Chen", role: "Art Director", initials: "SC" },
  { name: "Marcus V.", role: "Copywriter", initials: "MV" },
  { name: "Julian D.", role: "Strategist", initials: "JD" },
  { name: "Elena R.", role: "Client Lead", initials: "ER" },
];

const BrandWizardPage = () => {
  const navigate = useNavigate();
  const { workspace, loading: userLoading, user } = useUser();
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
  const [inviteRole, setInviteRole] = useState("editor");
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
    const { data: { user: currentUser } } = await supabase.auth.getUser();
    if (!currentUser) { toast.error("Veuillez vous connecter"); navigate("/login"); return; }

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

    if (error || !bb) {
      toast.error(error?.message ?? "Erreur de création");
      setCreating(false);
      return;
    }

    const sectionsByChapter: Record<string, { title: string; type: string }[]> = {
      "Identité": [{ title: "Vision & Mission", type: "default" }, { title: "Valeurs", type: "default" }, { title: "Positionnement", type: "default" }],
      "Identité de marque": [{ title: "Vision & Mission", type: "default" }, { title: "Valeurs", type: "default" }, { title: "Positionnement", type: "default" }],
      "Logo": [{ title: "Logo principal", type: "logo" }, { title: "Versions", type: "logo" }, { title: "Zone de protection", type: "default" }, { title: "Usages interdits", type: "default" }],
      "Design Tokens": [{ title: "Reference tokens", type: "default" }, { title: "Semantic tokens", type: "default" }, { title: "Component tokens", type: "default" }],
      "Couleurs": [{ title: "Palette principale", type: "colors" }, { title: "Couleurs secondaires", type: "colors" }, { title: "Dégradés", type: "default" }, { title: "Applications couleur", type: "default" }],
      "Typographie": [{ title: "Police primaire", type: "typography" }, { title: "Police secondaire", type: "typography" }, { title: "Hiérarchie", type: "default" }],
      "Espacement": [{ title: "Échelle d'espacement", type: "default" }, { title: "Règles d'usage", type: "default" }],
      "Grille & Layout": [{ title: "Grille de base", type: "default" }, { title: "Breakpoints", type: "default" }],
      "Iconographie": [{ title: "Style d'icônes", type: "default" }, { title: "Grille", type: "default" }],
      "Illustrations": [{ title: "Style", type: "default" }, { title: "Banque", type: "default" }],
      "Élévation & Ombres": [{ title: "Niveaux d'élévation", type: "default" }, { title: "Ombres système", type: "default" }],
      "Bordures & Radius": [{ title: "Échelle de radius", type: "default" }, { title: "Bordures", type: "default" }],
      "Composants": [{ title: "Boutons", type: "default" }, { title: "Inputs", type: "default" }, { title: "Cards", type: "default" }],
      "Patterns": [{ title: "Navigation", type: "default" }, { title: "Formulaires", type: "default" }],
      "Motion & Animation": [{ title: "Easing & durées", type: "default" }, { title: "Micro-interactions", type: "default" }],
      "Accessibilité": [{ title: "Contraste", type: "default" }, { title: "Focus & clavier", type: "default" }],
      "Photographie": [{ title: "Direction artistique", type: "default" }, { title: "Cadrage", type: "default" }],
      "Mise en page": [{ title: "Grille de mise en page", type: "default" }, { title: "Marges", type: "default" }],
      "Papeterie": [{ title: "Carte de visite", type: "default" }, { title: "En-tête", type: "default" }],
      "Digital": [{ title: "Site web", type: "default" }, { title: "App mobile", type: "default" }],
      "Réseaux sociaux": [{ title: "Templates posts", type: "default" }, { title: "Stories", type: "default" }],
      "Ton de voix": [{ title: "Personnalité", type: "default" }, { title: "Do & Don't", type: "default" }],
      "Applications": [{ title: "Signalétique", type: "default" }, { title: "Goodies", type: "default" }],
    };

    const chaptersToInsert = template.chapters.map((title, i) => ({
      brand_book_id: (bb as any).id,
      title,
      sort_order: i,
    }));

    const { data: insertedChapters } = await supabase
      .from("chapters")
      .insert(chaptersToInsert as any)
      .select();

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

    // Audit log: brand book created (best-effort)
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

    toast.success(`✓ "${name}" créé avec succès — Bienvenue dans BrandId`);
    navigate(`/brand/${(bb as any).slug}?new=true`);
  };

  const inputClass = "w-full rounded-[10px] border border-border bg-background px-3.5 py-2.5 text-[13px] text-foreground placeholder:text-muted-foreground/50 focus:border-primary focus:outline-none transition-colors";
  const labelClass = "block text-[12px] font-semibold text-foreground mb-1.5";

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
              <a href="mailto:brandid@galistudioci.com">Contacter le support</a>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col bg-muted overflow-hidden">
      {/* Header */}
      <header className="sticky top-0 z-[100] flex h-[52px] items-center justify-between border-b border-border bg-card px-5">
        <button onClick={() => navigate("/dashboard")} className="flex items-center gap-2 text-[13px] text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="h-4 w-4" /> Retour
        </button>
        <div className="flex items-center gap-2">
          <Link to="/dashboard" className="flex items-center">
            <span className="text-[20px] font-bold text-foreground" style={{ letterSpacing: "-0.01em" }}>brand</span>
            <span className="text-[20px] font-bold text-primary" style={{ letterSpacing: "-0.01em" }}>id</span>
          </Link>
        </div>
        <div className="w-20" />
      </header>

      {/* Stepper */}
      <div className="flex items-center justify-center gap-0 py-5 bg-card border-b border-border">
        {stepLabels.map((label, i) => (
          <div key={i} className="flex items-center">
            <button
              onClick={() => { if (i < step) setStep(i); }}
              className="flex items-center gap-2"
              disabled={i > step}
            >
              <div
                className={`flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-bold transition-all ${
                  step > i
                    ? "bg-success/10 text-success"
                    : step === i
                    ? "bg-primary text-primary-foreground"
                    : "bg-secondary text-muted-foreground"
                }`}
              >
                {step > i ? <Check className="h-3.5 w-3.5" /> : String(i + 1).padStart(2, '0')}
              </div>
              <span className={`text-[12px] font-medium ${step >= i ? "text-foreground" : "text-muted-foreground"}`}>
                {label}
              </span>
            </button>
            {i < 3 && <div className={`mx-3 h-px w-10 ${step > i ? "bg-success" : "bg-border"}`} />}
          </div>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-[880px] px-6 py-8 grid gap-6" style={{ gridTemplateColumns: "1fr 260px", alignItems: "start" }}>
          {/* Main content */}
          <div className="animate-scaleIn">
            {/* Step 0 — Project Identity */}
            {step === 0 && (
              <div className="space-y-5">
                <div className="rounded-[14px] border border-border bg-card p-6 space-y-5" style={{ borderWidth: "0.5px" }}>
                  <div>
                    <h2 className="text-[18px] font-bold text-foreground mb-1" style={{ letterSpacing: "-0.01em" }}>Project Identity</h2>
                    <p className="text-[13px] text-muted-foreground">Define the foundation of your creative project. This information helps us categorize your assets and set up the workspace for your industry.</p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className={labelClass}>Project Name</label>
                      <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex: Acme Corp" className={inputClass} />
                    </div>
                    <div>
                      <label className={labelClass}>Client Name</label>
                      <input type="text" value={client} onChange={(e) => setClient(e.target.value)} placeholder="Ex: Acme Inc." className={inputClass} />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className={labelClass}>Industry</label>
                      <select value={sector} onChange={(e) => setSector(e.target.value)} className={inputClass}>
                        <option value="">Select industry</option>
                        {sectors.map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className={labelClass}>Country</label>
                      <select value={country} onChange={(e) => setCountry(e.target.value)} className={inputClass}>
                        <option value="">Select country</option>
                        {countries.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
                      </select>
                    </div>
                  </div>
                </div>

                {/* Pro Tip */}
                <div className="rounded-[14px] border border-brand-border bg-accent p-4 flex items-start gap-3" style={{ borderWidth: "0.5px" }}>
                  <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                    <Lightbulb className="h-4 w-4 text-primary" />
                  </div>
                  <div>
                    <h4 className="text-[13px] font-semibold text-foreground mb-0.5">Pro Tip</h4>
                    <p className="text-[12px] text-muted-foreground leading-relaxed">Clients can be invited later. For now, ensure the project name is unique within your agency portfolio.</p>
                  </div>
                </div>
              </div>
            )}

            {/* Step 1 — Template */}
            {step === 1 && (
              <div className="rounded-[14px] border border-border bg-card p-6 space-y-5" style={{ borderWidth: "0.5px" }}>
                <div>
                  <h2 className="text-[18px] font-bold text-foreground mb-1" style={{ letterSpacing: "-0.01em" }}>Choisir un template</h2>
                  <p className="text-[13px] text-muted-foreground">Sélectionnez la structure de votre brand book</p>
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

            {/* Step 2 — Collaboration */}
            {step === 2 && (
              <div className="space-y-5">
                <div className="rounded-[14px] border border-border bg-card p-6 space-y-5" style={{ borderWidth: "0.5px" }}>
                  <div>
                    <h2 className="text-[18px] font-bold text-foreground mb-1" style={{ letterSpacing: "-0.01em" }}>Invite your team</h2>
                    <p className="text-[13px] text-muted-foreground">Collaborate with your agency members and clients by inviting them to this project.</p>
                  </div>

                  {/* Invite form */}
                  <div className="flex items-end gap-2">
                    <div className="flex-1">
                      <label className={labelClass}>Email</label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <input
                          type="email" value={inviteEmail}
                          onChange={(e) => setInviteEmail(e.target.value)}
                          onKeyDown={(e) => e.key === "Enter" && addMember()}
                          placeholder="email@example.com" 
                          className={`${inputClass} pl-9`}
                        />
                      </div>
                    </div>
                    <div className="w-36">
                      <label className={labelClass}>Role</label>
                      <select value={inviteRole} onChange={(e) => setInviteRole(e.target.value)} className={inputClass}>
                        <option value="admin">Administrator</option>
                        <option value="editor">Editor</option>
                        <option value="viewer">Viewer</option>
                      </select>
                    </div>
                    <Button onClick={addMember} className="h-[42px] rounded-[10px] bg-primary px-5 text-[13px] font-semibold text-primary-foreground hover:bg-primary/90">
                      Invite
                    </Button>
                  </div>

                  {/* Quick Add */}
                  <div>
                    <h3 className="text-[12px] font-semibold text-muted-foreground uppercase tracking-wider mb-2.5">Quick Add</h3>
                    <div className="grid grid-cols-2 gap-2">
                      {quickAddMembers.map((m) => (
                        <button
                          key={m.name}
                          onClick={() => {
                            toast.info(`Quick Add: ${m.name} — fonctionnalité bientôt disponible`);
                          }}
                          className="flex items-center gap-2.5 p-2.5 rounded-[10px] border border-border bg-card hover:border-primary/30 transition-colors text-left"
                          style={{ borderWidth: "0.5px" }}
                        >
                          <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-[11px] font-bold text-foreground shrink-0">
                            {m.initials}
                          </div>
                          <div>
                            <div className="text-[13px] font-medium text-foreground">{m.name}</div>
                            <div className="text-[11px] text-muted-foreground">{m.role}</div>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Pending Invites */}
                {members.length > 0 && (
                  <div className="rounded-[14px] border border-border bg-card p-5" style={{ borderWidth: "0.5px" }}>
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-[13px] font-semibold text-foreground">Pending Invites</h3>
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-primary/10 text-primary text-[11px] font-bold">
                        {members.length} ACTIVE
                      </span>
                    </div>
                    <div className="space-y-2">
                      {members.map((m, i) => (
                        <div key={i} className="flex items-center justify-between rounded-[10px] border border-border px-3.5 py-2.5" style={{ borderWidth: "0.5px" }}>
                          <div className="flex items-center gap-2.5">
                            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-[11px] font-bold text-primary">
                              {m.email.substring(0, 2).toUpperCase()}
                            </div>
                            <div>
                              <div className="text-[12px] text-foreground font-medium">{m.email}</div>
                              <div className="flex items-center gap-1.5 mt-0.5">
                                <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                                <span className="text-[11px] text-muted-foreground capitalize">{m.role === "admin" ? "Administrator" : m.role === "editor" ? "Editor" : "Viewer"}</span>
                              </div>
                            </div>
                          </div>
                          <button onClick={() => setMembers(members.filter((_, j) => j !== i))} className="text-muted-foreground hover:text-destructive transition-colors p-1 rounded-md hover:bg-destructive/10">
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Project Owner */}
                <div className="rounded-[14px] border border-border bg-muted/50 px-4 py-3 flex items-center gap-3" style={{ borderWidth: "0.5px" }}>
                  <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-[11px] font-bold text-primary-foreground shrink-0">
                    {(user?.user_metadata?.full_name as string)?.charAt(0)?.toUpperCase() || "U"}
                  </div>
                  <div>
                    <div className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Project Owner</div>
                    <div className="text-[13px] font-medium text-foreground">{(user?.user_metadata?.full_name as string) || "You"}</div>
                  </div>
                </div>
              </div>
            )}

            {/* Step 3 — Review */}
            {step === 3 && (
              <div className="rounded-[14px] border border-border bg-card p-6 space-y-5" style={{ borderWidth: "0.5px" }}>
                <div>
                  <h2 className="text-[18px] font-bold text-foreground mb-1" style={{ letterSpacing: "-0.01em" }}>Récapitulatif</h2>
                  <p className="text-[13px] text-muted-foreground">Vérifiez avant de créer</p>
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
                    <div key={k} className="flex items-center justify-between border-b border-border pb-2 last:border-0" style={{ borderBottomWidth: "0.5px" }}>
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
                {step === 0 ? "Cancel" : `Back to ${stepLabels[step - 1]}`}
              </button>
              {step < 3 ? (
                <Button
                  onClick={() => setStep(step + 1)}
                  disabled={!canNext[step]}
                  className="h-9 gap-1.5 rounded-[10px] bg-primary px-5 text-[13px] font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-40"
                >
                  Continue to {stepLabels[step + 1]} <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              ) : (
                <Button
                  onClick={handleCreate}
                  disabled={creating}
                  className="h-9 gap-1.5 rounded-[10px] bg-foreground px-5 text-[13px] font-semibold text-background hover:bg-foreground/90 disabled:opacity-60"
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
            <div className="rounded-[14px] border border-border bg-card overflow-hidden" style={{ borderWidth: "0.5px" }}>
              <div className="h-[3px]" style={{ backgroundColor: color }} />
              <div className="p-4">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-2">Aperçu</p>
                <div className="flex items-center gap-2 mb-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg text-[11px] font-bold" style={{ backgroundColor: color + "22", color }}>
                    {name ? name.charAt(0).toUpperCase() : "?"}
                  </div>
                  <div>
                    <p className="text-[13px] font-semibold text-foreground">{name || "Project Name"}</p>
                    <div className="flex gap-1">
                      {country && <span className="text-[9px] rounded-full bg-secondary px-1.5 py-0.5 text-muted-foreground">{countries.find(c => c.value === country)?.label || country}</span>}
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
                        You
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
