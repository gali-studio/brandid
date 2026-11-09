import { useCallback, useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { User, Building, Users, CreditCard, Bell, Shield, LogOut, Sparkles, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { supabase } from "@/integrations/supabase/client";
import { useUser } from "@/hooks/useUser";
import { FEATURES } from "@/config/features";
import { useT } from "@/lib/i18n/LanguageContext";
import { usePageMeta } from "@/hooks/usePageMeta";
import { cn } from "@/lib/utils";

type TabId = "account" | "workspace" | "members" | "billing" | "notifications" | "security";

interface Member {
  id: string;
  name: string;
  email: string;
  role: string;
  initials: string;
  isOwner: boolean;
  status?: string;
}

const PLANS = [
  { name: "Starter", price: "Gratuit", id: "starter", features: ["5 brand books", "3 collaborateurs", "Templates de base"] },
  { name: "Pro", price: "10€/mois", id: "pro", features: ["Brand books illimités", "5 collaborateurs", "Live CDN Links", "Analytics"] },
  { name: "Studio", price: "22€/mois", id: "studio", features: ["Tout Pro +", "Collaborateurs illimités", "API & Webhooks", "Marque blanche"] },
  { name: "Bespoke", price: "Sur devis", id: "bespoke", features: ["Tout Studio +", "SLA", "Onboarding dédié"] },
];

const NOTIF_PREFS_KEY = "brandid:notif_prefs";

const SettingsPage = () => {
  usePageMeta({ title: "Paramètres", robots: "noindex, nofollow" });
  const t = useT("settings");
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, workspace, subscription } = useUser();

  const TABS: { id: TabId; label: string; icon: typeof User }[] = [
    { id: "account", label: "Mon compte", icon: User },
    { id: "workspace", label: "Workspace", icon: Building },
    ...(FEATURES.editorInvites ? [{ id: "members" as TabId, label: "Membres", icon: Users }] : []),
    ...(FEATURES.legacyBilling ? [{ id: "billing" as TabId, label: "Facturation", icon: CreditCard }] : []),
    { id: "notifications", label: "Notifications", icon: Bell },
    { id: "security", label: "Sécurité", icon: Shield },
  ];

  const requestedTab = searchParams.get("tab") as TabId | null;
  const initialTab: TabId = requestedTab && TABS.some((tab) => tab.id === requestedTab) ? requestedTab : "account";
  const [activeTab, setActiveTab] = useState<TabId>(initialTab);

  // Account
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [savingAccount, setSavingAccount] = useState(false);

  // Workspace
  const [workspaceName, setWorkspaceName] = useState("");
  const [savingWs, setSavingWs] = useState(false);

  // Members
  const [members, setMembers] = useState<Member[]>([]);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<"viewer" | "editor" | "admin">("viewer");
  const [inviting, setInviting] = useState(false);
  const [loadingMembers, setLoadingMembers] = useState(true);

  // Notifications prefs
  const [notifPrefs, setNotifPrefs] = useState({
    validations: true,
    members: true,
    product: true,
    marketing: false,
  });

  // Security
  const [newPassword, setNewPassword] = useState("");
  const [savingPwd, setSavingPwd] = useState(false);

  useEffect(() => {
    if (workspace) setWorkspaceName(workspace.name);
  }, [workspace]);

  useEffect(() => {
    if (user) {
      const fullName = (user.user_metadata?.full_name as string) || "";
      const parts = fullName.split(" ");
      setFirstName(parts[0] || "");
      setLastName(parts.slice(1).join(" ") || "");
      setPhone((user.user_metadata?.phone as string) || "");
    }
  }, [user]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(NOTIF_PREFS_KEY);
      if (raw) setNotifPrefs(JSON.parse(raw));
    } catch {}
  }, []);

  const fetchMembers = useCallback(async () => {
    if (!workspace || !user) return;
    setLoadingMembers(true);

    const { data: ownerProfile } = await supabase
      .from("profiles")
      .select("id, full_name")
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

    const { data: membersData } = await supabase
      .from("workspace_members")
      .select("*")
      .eq("workspace_id", workspace.id);

    const others: Member[] = [];
    for (const m of membersData ?? []) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("full_name")
        .eq("id", m.user_id)
        .maybeSingle();
      const name = profile?.full_name || m.invited_email || "Membre";
      const initials = name.split(" ").map((w: string) => w[0]).join("").toUpperCase().slice(0, 2);
      others.push({
        id: m.id,
        name,
        email: m.invited_email || "",
        role: m.role.charAt(0).toUpperCase() + m.role.slice(1),
        initials,
        isOwner: false,
        status: (m as any).status,
      });
    }
    setMembers([ownerMember, ...others]);
    setLoadingMembers(false);
  }, [workspace, user]);

  useEffect(() => {
    fetchMembers();
  }, [fetchMembers]);

  // ── Handlers ──
  const handleSaveAccount = async () => {
    if (!user) return;
    setSavingAccount(true);
    const fullName = `${firstName} ${lastName}`.trim();
    const { error: authErr } = await supabase.auth.updateUser({
      data: { full_name: fullName, phone },
    });
    if (!authErr) {
      await supabase.from("profiles").update({ full_name: fullName }).eq("id", user.id);
    }
    setSavingAccount(false);
    if (authErr) toast.error(authErr.message);
    else toast.success("Profil mis à jour");
  };

  const handleSaveWorkspace = async () => {
    if (!workspace) return;
    setSavingWs(true);
    const { error } = await supabase.from("workspaces").update({ name: workspaceName }).eq("id", workspace.id);
    setSavingWs(false);
    if (error) toast.error(error.message);
    else toast.success("Workspace mis à jour");
  };

  const handleInvite = async () => {
    if (!inviteEmail || !workspace || !user) return;
    setInviting(true);
    const { data: inserted, error } = await supabase
      .from("workspace_members")
      .insert({
        workspace_id: workspace.id,
        user_id: user.id,
        role: inviteRole,
        invited_by: user.id,
        invited_email: inviteEmail,
        status: "pending",
      })
      .select()
      .single();

    if (error) {
      setInviting(false);
      toast.error(error.code === "23505" ? "Déjà invité" : error.message);
      return;
    }

    try {
      await supabase.functions.invoke("send-invite-email", {
        body: {
          invitation_token: (inserted as any)?.invitation_token,
          invited_email: inviteEmail,
          workspace_name: workspace.name,
          inviter_name: user.email,
          role: inviteRole,
        },
      });
    } catch {}

    setInviting(false);
    toast.success(`Invitation envoyée à ${inviteEmail}`);
    setInviteEmail("");
    setInviteRole("viewer");
    fetchMembers();
  };

  const handleRemoveMember = async (id: string, name: string) => {
    const { error } = await supabase.from("workspace_members").delete().eq("id", id);
    if (error) toast.error(error.message);
    else {
      toast.success(`${name} retiré·e`);
      fetchMembers();
    }
  };

  const handleUpgradePlan = async (plan: "pro" | "studio" | "bespoke") => {
    if (!workspace) return;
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
        max_projects: limits[plan].projects,
        max_collaborators: limits[plan].collabs,
      })
      .eq("workspace_id", workspace.id);
    if (error) toast.error(error.message);
    else {
      toast.success(`Plan mis à jour vers ${plan}`);
      window.location.reload();
    }
  };

  const updateNotifPref = (key: keyof typeof notifPrefs, val: boolean) => {
    const next = { ...notifPrefs, [key]: val };
    setNotifPrefs(next);
    try {
      localStorage.setItem(NOTIF_PREFS_KEY, JSON.stringify(next));
    } catch {}
    toast.success("Préférences enregistrées");
  };

  const handleChangePassword = async () => {
    if (newPassword.length < 8) {
      toast.error("Le mot de passe doit faire au moins 8 caractères");
      return;
    }
    setSavingPwd(true);
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    setSavingPwd(false);
    if (error) toast.error(error.message);
    else {
      toast.success("Mot de passe mis à jour");
      setNewPassword("");
    }
  };

  const handleSignOutEverywhere = async () => {
    await supabase.auth.signOut({ scope: "global" } as any);
    navigate("/login");
  };

  const orangeBtn =
    "bg-gradient-to-br from-[#FF6600] to-[#FF8C00] text-white rounded-full px-5 h-9 text-sm font-semibold hover:opacity-95 transition-opacity";

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[#1A1A18]">Paramètres</h1>
        <p className="text-sm text-[#9E9A97] mt-1">Gérez votre compte, workspace et préférences</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-[200px_1fr] gap-6">
        {/* Sidebar tabs */}
        <aside className="bg-white rounded-[20px] p-3 h-fit md:sticky md:top-20">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm cursor-pointer transition-all",
                  active
                    ? "bg-[rgba(255,102,0,0.08)] text-[#FF6600] font-medium"
                    : "text-[#6B6967] hover:bg-[rgba(0,0,0,0.04)]",
                )}
              >
                <Icon size={16} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </aside>

        {/* Content */}
        <div className="flex flex-col gap-5 min-w-0">
          {/* ACCOUNT */}
          {activeTab === "account" && (
            <>
              <div className="bg-white rounded-[20px] p-6">
                <h2 className="font-semibold text-[#1A1A18] mb-6">Informations personnelles</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-xs text-[#6B6967]">Prénom</Label>
                    <Input value={firstName} onChange={(e) => setFirstName(e.target.value)} className="mt-1.5" />
                  </div>
                  <div>
                    <Label className="text-xs text-[#6B6967]">Nom</Label>
                    <Input value={lastName} onChange={(e) => setLastName(e.target.value)} className="mt-1.5" />
                  </div>
                  <div>
                    <Label className="text-xs text-[#6B6967]">Email</Label>
                    <Input value={user?.email ?? ""} disabled className="mt-1.5 opacity-60" />
                  </div>
                  <div>
                    <Label className="text-xs text-[#6B6967]">Téléphone</Label>
                    <Input value={phone} onChange={(e) => setPhone(e.target.value)} className="mt-1.5" />
                  </div>
                </div>
                <button onClick={handleSaveAccount} disabled={savingAccount} className={`${orangeBtn} mt-6 disabled:opacity-50`}>
                  {savingAccount ? "Enregistrement…" : "Enregistrer"}
                </button>
              </div>

              <div className="bg-white rounded-[20px] p-6">
                <h2 className="font-semibold text-[#1A1A18] mb-4">Avatar</h2>
                <div className="flex items-center gap-4">
                  <div className="w-20 h-20 rounded-full bg-[#FF6600] text-white text-2xl font-bold flex items-center justify-center">
                    {(firstName.charAt(0) || user?.email?.charAt(0) || "?").toUpperCase()}
                  </div>
                  <button
                    onClick={() => toast("Upload d'avatar bientôt disponible")}
                    className="rounded-full border border-[rgba(0,0,0,0.08)] px-4 py-2 text-sm text-[#6B6967] hover:bg-[rgba(0,0,0,0.02)]"
                  >
                    Changer
                  </button>
                </div>
              </div>
            </>
          )}

          {/* WORKSPACE */}
          {activeTab === "workspace" && (
            <div className="bg-white rounded-[20px] p-6">
              <h2 className="font-semibold text-[#1A1A18] mb-6">Workspace</h2>
              <div className="space-y-4 max-w-md">
                <div>
                  <Label className="text-xs text-[#6B6967]">Nom du workspace</Label>
                  <Input value={workspaceName} onChange={(e) => setWorkspaceName(e.target.value)} className="mt-1.5" />
                </div>
              </div>
              <button onClick={handleSaveWorkspace} disabled={savingWs} className={`${orangeBtn} mt-6 disabled:opacity-50`}>
                {savingWs ? "Enregistrement…" : "Enregistrer"}
              </button>
            </div>
          )}

          {/* MEMBERS */}
          {FEATURES.editorInvites && activeTab === "members" && (
            <>
              <div className="bg-white rounded-[20px] p-6">
                <h2 className="font-semibold text-[#1A1A18] mb-4">Inviter un membre</h2>
                <div className="flex flex-col sm:flex-row gap-2">
                  <Input
                    type="email"
                    placeholder="email@exemple.com"
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                    className="flex-1"
                  />
                  <select
                    value={inviteRole}
                    onChange={(e) => setInviteRole(e.target.value as any)}
                    className="rounded-full bg-[#F5F4F2] px-4 py-2 text-sm focus:outline-none"
                  >
                    <option value="viewer">Lecteur</option>
                    <option value="editor">Éditeur</option>
                    <option value="admin">Admin</option>
                  </select>
                  <button onClick={handleInvite} disabled={inviting || !inviteEmail} className={`${orangeBtn} disabled:opacity-50`}>
                    {inviting ? "Envoi…" : "Inviter"}
                  </button>
                </div>
              </div>

              <div className="bg-white rounded-[20px] p-6">
                <h2 className="font-semibold text-[#1A1A18] mb-4">Membres ({members.length})</h2>
                {loadingMembers ? (
                  <div className="text-sm text-[#9E9A97]">Chargement…</div>
                ) : (
                  <div className="space-y-2">
                    {members.map((m) => (
                      <div key={m.id} className="flex items-center gap-3 py-2 border-b border-[rgba(0,0,0,0.04)] last:border-0">
                        <div className="w-9 h-9 rounded-full bg-[#FF6600] text-white text-xs font-bold flex items-center justify-center">
                          {m.initials}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-medium text-[#1A1A18] truncate">{m.name}</div>
                          <div className="text-xs text-[#9E9A97] truncate">{m.email}</div>
                        </div>
                        {m.status === "pending" && !m.isOwner && (
                          <span className="text-[10px] font-semibold rounded-full px-2 py-0.5 bg-[rgba(217,119,6,0.1)] text-[#d97706]">
                            En attente
                          </span>
                        )}
                        <span className="text-[10px] font-medium text-[#6B6967] bg-[#F5F4F2] rounded-full px-2 py-0.5">
                          {m.role}
                        </span>
                        {!m.isOwner && (
                          <button
                            onClick={() => handleRemoveMember(m.id, m.name)}
                            className="text-[#9E9A97] hover:text-[#dc2626] p-1.5"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}

          {/* BILLING */}
          {FEATURES.legacyBilling && activeTab === "billing" && (
            <>
              <div className="bg-white rounded-[20px] p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <div className="text-xs uppercase tracking-wide text-[#9E9A97] mb-1">Plan actuel</div>
                    <div className="text-2xl font-bold text-[#1A1A18]">
                      {(subscription?.plan ?? "starter").charAt(0).toUpperCase() + (subscription?.plan ?? "starter").slice(1)}
                    </div>
                  </div>
                  <span className="inline-flex items-center text-xs font-semibold rounded-full px-2.5 py-1 bg-[rgba(22,163,74,0.1)] text-[#16a34a]">
                    {subscription?.status ?? "active"}
                  </span>
                </div>
                <div className="text-sm text-[#6B6967]">
                  {subscription?.max_projects ?? 5} projets · {subscription?.max_collaborators ?? 3} collaborateurs
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {PLANS.map((p) => {
                  const isCurrent = (subscription?.plan ?? "starter") === p.id;
                  return (
                    <div
                      key={p.id}
                      className={cn(
                        "bg-white rounded-[20px] p-5",
                        isCurrent && "ring-1 ring-[#FF6600]",
                      )}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <div className="font-bold text-[#1A1A18]">{p.name}</div>
                        {isCurrent && (
                          <span className="text-[10px] font-bold text-[#FF6600] bg-[rgba(255,102,0,0.08)] rounded-full px-2 py-0.5">
                            Actuel
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-[#9E9A97] mb-3">{p.price}</div>
                      <ul className="space-y-1.5 mb-4">
                        {p.features.map((f) => (
                          <li key={f} className="text-xs text-[#6B6967] flex items-start gap-1.5">
                            <span className="w-1 h-1 rounded-full bg-[#FF6600] mt-1.5 flex-shrink-0" />
                            {f}
                          </li>
                        ))}
                      </ul>
                      {!isCurrent && p.id !== "starter" && (
                        <button
                          onClick={() => handleUpgradePlan(p.id as any)}
                          className="w-full text-xs font-semibold text-[#FF6600] hover:underline inline-flex items-center justify-center gap-1"
                        >
                          <Sparkles size={12} /> Passer au {p.name}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="bg-white rounded-[20px] p-6">
                <h2 className="font-semibold text-[#1A1A18] mb-2">Historique de facturation</h2>
                <p className="text-sm text-[#9E9A97]">Aucun paiement enregistré pour le moment.</p>
              </div>
            </>
          )}

          {/* NOTIFICATIONS */}
          {activeTab === "notifications" && (
            <div className="bg-white rounded-[20px] p-6">
              <h2 className="font-semibold text-[#1A1A18] mb-6">Préférences de notifications</h2>
              <div className="space-y-4">
                {[
                  { key: "validations" as const, label: "Validations client", desc: "Quand un client approuve ou demande une révision" },
                  { key: "members" as const, label: "Nouveaux membres", desc: "Invitations acceptées et nouveaux collaborateurs" },
                  { key: "product" as const, label: "Mise à jour produit", desc: "Nouveautés et améliorations de BrandId" },
                  { key: "marketing" as const, label: "Emails marketing", desc: "Conseils, articles de blog et offres" },
                ].map((row) => (
                  <div key={row.key} className="flex items-center justify-between py-3 border-b border-[rgba(0,0,0,0.04)] last:border-0">
                    <div>
                      <div className="text-sm font-medium text-[#1A1A18]">{row.label}</div>
                      <div className="text-xs text-[#9E9A97] mt-0.5">{row.desc}</div>
                    </div>
                    <Switch
                      checked={notifPrefs[row.key]}
                      onCheckedChange={(v) => updateNotifPref(row.key, v)}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SECURITY */}
          {activeTab === "security" && (
            <>
              <div className="bg-white rounded-[20px] p-6">
                <h2 className="font-semibold text-[#1A1A18] mb-6">Changer mon mot de passe</h2>
                <div className="space-y-4 max-w-md">
                  <div>
                    <Label className="text-xs text-[#6B6967]">Nouveau mot de passe</Label>
                    <Input
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="mt-1.5"
                      placeholder="Minimum 8 caractères"
                    />
                  </div>
                </div>
                <button
                  onClick={handleChangePassword}
                  disabled={savingPwd || !newPassword}
                  className={`${orangeBtn} mt-6 disabled:opacity-50`}
                >
                  {savingPwd ? "Enregistrement…" : "Mettre à jour"}
                </button>
              </div>

              <div className="bg-white rounded-[20px] p-6">
                <h2 className="font-semibold text-[#1A1A18] mb-2">Sessions actives</h2>
                <p className="text-xs text-[#9E9A97] mb-4">
                  Vous êtes actuellement connecté·e sur cet appareil.
                </p>
                <button
                  onClick={handleSignOutEverywhere}
                  className="rounded-full border border-[rgba(220,38,38,0.2)] text-[#dc2626] px-4 py-2 text-sm hover:bg-[rgba(220,38,38,0.05)] inline-flex items-center gap-2"
                >
                  <LogOut size={14} /> Se déconnecter partout
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
