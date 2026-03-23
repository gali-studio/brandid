import { useState, useEffect, useCallback } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import TopBar from "@/components/shared/TopBar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Building2, Users, CreditCard, Puzzle, Code, LogOut, Download, Sparkles, Trash2, Eye, EyeOff, Copy, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useUser } from "@/hooks/useUser";
import { cn } from "@/lib/utils";
import { useT } from "@/lib/i18n/LanguageContext";

interface Integration {
  id: string;
  name: string;
  emoji: string;
  description: string;
  color: string;
  tier: "starter" | "pro";
  connected: boolean;
  fields?: { key: string; label: string; placeholder: string }[];
}

const INTEGRATIONS: Integration[] = [
  { id: "figma", name: "Figma", emoji: "🎨", description: "Synchronisez vos composants design", color: "#F24E1E", tier: "pro", connected: false, fields: [{ key: "file_key", label: "Clé du fichier Figma", placeholder: "Ex: abc123..." }, { key: "team_id", label: "ID équipe", placeholder: "Ex: 12345" }] },
  { id: "canva", name: "Canva", emoji: "🖌", description: "Importez votre Brand Kit Canva", color: "#00C4CC", tier: "pro", connected: false },
  { id: "drive", name: "Google Drive", emoji: "📁", description: "Synchronisez un dossier Drive", color: "#4285F4", tier: "starter", connected: false, fields: [{ key: "folder_id", label: "ID du dossier Drive", placeholder: "Ex: 1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs" }] },
  { id: "slack", name: "Slack", emoji: "💬", description: "Notifications de validation", color: "#4A154B", tier: "starter", connected: false, fields: [{ key: "webhook", label: "URL Webhook", placeholder: "https://hooks.slack.com/..." }, { key: "channel", label: "Channel", placeholder: "#brand-updates" }] },
  { id: "notion", name: "Notion", emoji: "📝", description: "Exportez vos guidelines vers Notion", color: "#000000", tier: "pro", connected: false, fields: [{ key: "page_id", label: "ID de la page Notion", placeholder: "Ex: abc123..." }] },
  { id: "zapier", name: "Zapier", emoji: "⚡", description: "Automatisez vos workflows", color: "#FF4A00", tier: "starter", connected: false, fields: [{ key: "webhook", label: "URL Webhook Zapier", placeholder: "https://hooks.zapier.com/..." }] },
  { id: "adobe", name: "Adobe CC", emoji: "🔴", description: "Utilisez vos assets dans Creative Cloud", color: "#FF0000", tier: "pro", connected: false },
  { id: "webhook", name: "Custom Webhook", emoji: "🔗", description: "Envoyez des événements à votre API", color: "#6B7280", tier: "starter", connected: false, fields: [{ key: "url", label: "URL", placeholder: "https://api.example.com/hook" }, { key: "secret", label: "Secret HMAC", placeholder: "whsec_..." }] },
];

const EXPORTS = [
  { label: "⬇ Assets ZIP", format: "ZIP" },
  { label: "● Palette .ASE", format: "ASE" },
  { label: "T Variables CSS", format: "CSS" },
  { label: "◈ Brand Book PDF", format: "PDF" },
];

interface Member {
  id: string;
  name: string;
  email: string;
  role: string;
  initials: string;
  isOwner: boolean;
  status?: string;
}

const plans = [
  { name: "Starter", price: "Gratuit", current: true, features: ["5 brand books", "3 collaborateurs", "Templates de base", "Lien public"] },
  { name: "Pro", price: "8 000 FCFA/mois", current: false, features: ["Brand books illimités", "5 collaborateurs", "Live CDN Links", "Analytics", "Figma + Canva", "Expirations"] },
  { name: "Studio", price: "22 000 FCFA/mois", current: false, features: ["Tout Pro +", "Collaborateurs illimités", "API & Webhooks", "Marque blanche", "Support prioritaire"] },
  { name: "Bespoke", price: "Sur devis", current: false, features: ["Tout Studio +", "SLA", "Onboarding dédié", "Développement sur mesure"] },
];

