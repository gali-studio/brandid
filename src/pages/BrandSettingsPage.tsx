import { useState, useEffect, useCallback } from "react";
import { useNavigate, useParams, useSearchParams, Link } from "react-router-dom";
import { changeSubject, statusLabel } from "@/lib/blocks";
import { fetchPublicLink } from "@/lib/publicLink";
import { supabase } from "@/integrations/supabase/client";
import { useUser } from "@/hooks/useUser";
import { usePageMeta } from "@/hooks/usePageMeta";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { ChevronRight, X, Mail, Trash2, AlertTriangle, Archive, Copy, Clock, Rocket, Pencil, Plus } from "lucide-react";
import BrandIdentityForm from "@/components/brand/BrandIdentityForm";
import { logChange } from "@/lib/changelog";
import { FEATURES } from "@/config/features";

type Tab = "identity" | "members" | "changelog" | "danger";

interface ChangelogEntry {
  id: string;
  action: string;
  entity_type: string;
  entity_label: string | null;
  user_name: string | null;
  metadata: any;
  created_at: string;
}

interface Member {
  id: string;
  user_id: string;
  role: string;
  status: string;
  invited_email: string | null;
  full_name?: string | null;
  email?: string | null;
}

interface Invitation {
  id: string;
  email: string;
  role: string;
  token: string;
  expires_at: string | null;
  created_at: string;
}

