import { useState, useEffect } from "react";
import { X, Eye, Lock, Unlock, Calendar, ExternalLink, Sun } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { ensurePublishLicence, isLicenceError, toastLicenceRequired } from "@/lib/licence";
import { useNavigate } from "react-router-dom";
import { track } from "@/lib/analytics";

type Scope = "full" | "chapters" | "sections";

interface ScopeItem {
  id: string;
  title: string;
}

interface PublishPanelProps {
  brandBookId: string;
  slug: string;
  shareToken: string | null;
  currentStatus: string;
  chapters: ScopeItem[];
  sections: ScopeItem[];
  onClose: () => void;
  onStatusChange: (status: string) => void;
}

const SCOPE_OPTIONS: { key: Scope; icon: string; label: string }[] = [
  { key: "full", icon: "◈", label: "Projet complet" },
  { key: "chapters", icon: "◆", label: "Chapitres" },
  { key: "sections", icon: "·", label: "Sections précises" },
];

const PublishPanel = ({
  brandBookId,
  slug,
  shareToken,
  currentStatus,
  chapters,
  sections,
  onClose,
  onStatusChange,
}: PublishPanelProps) => {
  const navigate = useNavigate();
  const [scope, setScope] = useState<Scope>("full");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [linkName, setLinkName] = useState("");
  const [usePassword, setUsePassword] = useState(false);
  const [password, setPassword] = useState("");
  const [expiresAt, setExpiresAt] = useState("");
  const [publishing, setPublishing] = useState(false);
  const [generatedToken, setGeneratedToken] = useState<string | null>(null);

  useEffect(() => {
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
        setScope(d.scope || "full");
        setSelectedIds(d.selected_ids || []);
        setLinkName(d.link_name || "");
        setGeneratedToken(d.token);
        if (d.expires_at) setExpiresAt(d.expires_at.substring(0, 10));
        if (d.password_hash) setUsePassword(true);
      }
    };
    load();
  }, [brandBookId]);

  const publicUrl = generatedToken
    ? `${window.location.origin}/p/${generatedToken}`
    : shareToken
      ? `${window.location.origin}/p/${shareToken}`
      : null;

  const toggleId = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const scopeItems = scope === "chapters" ? chapters : scope === "sections" ? sections : [];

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
      scope,
      selected_ids: scope === "full" ? [] : selectedIds,
      link_name: linkName || null,
      password_hash: passwordHash,
      expires_at: expiresAt ? new Date(expiresAt).toISOString() : null,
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
    track("brand_book_published", { source: "publish_panel" });

    // Audit log (best-effort)
    const { logChange } = await import("@/lib/changelog");
    await logChange({
      brand_book_id: brandBookId,
      action: "publish",
      entity_type: "brand_book",
      metadata: {
        scope,
        link_name: linkName || null,
        password_protected: !!(usePassword && password),
        expires_at: expiresAt || null,
      },
    });

    const url = `${window.location.origin}/p/${token}`;
    await navigator.clipboard.writeText(url);
    toast.success("✓ Publié ! Lien copié.");
    onStatusChange("published");
    setPublishing(false);
    onClose();
  };

  const handlePreview = () => {
    const token = generatedToken || shareToken;
    if (token) {
      window.open(`/p/${token}?preview=true`, "_blank");
    } else {
      toast("Publiez d'abord pour prévisualiser");
    }
  };

  return (
    <aside className="w-[300px] shrink-0 bg-surface-container-low flex flex-col overflow-y-auto">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-surface-container">
        <h3 className="text-[13px] font-semibold text-foreground">↗ Publier</h3>
        <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition-colors">
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="p-4 space-y-5 flex-1">
        {/* Scope selection */}
        <div className="space-y-2">
          <label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Périmètre
          </label>
          <div className="space-y-1.5">
            {SCOPE_OPTIONS.map((opt) => (
              <button
                key={opt.key}
                onClick={() => { setScope(opt.key); setSelectedIds([]); }}
                className={`w-full flex items-center gap-2 rounded-[14px] px-3 py-2 text-[12px] font-medium transition-all ${
                  scope === opt.key
                    ? "ring-1 ring-primary-container bg-accent text-primary"
                    : "bg-surface-container-lowest text-foreground hover:bg-surface-container-high"
                }`}
              >
                <span className="text-[14px]">{opt.icon}</span>
                {opt.label}
              </button>
            ))}
          </div>

          {scope !== "full" && scopeItems.length > 0 && (
            <div className="rounded-[14px] bg-surface-container p-2 max-h-[140px] overflow-y-auto space-y-1">
              {scopeItems.map((item) => (
                <label
                  key={item.id}
                  className="flex items-center gap-2 rounded-[14px] px-2 py-1.5 text-[11px] cursor-pointer hover:bg-surface-container-high transition-colors"
                >
                  <input
                    type="checkbox"
                    checked={selectedIds.includes(item.id)}
                    onChange={() => toggleId(item.id)}
                    className="rounded text-primary focus:ring-primary-container h-3.5 w-3.5"
                  />
                  <span className="text-foreground truncate">{item.title}</span>
                </label>
              ))}
            </div>
          )}
        </div>

        {/* Link config */}
        <div className="space-y-3">
          <label className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Configuration du lien
          </label>

          <div>
            <label className="text-[11px] text-muted-foreground mb-1 block">Nom du lien</label>
            <input
              value={linkName}
              onChange={(e) => setLinkName(e.target.value)}
              placeholder="Ex : Lien DG Client"
              className="w-full rounded-[14px] bg-surface-container-lowest px-3 py-2 text-[12px] focus:outline-none focus:ring-1 focus:ring-primary-container"
            />
          </div>

          {publicUrl && (
            <div className="rounded-[14px] bg-surface-container-lowest shadow-[0_12px_40px_rgba(28,27,27,0.04)] px-3 py-2">
              <p className="text-[11px] font-mono text-primary truncate">{publicUrl}</p>
            </div>
          )}

          <div className="space-y-2">
            <button
              onClick={() => setUsePassword(!usePassword)}
              className="flex items-center gap-2 text-[12px] text-foreground hover:text-primary transition-colors"
            >
              {usePassword ? <Lock className="h-3.5 w-3.5 text-primary" /> : <Unlock className="h-3.5 w-3.5" />}
              🔒 Protéger par mot de passe
            </button>
            {usePassword && (
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Mot de passe"
                className="w-full rounded-[14px] bg-surface-container-lowest px-3 py-2 text-[12px] focus:outline-none focus:ring-1 focus:ring-primary-container"
              />
            )}
          </div>

          <div>
            <label className="flex items-center gap-2 text-[12px] text-foreground mb-1.5">
              <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
              Date d'expiration
            </label>
            <input
              type="date"
              value={expiresAt}
              onChange={(e) => setExpiresAt(e.target.value)}
              className="w-full rounded-[14px] bg-surface-container-lowest px-3 py-2 text-[12px] focus:outline-none focus:ring-1 focus:ring-primary-container"
            />
          </div>
        </div>

        {/* Preview */}
        <button
          onClick={handlePreview}
          className="w-full flex items-center justify-center gap-2 rounded-[14px] bg-surface-container-highest py-2 text-[12px] font-medium text-foreground hover:bg-surface-container-high transition-colors"
        >
          <Eye className="h-3.5 w-3.5" />
          👁 Prévisualiser
        </button>

        {/* Share in light mode */}
        {publicUrl && (
          <button
            onClick={async () => {
              const url = `${publicUrl}?theme=light`;
              await navigator.clipboard.writeText(url);
              toast.success("Lien (mode clair) copié ✓");
            }}
            className="w-full flex items-center justify-center gap-2 rounded-[14px] bg-surface-container-lowest py-2 text-[12px] font-medium text-foreground hover:bg-surface-container-high transition-colors"
            title="Copie l'URL avec ?theme=light pour forcer l'aperçu clair"
          >
            <Sun className="h-3.5 w-3.5 text-warning" />
            Partager en mode clair
          </button>
        )}
      </div>

      {/* Footer */}
      <div className="bg-surface-container p-4">
        <button
          onClick={handlePublish}
          disabled={publishing || (scope !== "full" && selectedIds.length === 0)}
          className="w-full rounded-[14px] bg-gradient-to-br from-primary to-primary-container py-2.5 text-[12px] font-semibold text-on-primary transition-colors disabled:opacity-40 disabled:cursor-not-allowed hover:opacity-90 active:scale-95 flex items-center justify-center gap-2"
        >
          <ExternalLink className="h-3.5 w-3.5" />
          {publishing ? "Publication…" : "↗ Publier & Copier le lien"}
        </button>
      </div>
    </aside>
  );
};

export default PublishPanel;