const SettingsPage = () => {
  const t = useT("settings");

  const settingsTabs = [
    { id: "workspace", label: t("workspace_tab"), icon: Building2 },
    { id: "members", label: t("members_tab"), icon: Users },
    { id: "billing", label: t("billing_tab"), icon: CreditCard },
    { id: "integrations", label: t("integrations_tab"), icon: Puzzle },
    { id: "api", label: t("api_tab"), icon: Code },
  ];
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, workspace, subscription } = useUser();
  const [activeTab, setActiveTab] = useState(searchParams.get("tab") || "workspace");
  const [integrations, setIntegrations] = useState(INTEGRATIONS);
  const [fieldValues, setFieldValues] = useState<Record<string, Record<string, string>>>({});
  const [workspaceName, setWorkspaceName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [savingWs, setSavingWs] = useState(false);
  const [showApiKey, setShowApiKey] = useState(false);
  const [members, setMembers] = useState<Member[]>([]);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<"viewer" | "editor" | "admin">("viewer");
  const [inviting, setInviting] = useState(false);
  const [loadingMembers, setLoadingMembers] = useState(true);

  const fetchMembers = useCallback(async () => {
    if (!workspace || !user) return;
    setLoadingMembers(true);

    // Fetch owner profile
    const { data: ownerProfile } = await supabase
      .from("profiles")
      .select("id, full_name, avatar_url")
      .eq("id", workspace.owner_id)
      .maybeSingle();

    const ownerName = ownerProfile?.full_name || user?.email || "Owner";
    const ownerInitials = ownerName.split(" ").map((w: string) => w[0]).join("").toUpperCase().slice(0, 2);

    const ownerMember: Member = {
      id: workspace.owner_id,
      name: ownerName,
      email: user?.email || "",
      role: "Owner",
      initials: ownerInitials,
      isOwner: true,
    };

    // Fetch workspace members
    const { data: membersData } = await supabase
      .from("workspace_members")
      .select("*")
      .eq("workspace_id", workspace.id);

    const otherMembers: Member[] = [];
    if (membersData) {
      for (const m of membersData) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("full_name")
          .eq("id", m.user_id)
          .maybeSingle();
        const name = profile?.full_name || m.invited_email || "Membre";
        const initials = name.split(" ").map((w: string) => w[0]).join("").toUpperCase().slice(0, 2);
        const roleLabel = m.role === "viewer" ? t("role_viewer") : m.role === "editor" ? t("role_editor") : t("role_admin");
        const memberStatus = (m as any).status || "pending";
        otherMembers.push({
          id: m.id,
          name,
          email: m.invited_email || "",
          role: roleLabel,
          initials,
          isOwner: false,
          status: memberStatus,
        });
      }
    }

    setMembers([ownerMember, ...otherMembers]);
    setLoadingMembers(false);
  }, [workspace, user]);

  useEffect(() => {
    fetchMembers();
  }, [fetchMembers]);

  const handleInvite = async () => {
    if (!inviteEmail || !workspace || !user) return;
    setInviting(true);

    // Insert workspace member (pending, with invited_email and auto-generated token)
    const { data: insertedMember, error } = await supabase
      .from("workspace_members")
      .insert({
        workspace_id: workspace.id,
        user_id: user.id, // placeholder — updated when user accepts
        role: inviteRole,
        invited_by: user.id,
        invited_email: inviteEmail,
        status: "pending",
      } as any)
      .select()
      .single();

    if (error) {
      setInviting(false);
      if (error.code === "23505") toast.error(t("already_invited"));
      else toast.error(error.message);
      return;
    }

    // Call edge function to send invite email
    try {
      const { data: profile } = await supabase
        .from("profiles")
        .select("full_name")
        .eq("id", user.id)
        .maybeSingle();

      await supabase.functions.invoke("send-invite-email", {
        body: {
          invitation_token: (insertedMember as any)?.invitation_token,
          invited_email: inviteEmail,
          workspace_name: workspace.name,
          inviter_name: profile?.full_name || user.email,
          role: inviteRole === "viewer" ? t("role_viewer") : inviteRole === "editor" ? t("role_editor") : t("role_admin"),
        },
      });
    } catch (e) {
      // Email sending is best-effort, don't fail the invitation
      console.warn("Could not send invite email:", e);
    }

    setInviting(false);
    toast.success(`${t("invitation_sent")} ${inviteEmail}`);
    setInviteEmail("");
    setInviteRole("viewer");
    fetchMembers();
  };

  const handleRemoveMember = async (memberId: string, memberName: string) => {
    const { error } = await supabase
      .from("workspace_members")
      .delete()
      .eq("id", memberId);
    if (error) toast.error(error.message);
    else {
      toast.success(`${memberName} ${t("removed")}`);
      fetchMembers();
    }
  };

  useEffect(() => {
    if (workspace) setWorkspaceName(workspace.name);
    if (user?.email) setContactEmail(user.email);
  }, [workspace, user]);

  const handleSaveWorkspace = async () => {
    if (!workspace) return;
    setSavingWs(true);
    const { error } = await supabase
      .from("workspaces")
      .update({ name: workspaceName })
      .eq("id", workspace.id);
    setSavingWs(false);
    if (error) toast.error(error.message);
    else toast.success(t("workspace_updated"));
  };

  const handleConnect = (id: string) => {
    const integ = integrations.find((i) => i.id === id);
    if (!integ) return;
    if (id === "adobe") { window.open("https://exchange.adobe.com/", "_blank"); return; }
    if (["figma", "canva", "drive"].includes(id)) {
      toast(`Redirection OAuth ${integ.name}…`);
    }
    setIntegrations((prev) => prev.map((i) => i.id === id ? { ...i, connected: true } : i));
    toast.success(`${integ.name} connecté`);
  };

  const handleDisconnect = (id: string) => {
    setIntegrations((prev) => prev.map((i) => i.id === id ? { ...i, connected: false } : i));
    toast(`Déconnecté de ${integrations.find((i) => i.id === id)?.name}`);
  };

  const handleTest = (id: string) => {
    if (id === "slack") toast.success("Message de test envoyé ✓");
    else if (id === "notion") toast("Export Notion en cours…");
    else toast.success("Webhook testé ✓");
  };

  const setField = (integId: string, key: string, value: string) => {
    setFieldValues((prev) => ({ ...prev, [integId]: { ...prev[integId], [key]: value } }));
  };

  const handleUpgradePlan = async (plan: "pro" | "studio" | "bespoke") => {
    if (!workspace || !user) return;
    const features: Record<string, Record<string, boolean>> = {
      pro: { cdn_links: true, analytics: true, presentation: true, version_compare: true, integrations_figma: true, integrations_canva: true, api_access: false, white_label: false },
      studio: { cdn_links: true, analytics: true, presentation: true, version_compare: true, integrations_figma: true, integrations_canva: true, api_access: true, white_label: true },
      bespoke: { cdn_links: true, analytics: true, presentation: true, version_compare: true, integrations_figma: true, integrations_canva: true, api_access: true, white_label: true },
    };
    const limits: Record<string, { projects: number; collabs: number }> = {
      pro: { projects: 999, collabs: 5 },
      studio: { projects: 999, collabs: 999 },
      bespoke: { projects: 999, collabs: 999 },
    };
    const { error } = await supabase
      .from("subscriptions")
      .update({
        plan,
        status: plan === "pro" ? "trial" : "active",
        trial_ends_at: plan === "pro" ? new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString() : null,
        max_projects: limits[plan].projects,
        max_collaborators: limits[plan].collabs,
        features: features[plan],
        updated_at: new Date().toISOString(),
      } as any)
      .eq("workspace_id", workspace.id);
    if (error) toast.error(error.message);
    else {
      toast.success(`Plan mis à jour vers ${plan.charAt(0).toUpperCase() + plan.slice(1)} ✓`);
      window.location.reload();
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    navigate("/login");
  };

  const mockApiKey = "brid_sk_live_••••••••••••••••••••••••";

  return (
    <div className="min-h-screen bg-background">
      <TopBar />

      {/* Mobile tab bar */}
      <div className="md:hidden bg-surface-container overflow-x-auto">
        <div className="flex px-2 py-1.5 gap-1 min-w-max">
          {settingsTabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "flex items-center gap-1.5 rounded-lg px-3 py-2 text-[12px] font-medium whitespace-nowrap transition-colors",
                activeTab === tab.id
                  ? "bg-secondary text-foreground font-semibold"
                  : "text-muted-foreground"
              )}
            >
              <tab.icon className="h-3.5 w-3.5" />
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex" style={{ height: "calc(100vh - 52px)" }}>
        {/* Desktop sidebar */}
        <nav className="hidden md:flex w-[220px] shrink-0 flex-col bg-surface-container-low/70 backdrop-blur-[24px] p-3 space-y-1 overflow-y-auto">
          {settingsTabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "relative flex w-full items-center gap-2.5 rounded-[14px] px-3 py-2 text-[13px] transition-colors",
                activeTab === tab.id
                  ? "bg-surface-container-highest font-bold text-foreground before:absolute before:left-0 before:w-1 before:h-6 before:bg-primary-container before:rounded-r-full"
                  : "text-muted-foreground hover:bg-surface-container-high hover:text-foreground"
              )}
            >
              <tab.icon className="h-4 w-4" />
              {tab.label}
            </button>
          ))}
          <div className="pt-4">
            <button
              onClick={handleSignOut}
              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] text-destructive hover:bg-destructive/5 transition-colors"
            >
              <LogOut className="h-4 w-4" />
              {t("sign_out")}
            </button>
          </div>
        </nav>

        {/* Content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6 md:max-w-3xl">
          {/* WORKSPACE */}
          {activeTab === "workspace" && (
            <div className="animate-slideUp space-y-6">
              <div>
              <h2 className="text-[18px] font-bold text-foreground mb-1">{t("workspace_tab")}</h2>
                <p className="text-[13px] text-muted-foreground">{t("workspace_settings_sub")}</p>
              </div>
              <div className="rounded-[14px] bg-surface-container-lowest shadow-[0_12px_40px_rgba(28,27,27,0.04)] p-4 md:p-6 space-y-4">
                <div className="space-y-2">
                  <Label className="text-[12px]">{t("workspace_name")}</Label>
                  <Input value={workspaceName} onChange={(e) => setWorkspaceName(e.target.value)} className="h-9 text-[13px]" />
                </div>
                <div className="space-y-2">
                  <Label className="text-[12px]">{t("contact_email")}</Label>
                  <Input value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} type="email" className="h-9 text-[13px]" />
                </div>
                <Button onClick={handleSaveWorkspace} disabled={savingWs} className="h-8 text-[12px] bg-primary text-primary-foreground hover:bg-primary/90">
                  {savingWs ? t("saving") : t("save")}
                </Button>
              </div>
            </div>
          )}

          {/* MEMBERS */}
          {activeTab === "members" && (
            <div className="animate-slideUp space-y-6">
              <div>
                <h2 className="text-[18px] font-bold text-foreground mb-1">{t("members_tab")}</h2>
                <p className="text-[13px] text-muted-foreground">{t("invite_sub")}</p>
              </div>

              {/* Invite form */}
              <div className="rounded-[14px] bg-surface-container-lowest shadow-[0_12px_40px_rgba(28,27,27,0.04)] p-4 md:p-5 space-y-3">
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Email</label>
                <div className="flex items-center gap-2">
                  <input
                    type="email"
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                    placeholder={t("invite_placeholder")}
                    className="flex-1 rounded-[14px] bg-surface-container-low px-3 py-2 text-[13px] text-foreground placeholder:text-muted-foreground/50 focus:ring-1 focus:ring-primary-container focus:outline-none"
                  />
                  <select
                    value={inviteRole}
                    onChange={(e) => setInviteRole(e.target.value as "viewer" | "editor" | "admin")}
                    className="rounded-[14px] bg-surface-container-low px-3 py-2 text-[13px] text-foreground focus:ring-1 focus:ring-primary-container focus:outline-none"
                  >
                    <option value="viewer">{t("role_viewer")}</option>
                    <option value="editor">{t("role_editor")}</option>
                    <option value="admin">{t("role_admin")}</option>
                  </select>
                  <Button
                    onClick={handleInvite}
                    disabled={inviting || !inviteEmail}
                    className="h-9 px-5 bg-primary text-[13px] font-semibold text-primary-foreground hover:bg-primary/90 rounded-lg"
                  >
                    {inviting ? t("inviting") : t("invite_btn")}
                  </Button>
                </div>
                <p className="text-[11px] text-muted-foreground">
                  {subscription?.plan ? `${t("plan_free")} — ${t("plan_label")} ${subscription.plan.charAt(0).toUpperCase() + subscription.plan.slice(1)}` : `${t("plan_free")} — ${t("plan_label")} Starter`}
                </p>
              </div>

              {/* Members list */}
              {loadingMembers ? (
                <div className="flex items-center justify-center py-8">
                  <div className="h-5 w-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                </div>
              ) : (
                <div className="space-y-2">
                  {members.map((m) => (
                    <div key={m.id} className="flex items-center gap-3 rounded-[14px] bg-surface-container-lowest shadow-[0_12px_40px_rgba(28,27,27,0.04)] p-3">
                      <div className={cn(
                        "flex h-8 w-8 items-center justify-center rounded-full text-[10px] font-bold shrink-0",
                        m.status === "pending" ? "bg-muted text-muted-foreground" : "bg-primary text-primary-foreground"
                      )}>
                        {m.initials}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[13px] font-medium text-foreground truncate">{m.name}</p>
                        <p className="text-[11px] text-muted-foreground truncate">{m.email}</p>
                      </div>
                      {m.status === "pending" && !m.isOwner && (
                        <span className="text-[9px] font-semibold uppercase tracking-wider text-amber-600 bg-amber-50 dark:text-amber-400 dark:bg-amber-950 rounded-full px-2 py-0.5 shrink-0">
                          {t("pending")}
                        </span>
                      )}
                      <span className="text-[10px] font-medium text-muted-foreground rounded-full bg-secondary px-2 py-0.5 shrink-0">
                        {m.role}
                      </span>
                      {!m.isOwner && (
                        <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive hover:bg-destructive/5 shrink-0"
                          onClick={() => handleRemoveMember(m.id, m.name)}>
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* BILLING */}
          {activeTab === "billing" && (
            <div className="animate-slideUp space-y-6">
              <div>
                <h2 className="text-[18px] font-bold text-foreground mb-1">{t("billing_tab")}</h2>
                <p className="text-[13px] text-muted-foreground">{t("change_plan")}</p>
              </div>
              <div className="rounded-[14px] bg-surface-container-lowest shadow-[0_12px_40px_rgba(28,27,27,0.04)] p-4 md:p-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                  <div>
                    <p className="text-[14px] font-semibold text-foreground">
                      {t("plan_label")} {subscription?.plan ? subscription.plan.charAt(0).toUpperCase() + subscription.plan.slice(1) : "Starter"}
                    </p>
                    <p className="text-[12px] text-muted-foreground">
                      {subscription?.plan === "pro" ? "8 000 FCFA/mois" : subscription?.plan === "studio" ? "22 000 FCFA/mois" : subscription?.plan === "bespoke" ? t("plan_quote") : t("plan_free")} — {subscription?.max_projects ?? 5} {t("plan_projects_max")}
                    </p>
                    {subscription?.status === "trial" && subscription?.trial_ends_at && (
                      <p className="text-[11px] text-primary font-medium mt-0.5">
                        {t("free_trial")} {new Date(subscription.trial_ends_at).toLocaleDateString("fr-FR")}
                      </p>
                    )}
                  </div>
                  <span className={cn(
                    "rounded-full px-2.5 py-0.5 text-[10px] font-semibold self-start",
                    subscription?.status === "active" || subscription?.status === "trial"
                      ? "bg-[hsl(142_72%_36%/0.1)] text-[hsl(142,72%,36%)]"
                      : "bg-secondary text-muted-foreground"
                  )}>
                    {subscription?.status === "active" ? t("active_label") : subscription?.status === "trial" ? t("trial_label") : t("current_label")}
                  </span>
                </div>
                <div className="mb-3">
                  <div className="flex items-center justify-between text-[11px] text-muted-foreground mb-1">
                    <span>{t("plan_usage")}</span>
                    <span>{subscription?.max_projects ?? 5} {t("plan_max")}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-border overflow-hidden">
                    <div className="h-full rounded-full bg-primary" style={{ width: "20%" }} />
                  </div>
                </div>
                {(!subscription || subscription.plan === "starter") && (
                  <Button className="h-8 gap-1.5 text-[12px] bg-primary text-primary-foreground hover:bg-primary/90 w-full sm:w-auto"
                    onClick={() => handleUpgradePlan("pro")}>
                    <Sparkles className="h-3 w-3" />
                    {t("upgrade_pro")} — 8 000 FCFA/mois
                  </Button>
                )}
                {subscription?.plan === "pro" && (
                  <Button className="h-8 gap-1.5 text-[12px] bg-foreground text-background hover:bg-foreground/90 w-full sm:w-auto"
                    onClick={() => handleUpgradePlan("studio")}>
                    <Sparkles className="h-3 w-3" />
                    {t("upgrade_studio")} — 22 000 FCFA/mois
                  </Button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 lg:grid-cols-4">
                {plans.map((plan) => {
                  const isCurrent = subscription?.plan === plan.name.toLowerCase();
                  return (
                    <div key={plan.name}
                      className={cn(
                        "rounded-[14px] p-4 transition-all",
                        isCurrent
                          ? "bg-accent/30 shadow-[0_4px_16px_hsl(24_100%_50%/0.12)]"
                          : plan.name === "Pro"
                            ? "bg-surface-container-lowest shadow-[0_12px_40px_rgba(28,27,27,0.04)] ring-1 ring-primary-container/30"
                            : "bg-surface-container-lowest shadow-[0_12px_40px_rgba(28,27,27,0.04)]"
                      )}>
                      <div className="flex items-center justify-between mb-0.5">
                        <p className="text-[13px] font-bold text-foreground">{plan.name}</p>
                        {isCurrent && <span className="text-[9px] font-bold text-primary bg-primary/10 px-1.5 py-0.5 rounded-full">{t("current_label")}</span>}
                      </div>
                      <p className="text-[11px] text-muted-foreground mb-3">{plan.price}</p>
                      <ul className="space-y-1.5">
                        {plan.features.map((f) => (
                          <li key={f} className="flex items-start gap-1.5 text-[11px] text-muted-foreground">
                            <div className="h-1 w-1 rounded-full bg-primary mt-1.5 shrink-0" />
                            {f}
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* INTEGRATIONS */}
          {activeTab === "integrations" && (
            <div className="animate-slideUp space-y-6">
              <div>
                <h2 className="text-[18px] font-bold text-foreground mb-1">{t("integrations_tab")}</h2>
                <p className="text-[13px] text-muted-foreground">{t("integrations_sub")}</p>
              </div>
              <div className="space-y-3">
                {integrations.map((integ) => (
                  <div key={integ.id} className="rounded-[14px] bg-surface-container-lowest shadow-[0_12px_40px_rgba(28,27,27,0.04)] p-3 md:p-4">
                    <div className="flex items-start sm:items-center gap-3 flex-col sm:flex-row">
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <div className="h-10 w-10 rounded-xl flex items-center justify-center text-[20px] shrink-0" style={{ backgroundColor: integ.color + "15" }}>
                          {integ.emoji}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="text-[13px] font-semibold text-foreground">{integ.name}</p>
                            {integ.tier === "pro" && <span className="rounded-full bg-accent px-1.5 py-0.5 text-[9px] font-bold text-accent-foreground">Pro</span>}
                          </div>
                          <p className="text-[11px] text-muted-foreground">{integ.description}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 w-full sm:w-auto">
                        {integ.connected && <span className="text-[10px] font-medium text-success">● {t("connected")}</span>}
                        {integ.connected ? (
                          <button onClick={() => handleDisconnect(integ.id)} className="rounded-lg bg-secondary px-3 py-1.5 text-[11px] font-medium text-foreground hover:bg-secondary/80 transition-colors flex-1 sm:flex-none">
                            {t("disconnect")}
                          </button>
                        ) : (
                          <button onClick={() => handleConnect(integ.id)} className="rounded-lg px-3 py-1.5 text-[11px] font-semibold text-white transition-colors hover:opacity-90 flex-1 sm:flex-none" style={{ backgroundColor: integ.color }}>
                            {t("connect")}
                          </button>
                        )}
                      </div>
                    </div>
                    {integ.connected && integ.fields && (
                      <div className="mt-3 pt-3 space-y-2">
                        {integ.fields.map((field) => (
                          <div key={field.key}>
                            <label className="text-[10px] font-medium text-muted-foreground mb-1 block">{field.label}</label>
                            <input
                              value={fieldValues[integ.id]?.[field.key] || ""}
                              onChange={(e) => setField(integ.id, field.key, e.target.value)}
                              placeholder={field.placeholder}
                              className="w-full rounded-[14px] bg-surface-container-low px-3 py-1.5 text-[12px] focus:outline-none focus:ring-1 focus:ring-primary-container"
                            />
                          </div>
                        ))}
                        <button onClick={() => handleTest(integ.id)} className="rounded-[14px] bg-surface-container-highest px-3 py-1.5 text-[11px] font-medium text-foreground hover:bg-surface-container-high transition-colors mt-1">
                          {t("test")}
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <div>
                <h3 className="text-[15px] font-semibold text-foreground mb-3">{t("exports")}</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {EXPORTS.map((exp) => (
                    <button key={exp.format}
                      onClick={() => toast(`${exp.format} en cours de génération…`)}
                      className="rounded-[14px] bg-surface-container-lowest shadow-[0_12px_40px_rgba(28,27,27,0.04)] p-3 flex items-center gap-2 text-[12px] font-medium text-foreground hover:bg-surface-container-high transition-colors">
                      <Download className="h-4 w-4 text-muted-foreground" />
                      {exp.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* API */}
          {activeTab === "api" && (
            <div className="animate-slideUp space-y-6">
              <div>
                <h2 className="text-[18px] font-bold text-foreground mb-1">{t("api_title")}</h2>
                <p className="text-[13px] text-muted-foreground">{t("api_sub")}</p>
              </div>
              <div className="relative rounded-[14px] bg-surface-container-lowest shadow-[0_12px_40px_rgba(28,27,27,0.04)] p-4 md:p-6 overflow-hidden">
                <div className="absolute inset-0 bg-card/80 backdrop-blur-sm z-10 flex flex-col items-center justify-center p-4 text-center">
                  <span className="text-[32px] mb-2">🔒</span>
                  <p className="text-[14px] font-semibold text-foreground mb-1">{t("api_locked")}</p>
                  <p className="text-[12px] text-muted-foreground mb-3">{t("api_locked_sub")}</p>
                  <Button className="h-8 text-[12px] bg-primary text-primary-foreground hover:bg-primary/90">
                    <Sparkles className="h-3 w-3 mr-1.5" />
                    {t("upgrade_studio")}
                  </Button>
                </div>
                <div className="space-y-4 opacity-40">
                  <div className="space-y-2">
                    <Label className="text-[12px]">{t("api_key")}</Label>
                    <div className="flex gap-2">
                      <Input value={showApiKey ? "brid_sk_live_abc123def456ghi789jkl012" : mockApiKey} readOnly className="h-9 text-[12px] font-mono" />
                      <Button variant="outline" size="icon" className="h-9 w-9 shrink-0" onClick={() => setShowApiKey(!showApiKey)}>
                        {showApiKey ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                      </Button>
                    </div>
                  </div>
                  <Button variant="outline" className="h-8 gap-1.5 text-[12px]">
                    <RefreshCw className="h-3 w-3" />
                    {t("api_regenerate")}
                  </Button>
                  <div className="space-y-2">
                    <Label className="text-[12px]">{t("api_webhooks")}</Label>
                    <p className="text-[12px] text-muted-foreground">{t("api_no_webhooks")}</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default SettingsPage;