const BrandSettingsPage = () => {
  usePageMeta({ title: "Paramètres du brand book", robots: "noindex, nofollow" });
  const { slug } = useParams();
  const navigate = useNavigate();
  const { subscription } = useUser();
  // « Restaurer », depuis la liste des marques, ouvre directement le bon onglet.
  const [searchParams] = useSearchParams();
  const [tab, setTab] = useState<Tab>(searchParams.get("onglet") === "archiver" ? "danger" : "identity");

  const [brandBook, setBrandBook] = useState<any>(null);
  const [publicLink, setPublicLink] = useState<string | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [loading, setLoading] = useState(true);

  // Invite form
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<"editor" | "viewer">("editor");
  const [inviting, setInviting] = useState(false);

  // Danger
  const [confirmName, setConfirmName] = useState("");
  const [deleting, setDeleting] = useState(false);

  // Changelog
  const [changelog, setChangelog] = useState<ChangelogEntry[]>([]);
  const [loadingChangelog, setLoadingChangelog] = useState(false);

  // Stats
  const [stats, setStats] = useState<{ count: number; lastVisit: string | null }>({ count: 0, lastVisit: null });

  const fetchAll = useCallback(async () => {
    if (!slug) return;
    setLoading(true);
    const { data: bb } = await supabase.from("brand_books").select("*").eq("slug", slug).maybeSingle();
    if (!bb) { setLoading(false); return; }
    setBrandBook(bb);
    void fetchPublicLink(bb.id).then(setPublicLink);

    // Members of the workspace
    const { data: mems } = await supabase
      .from("workspace_members")
      .select("id, user_id, role, status, invited_email")
      .eq("workspace_id", bb.workspace_id);

    // Enrich with profile
    const userIds = (mems || []).map((m: any) => m.user_id).filter(Boolean);
    const { data: profs } = userIds.length
      ? await supabase.from("profiles").select("id, full_name").in("id", userIds)
      : { data: [] as any[] };
    const profMap = new Map((profs || []).map((p: any) => [p.id, p.full_name]));
    setMembers(
      (mems || []).map((m: any) => ({
        ...m,
        full_name: profMap.get(m.user_id) ?? null,
        email: m.invited_email,
      })),
    );

    // Pending invites
    const { data: invs } = await supabase
      .from("brand_book_invitations")
      .select("id, email, role, token, expires_at, created_at")
      .eq("brand_book_id", bb.id)
      .is("accepted_at", null);
    setInvitations((invs as any) || []);

    // Stats from access_sessions
    const { data: sess } = await supabase
      .from("access_sessions")
      .select("created_at")
      .eq("brand_book_id", bb.id)
      .order("created_at", { ascending: false });
    setStats({
      count: sess?.length ?? 0,
      lastVisit: sess?.[0]?.created_at ?? null,
    });

    setLoading(false);
  }, [slug]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const planRank: Record<string, number> = { starter: 0, pro: 1, studio: 2, bespoke: 2 };
  const currentRank = planRank[subscription?.plan ?? "starter"] ?? 0;
  const memberLimit = subscription?.max_collaborators ?? 3;

  const handleInvite = async () => {
    if (!brandBook) return;
    if (!inviteEmail.trim() || !inviteEmail.includes("@")) return toast.error("Email invalide");
    if (currentRank === 0 && members.length + invitations.length >= 2) {
      return toast.error("Limite du plan Starter (2 membres). Passez au Pro pour inviter plus.");
    }
    if (members.length + invitations.length >= memberLimit) {
      return toast.error(`Limite atteinte (${memberLimit} membres max sur ce plan).`);
    }
    setInviting(true);
    const { data: inv, error } = await supabase
      .from("brand_book_invitations")
      .insert({
        brand_book_id: brandBook.id,
        workspace_id: brandBook.workspace_id,
        email: inviteEmail.trim().toLowerCase(),
        role: inviteRole,
        expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      })
      .select()
      .single();

    if (error || !inv) {
      toast.error(error?.message || "Erreur lors de l'invitation");
      setInviting(false);
      return;
    }

    // Trigger email
    await supabase.functions.invoke("send-invite-email", {
      body: {
        invitation_token: (inv as any).token,
        invited_email: (inv as any).email,
        workspace_name: brandBook.name,
        role: inviteRole,
        type: "brand_book",
      },
    });

    toast.success(`Invitation envoyée à ${inviteEmail} ✓`);
    setInviteEmail("");
    setInviting(false);
    fetchAll();
  };

  const handleRevoke = async (id: string) => {
    await supabase.from("brand_book_invitations").delete().eq("id", id);
    toast.success("Invitation révoquée");
    fetchAll();
  };

  const handleRemoveMember = async (memberId: string) => {
    await supabase.from("workspace_members").delete().eq("id", memberId);
    toast.success("Membre retiré");
    fetchAll();
  };

  const fetchChangelog = useCallback(async () => {
    if (!brandBook) return;
    setLoadingChangelog(true);
    const { data } = await (supabase.from as any)("brand_book_changelog")
      .select("id, action, entity_type, entity_label, user_name, metadata, created_at")
      .eq("brand_book_id", brandBook.id)
      .order("created_at", { ascending: false })
      .limit(100);
    setChangelog((data as ChangelogEntry[]) || []);
    setLoadingChangelog(false);
  }, [brandBook]);

  useEffect(() => {
    if (tab === "changelog") fetchChangelog();
  }, [tab, fetchChangelog]);

  const isArchived = brandBook?.status === "archived";

  const handleArchive = async () => {
    if (!brandBook) return;
    const next = isArchived ? "draft" : "archived";
    const { error } = await supabase.from("brand_books").update({ status: next }).eq("id", brandBook.id);
    if (error) return toast.error(error.message);
    await logChange({
      brand_book_id: brandBook.id,
      action: "status_changed",
      entity_label: brandBook.name,
      metadata: { from: brandBook.status, to: next },
    });
    toast.success(isArchived ? "Brand book restauré en brouillon" : "Brand book archivé");
    navigate("/dashboard");
  };

  const handleDelete = async () => {
    if (!brandBook || confirmName !== brandBook.name) return;
    setDeleting(true);
    // Log BEFORE delete (FK won't cascade since changelog has no FK)
    await logChange({
      brand_book_id: brandBook.id,
      action: "delete",
      entity_label: brandBook.name,
    });
    const { error } = await supabase.from("brand_books").delete().eq("id", brandBook.id);
    if (error) {
      toast.error(error.message);
      setDeleting(false);
      return;
    }
    toast.success(`"${brandBook.name}" supprimé définitivement`);
    navigate("/dashboard");
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] flex-col">
        <div className="flex flex-1 items-center justify-center text-sm text-muted-foreground">
          Chargement…
        </div>
      </div>
    );
  }

  if (!brandBook) {
    return (
      <div className="flex min-h-[60vh] flex-col">
        <div className="flex flex-1 flex-col items-center justify-center gap-3">
          <p className="text-foreground font-bold">Brand book introuvable</p>
          <Button onClick={() => navigate("/dashboard")}>Retour à mes marques</Button>
        </div>
      </div>
    );
  }

  // Une marque archivée ne répond plus : son ancien lien n'est ni affiché ni copiable.
  const liveLink = isArchived ? null : publicLink;

  const copyLink = () => {
    if (!liveLink) return;
    navigator.clipboard.writeText(liveLink).then(
      () => toast.success("Lien copié"),
      () => toast.error("Copie impossible. Sélectionnez le lien à la main."),
    );
  };

  const TABS: { key: Tab; label: string }[] = [
    { key: "identity", label: "Identité" },
    ...(FEATURES.editorInvites ? [{ key: "members" as Tab, label: "Membres" }] : []),
    { key: "changelog", label: "Historique" },
    { key: "danger", label: "Archiver ou supprimer" },
  ];

  return (
    <div>
          <div className="max-w-3xl pb-10">
            {/* Breadcrumb */}
            <nav className="flex items-center gap-1.5 text-sm text-ink-faint mb-6">
              <Link to="/dashboard" className="hover:text-ink">Mes marques</Link>
              <ChevronRight className="h-3 w-3 text-ink-faint" />
              <Link to={`/brand/${slug}`} className="hover:text-ink">{brandBook.name}</Link>
              <ChevronRight className="h-3 w-3 text-ink-faint" />
              <span className="text-ink">Paramètres</span>
            </nav>

            <h1 className="text-2xl font-bold tracking-tight text-ink mb-6">Paramètres de {brandBook.name}</h1>

            {/* État de publication, visible depuis tous les onglets */}
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-card border border-line bg-white p-4">
              <div className="min-w-0 flex-1 basis-52">
                <p className="flex items-center gap-2 text-small font-semibold text-ink">
                  <span className={`h-2 w-2 rounded-full ${liveLink ? "bg-success" : "bg-ink-faint"}`} aria-hidden />
                  {isArchived ? "Archivé" : liveLink ? "En ligne" : "Brouillon, non publié"}
                </p>
                <p className="mt-0.5 break-all text-small text-ink-soft">{liveLink ?? "Votre client ne voit rien pour l'instant."}</p>
              </div>
              {liveLink && (
                <Button variant="ghost" className="gap-1" onClick={copyLink}>
                  <Copy className="h-4 w-4" aria-hidden /> Copier le lien
                </Button>
              )}
              {!isArchived && (
                <Button variant="outline" onClick={() => navigate(`/brand/${slug}?publier=1`)}>
                  {liveLink ? "Réglages de publication" : "Publier et partager"}
                </Button>
              )}
            </div>

            {FEATURES.readerTracking && (
              <div className="mb-6 rounded-card border border-line bg-white p-6">
                <h3 className="text-sm font-semibold text-foreground mb-3">Statistiques</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-2xl font-bold text-foreground">{stats.count}</p>
                    <p className="text-xs text-muted-foreground">Consultations</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-foreground">
                      {stats.lastVisit ? new Date(stats.lastVisit).toLocaleDateString("fr-FR") : "—"}
                    </p>
                    <p className="text-xs text-muted-foreground">Dernière visite</p>
                  </div>
                </div>
              </div>
            )}

            {/* Tabs */}
            <div role="tablist" aria-label="Paramètres" className="mb-6 flex max-w-full gap-6 overflow-x-auto border-b border-line">
              {TABS.map((t) => (
                <button
                  key={t.key}
                  role="tab"
                  aria-selected={tab === t.key}
                  onClick={() => setTab(t.key)}
                  className="tab-line"
                >
                  {t.label}
                </button>
              ))}
            </div>

            {tab === "identity" && (
              <BrandIdentityForm
                brandBookId={brandBook.id}
                initial={{
                  name: brandBook.name ?? "",
                  description: brandBook.description ?? "",
                  sector: brandBook.sector ?? "",
                  country: brandBook.country ?? "",
                  primary_color: brandBook.primary_color ?? "#1A1A18",
                }}
                onSaved={(next) => setBrandBook((curr: any) => ({ ...curr, ...next }))}
              />
            )}

            {/* MEMBERS */}
            {FEATURES.editorInvites && tab === "members" && (
              <div className="space-y-6">
                {/* Invite form */}
                <div className="rounded-card border border-line bg-white p-1">
                  <div className="flex items-center gap-3 p-3">
                    <Input
                      type="email"
                      placeholder="email@exemple.com"
                      value={inviteEmail}
                      onChange={(e) => setInviteEmail(e.target.value)}
                      className="flex-1 bg-surface-container-low rounded-xl px-4 text-sm h-11 border-0"
                    />
                    <select
                      value={inviteRole}
                      onChange={(e) => setInviteRole(e.target.value as "editor" | "viewer")}
                      className="w-32 bg-surface-container-low rounded-xl px-3 text-sm h-11 focus:outline-none"
                    >
                      <option value="editor">Éditeur</option>
                      <option value="viewer">Viewer</option>
                    </select>
                    <Button
                      onClick={handleInvite}
                      disabled={inviting}
                      variant="black" className="h-11 gap-2 px-5"
                    >
                      <Mail className="h-4 w-4" /> Inviter
                    </Button>
                  </div>
                </div>

                {/* Active members */}
                <div>
                  <h3 className="text-xs uppercase tracking-[.05em] text-muted-foreground mb-3 font-semibold">
                    Membres actifs
                  </h3>
                  <div className="space-y-2">
                    {members.length === 0 ? (
                      <p className="text-sm text-ink-faint px-2">Aucun membre pour l'instant.</p>
                    ) : (
                      members.map((m) => (
                        <div
                          key={m.id}
                          className="flex items-center gap-3 bg-surface-container-lowest rounded-xl p-3 shadow-card"
                        >
                          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-brand-ink text-sm font-bold">
                            {(m.full_name || m.email || "?").charAt(0).toUpperCase()}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-foreground truncate">
                              {m.full_name || m.email || "Membre"}
                            </p>
                            <p className="text-xs text-muted-foreground truncate">{m.email || "—"}</p>
                          </div>
                          <span className="text-xs px-2 py-1 rounded-full bg-surface-container-high text-muted-foreground capitalize">
                            {m.role}
                          </span>
                          {m.user_id !== brandBook.workspace_id && (
                            <button
                              onClick={() => handleRemoveMember(m.id)}
                              className="text-xs text-danger hover:underline"
                            >
                              Retirer
                            </button>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Pending */}
                {invitations.length > 0 && (
                  <div>
                    <h3 className="text-xs uppercase tracking-[.05em] text-muted-foreground mb-3 font-semibold">
                      En attente
                    </h3>
                    <div className="space-y-2">
                      {invitations.map((inv) => {
                        const days = inv.expires_at
                          ? Math.max(0, Math.ceil((new Date(inv.expires_at).getTime() - Date.now()) / 86400000))
                          : null;
                        return (
                          <div
                            key={inv.id}
                            className="flex items-center gap-3 bg-surface-container-lowest rounded-xl p-3 shadow-card"
                          >
                            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-warning/10 text-warning">
                              <Mail className="h-4 w-4" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-foreground truncate">{inv.email}</p>
                              <p className="text-xs text-muted-foreground">
                                {inv.role} {days !== null ? `· Expire dans ${days} jour${days > 1 ? "s" : ""}` : ""}
                              </p>
                            </div>
                            <button
                              onClick={() => {
                                navigator.clipboard.writeText(`${window.location.origin}/accept-invite/${inv.token}`);
                                toast.success("Lien copié ✓");
                              }}
                              className="text-muted-foreground hover:text-foreground"
                              title="Copier le lien"
                            >
                              <Copy className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => handleRevoke(inv.id)}
                              className="text-xs text-danger hover:underline"
                            >
                              Révoquer
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* CHANGELOG */}
            {tab === "changelog" && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs uppercase tracking-[.05em] text-muted-foreground font-semibold">
                    Historique des modifications
                  </h3>
                  <span className="text-xs text-muted-foreground">
                    {changelog.length} {changelog.length > 1 ? "entrées" : "entrée"}
                  </span>
                </div>

                {loadingChangelog ? (
                  <p className="text-sm text-ink-faint px-2 py-8 text-center">Chargement…</p>
                ) : changelog.length === 0 ? (
                  <div className="rounded-card border border-line bg-white p-8 text-center">
                    <Clock className="h-8 w-8 mx-auto text-ink-faint mb-2" />
                    <p className="text-sm text-muted-foreground">Aucune action enregistrée pour l'instant.</p>
                    <p className="text-xs text-ink-faint mt-1">
                      Les publications, archivages et suppressions s'afficheront ici.
                    </p>
                  </div>
                ) : (
                  <ol className="space-y-2">
                    {changelog.map((entry) => {
                      const ICONS: Record<string, JSX.Element> = {
                        publish: <Rocket className="h-4 w-4" />,
                        unpublish: <Archive className="h-4 w-4" />,
                        delete: <Trash2 className="h-4 w-4" />,
                        create: <Plus className="h-4 w-4" />,
                        update: <Pencil className="h-4 w-4" />,
                        status_changed: <Archive className="h-4 w-4" />,
                      };
                      const COLORS: Record<string, string> = {
                        publish: "bg-success/10 text-success",
                        unpublish: "bg-warning/10 text-warning",
                        delete: "bg-destructive/10 text-danger",
                        create: "bg-primary/10 text-brand-ink",
                        update: "bg-muted-foreground/10 text-muted-foreground",
                        status_changed: "bg-warning/10 text-warning",
                      };
                      const LABELS: Record<string, string> = {
                        publish: "Publié",
                        unpublish: "Dépublié",
                        delete: "Supprimé",
                        create: "Créé",
                        update: "Modifié",
                        status_changed: "Statut modifié",
                      };
                      const meta = entry.metadata || {};
                      return (
                        <li
                          key={entry.id}
                          className="flex items-start gap-3 bg-surface-container-lowest rounded-xl p-3 shadow-card"
                        >
                          <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${COLORS[entry.action] ?? "bg-muted-foreground/10 text-muted-foreground"}`}>
                            {ICONS[entry.action] ?? <Clock className="h-4 w-4" />}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm text-foreground">
                              <span className="font-semibold">{LABELS[entry.action] ?? entry.action}</span>
                              {entry.entity_label ? <> · <span className="text-muted-foreground">{changeSubject(entry)}</span></> : null}
                              {meta.from && meta.to ? (
                                <span className="text-xs text-muted-foreground"> ({statusLabel(meta.from)} → {statusLabel(meta.to)})</span>
                              ) : null}
                            </p>
                            <p className="text-xs text-muted-foreground mt-0.5">
                              {entry.user_name || "Système"} ·{" "}
                              {new Date(entry.created_at).toLocaleString("fr-FR", {
                                day: "2-digit",
                                month: "short",
                                year: "numeric",
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </p>
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                )}
              </div>
            )}

            {/* DANGER */}
            {tab === "danger" && (
              <div className="space-y-4">
                <div className="bg-surface-container-low rounded-xl p-6 border-l-4 border-l-warning">
                  <div className="flex items-start gap-3 mb-3">
                    <Archive className="h-5 w-5 text-warning shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <h3 className="text-sm font-semibold text-foreground mb-1">
                        {isArchived ? "Restaurer ce brand book" : "Archiver ce brand book"}
                      </h3>
                      <p className="text-xs text-muted-foreground mb-3">
                        {isArchived
                          ? "Il revient dans vos marques, en brouillon. Publiez-le de nouveau pour réactiver son lien."
                          : "Il disparaît de la liste de vos marques et son lien public ne répond plus. Vous pouvez le restaurer."}
                      </p>
                      <Button
                        onClick={handleArchive}
                        variant="outline"
                        className="rounded-xl text-warning border-warning/30 hover:bg-warning/10"
                      >
                        {isArchived ? "Restaurer" : "Archiver"}
                      </Button>
                    </div>
                  </div>
                </div>

                <div className="bg-surface-container-low rounded-xl p-6 border-l-4 border-l-destructive">
                  <div className="flex items-start gap-3 mb-3">
                    <AlertTriangle className="h-5 w-5 text-danger shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <h3 className="text-sm font-semibold text-foreground mb-1">
                        Supprimer définitivement
                      </h3>
                      <p className="text-xs text-muted-foreground mb-3">
                        Cette action est irréversible. Tapez <strong>{brandBook.name}</strong> pour confirmer.
                      </p>
                      <Input
                        value={confirmName}
                        onChange={(e) => setConfirmName(e.target.value)}
                        placeholder={brandBook.name}
                        className="mb-3"
                      />
                      <Button
                        onClick={handleDelete}
                        disabled={confirmName !== brandBook.name || deleting}
                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90 rounded-xl gap-2"
                      >
                        <Trash2 className="h-4 w-4" />
                        {deleting ? "Suppression…" : "Supprimer définitivement"}
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
    </div>
  );
};

export default BrandSettingsPage;
