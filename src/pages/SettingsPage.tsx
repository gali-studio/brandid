import { useCallback, useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { User, Building, Users, CreditCard, Shield, LogOut, Sparkles, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useUser } from "@/hooks/useUser";
import { FEATURES } from "@/config/features";
import { useT } from "@/lib/i18n/LanguageContext";
import { usePageMeta } from "@/hooks/usePageMeta";
import { cn } from "@/lib/utils";

type TabId = "account" | "workspace" | "members" | "billing" | "security";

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

const SettingsPage = () => {
  usePageMeta({ title: "Paramètres", robots: "noindex, nofollow" });
  const t = useT("settings");
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, workspace, subscription } = useUser();

  const TABS: { id: TabId; label: string; icon: typeof User }[] = [
    { id: "account", label: "Mon compte", icon: User },
    { id: "workspace", label: "Espace de travail", icon: Building },
    ...(FEATURES.editorInvites ? [{ id: "members" as TabId, label: "Membres", icon: Users }] : []),
    ...(FEATURES.legacyBilling ? [{ id: "billing" as TabId, label: "Facturation", icon: CreditCard }] : []),
    { id: "security", label: "Sécurité", icon: Shield },
  ];

  const requestedTab = searchParams.get("tab") as TabId | null;
  // L'adresse décide de l'onglet : le menu du compte et le bouton Précédent restent justes.
  const activeTab: TabId = requestedTab && TABS.some((tab) => tab.id === requestedTab) ? requestedTab : "account";
  const setActiveTab = (tab: TabId) => setSearchParams({ tab }, { replace: true });

  // Account
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [savingAccount, setSavingAccount] = useState(false);

  // Workspace
  const [workspaceName, setWorkspaceName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [savingWs, setSavingWs] = useState(false);

  // Members
  const [members, setMembers] = useState<Member[]>([]);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<"viewer" | "editor" | "admin">("viewer");
  const [inviting, setInviting] = useState(false);
  const [loadingMembers, setLoadingMembers] = useState(true);


  // Security
  const [newPassword, setNewPassword] = useState("");
  const [savingPwd, setSavingPwd] = useState(false);

  useEffect(() => {
    if (workspace) {
      setWorkspaceName(workspace.name);
      setContactEmail(workspace.contact_email ?? "");
    }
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

  const handleChangeEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    const { error } = await supabase.auth.updateUser({ email: newEmail.trim() });
    if (error) return void toast.error(error.message);
    toast.success("Confirmez le changement avec le lien reçu par email");
    setNewEmail("");
  };

  const handleSaveWorkspace = async () => {
    if (!workspace) return;
    if (contactEmail.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail.trim())) return void toast.error("L'email de contact n'est pas valide.");
    setSavingWs(true);
    const { error } = await supabase.from("workspaces").update({ name: workspaceName, contact_email: contactEmail.trim() || null }).eq("id", workspace.id);
    setSavingWs(false);
    if (error) toast.error(error.message);
    else toast.success("Espace de travail mis à jour");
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

  const saveBtn =
    "bg-ink text-white rounded-full px-5 h-11 md:h-10 text-sm font-semibold hover:opacity-85 transition-opacity";

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-object font-semibold text-ink">Paramètres</h1>
        <p className="text-sm text-ink-faint mt-1">Votre compte, votre espace de travail et la sécurité</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-[200px_1fr] gap-6">
        {/* Sidebar tabs */}
        <aside className="flex h-fit gap-1 overflow-x-auto rounded-xl bg-white border border-line p-2 md:sticky md:top-20 md:block md:p-3">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "flex min-h-11 shrink-0 items-center gap-3 px-3 rounded-xl md:w-full text-sm cursor-pointer transition-all",
                  active
                    ? "relative bg-inset font-semibold text-ink before:absolute before:bottom-0 before:left-3 before:right-3 before:h-0.5 before:bg-brand md:before:bottom-auto md:before:left-0 md:before:right-auto md:before:h-5 md:before:w-0.5"
                    : "text-ink-soft hover:bg-line-soft",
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
              <div className="bg-white rounded-xl border border-line p-6">
                <h2 className="font-semibold text-ink mb-6">Informations personnelles</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="first-name" className="text-small text-ink">Prénom</Label>
                    <Input id="first-name" value={firstName} onChange={(e) => setFirstName(e.target.value)} className="mt-1.5" />
                  </div>
                  <div>
                    <Label htmlFor="last-name" className="text-small text-ink">Nom</Label>
                    <Input id="last-name" value={lastName} onChange={(e) => setLastName(e.target.value)} className="mt-1.5" />
                  </div>
                  <div>
                    <Label htmlFor="phone" className="text-small text-ink">Téléphone</Label>
                    <Input id="phone" value={phone} onChange={(e) => setPhone(e.target.value)} className="mt-1.5" />
                  </div>
                </div>
                <button onClick={handleSaveAccount} disabled={savingAccount} className={`${saveBtn} mt-6 disabled:opacity-50`}>
                  {savingAccount ? "Enregistrement…" : "Enregistrer"}
                </button>
              </div>

              <form onSubmit={handleChangeEmail} className="rounded-xl bg-white border border-line p-6">
                <h2 className="font-semibold text-ink">Adresse email</h2>
                <p className="mt-1 text-small text-ink-soft">Adresse actuelle : {user?.email}</p>
                <div className="mt-4 max-w-md">
                  <Label htmlFor="new-email" className="text-small text-ink">Nouvelle adresse</Label>
                  <Input id="new-email" type="email" autoComplete="email" value={newEmail} onChange={(e) => setNewEmail(e.target.value)} className="mt-1.5" />
                </div>
                <Button type="submit" variant="outline" disabled={!newEmail.trim()} className="mt-4">Changer l'adresse</Button>
              </form>
            </>
          )}

          {/* WORKSPACE */}
          {activeTab === "workspace" && (
            <div className="bg-white rounded-xl border border-line p-6">
              <h2 className="font-semibold text-ink mb-6">Espace de travail</h2>
              <div className="space-y-4 max-w-md">
                <div>
                  <Label htmlFor="workspace-name" className="text-small text-ink">Nom de l'agence ou du studio</Label>
                  <Input id="workspace-name" value={workspaceName} onChange={(e) => setWorkspaceName(e.target.value)} className="mt-1.5" />
                </div>
                <div>
                  <Label htmlFor="workspace-contact" className="text-small text-ink">Email de contact pour vos clients</Label>
                  <Input id="workspace-contact" type="email" placeholder="contact@votre-agence.com" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} aria-describedby="workspace-contact-hint" className="mt-1.5" />
                  <p id="workspace-contact-hint" className="mt-1.5 text-small text-ink-soft">Affiché publiquement, avec le nom ci-dessus, si la licence d'une marque expire. Laissez vide pour ne montrer que le nom.</p>
                </div>
              </div>
              <button onClick={handleSaveWorkspace} disabled={savingWs} className={`${saveBtn} mt-6 disabled:opacity-50`}>
                {savingWs ? "Enregistrement…" : "Enregistrer"}
              </button>
            </div>
          )}

          {/* MEMBERS */}
          {FEATURES.editorInvites && activeTab === "members" && (
            <>
              <div className="bg-white rounded-xl border border-line p-6">
                <h2 className="font-semibold text-ink mb-4">Inviter un membre</h2>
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
                    className="rounded-full bg-inset px-4 py-2 text-sm focus:outline-none"
                  >
                    <option value="viewer">Lecteur</option>
                    <option value="editor">Éditeur</option>
                    <option value="admin">Admin</option>
                  </select>
                  <button onClick={handleInvite} disabled={inviting || !inviteEmail} className={`${saveBtn} disabled:opacity-50`}>
                    {inviting ? "Envoi…" : "Inviter"}
                  </button>
                </div>
              </div>

              <div className="bg-white rounded-xl border border-line p-6">
                <h2 className="font-semibold text-ink mb-4">Membres ({members.length})</h2>
                {loadingMembers ? (
                  <div className="text-sm text-ink-faint">Chargement…</div>
                ) : (
                  <div className="space-y-2">
                    {members.map((m) => (
                      <div key={m.id} className="flex items-center gap-3 py-2 border-b border-line last:border-0">
                        <div className="w-9 h-9 rounded-full bg-ink text-white text-xs font-bold flex items-center justify-center">
                          {m.initials}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-medium text-ink truncate">{m.name}</div>
                          <div className="text-xs text-ink-faint truncate">{m.email}</div>
                        </div>
                        {m.status === "pending" && !m.isOwner && (
                          <span className="text-xs font-semibold rounded-full px-2 py-0.5 bg-warning-soft text-warning">
                            En attente
                          </span>
                        )}
                        <span className="text-xs font-medium text-ink-soft bg-inset rounded-full px-2 py-0.5">
                          {m.role}
                        </span>
                        {!m.isOwner && (
                          <button
                            onClick={() => handleRemoveMember(m.id, m.name)}
                            className="text-ink-faint hover:text-danger p-1.5"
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
              <div className="bg-white rounded-xl border border-line p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <div className="text-xs uppercase tracking-wide text-ink-faint mb-1">Plan actuel</div>
                    <div className="text-2xl font-bold text-ink">
                      {(subscription?.plan ?? "starter").charAt(0).toUpperCase() + (subscription?.plan ?? "starter").slice(1)}
                    </div>
                  </div>
                  <span className="inline-flex items-center text-xs font-semibold rounded-full px-2.5 py-1 bg-success-soft text-success">
                    {subscription?.status ?? "active"}
                  </span>
                </div>
                <div className="text-sm text-ink-soft">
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
                        "bg-white rounded-xl border border-line p-5",
                        isCurrent && "ring-1 ring-brand",
                      )}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <div className="font-bold text-ink">{p.name}</div>
                        {isCurrent && (
                          <span className="text-xs font-bold text-brand-ink bg-brand-soft rounded-full px-2 py-0.5">
                            Actuel
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-ink-faint mb-3">{p.price}</div>
                      <ul className="space-y-1.5 mb-4">
                        {p.features.map((f) => (
                          <li key={f} className="text-xs text-ink-soft flex items-start gap-1.5">
                            <span className="w-1 h-1 rounded-full bg-brand mt-1.5 flex-shrink-0" />
                            {f}
                          </li>
                        ))}
                      </ul>
                      {!isCurrent && p.id !== "starter" && (
                        <button
                          onClick={() => handleUpgradePlan(p.id as any)}
                          className="w-full text-xs font-semibold text-brand-ink hover:underline inline-flex items-center justify-center gap-1"
                        >
                          <Sparkles size={12} /> Passer au {p.name}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="bg-white rounded-xl border border-line p-6">
                <h2 className="font-semibold text-ink mb-2">Historique de facturation</h2>
                <p className="text-sm text-ink-faint">Aucun paiement enregistré pour le moment.</p>
              </div>
            </>
          )}

          {/* SECURITY */}
          {activeTab === "security" && (
            <>
              <div className="bg-white rounded-xl border border-line p-6">
                <h2 className="font-semibold text-ink mb-6">Changer mon mot de passe</h2>
                <div className="space-y-4 max-w-md">
                  <div>
                    <Label htmlFor="new-password" className="text-small text-ink">Nouveau mot de passe</Label>
                    <Input id="new-password"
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
                  className={`${saveBtn} mt-6 disabled:opacity-50`}
                >
                  {savingPwd ? "Enregistrement…" : "Mettre à jour"}
                </button>
              </div>

              <div className="bg-white rounded-xl border border-line p-6">
                <h2 className="font-semibold text-ink mb-2">Session</h2>
                <p className="text-xs text-ink-faint mb-4">
                  Déconnecte tous les appareils où votre compte est ouvert.
                </p>
                <button
                  onClick={handleSignOutEverywhere}
                  className="rounded-full border border-danger/30 text-danger px-5 min-h-11 text-sm hover:bg-danger-soft inline-flex items-center gap-2"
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
