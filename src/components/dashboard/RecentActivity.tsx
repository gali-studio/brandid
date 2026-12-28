import { useEffect, useState } from "react";
import { Plus, Pencil, Share2, Check, Trash2, type LucideIcon } from "lucide-react";
import { changeSubject } from "@/lib/blocks";
import { supabase } from "@/integrations/supabase/client";

interface Props {
  workspaceId: string | null | undefined;
}

interface Entry {
  id: string;
  action: string;
  user_name: string | null;
  entity_type: string | null;
  entity_label: string | null;
  created_at: string;
  metadata: any;
}

// Clés = actions écrites par logChange().
const ACTION_STYLE: Record<string, { bg: string; color: string; icon: LucideIcon; verb: string }> = {
  create: { bg: "hsl(var(--inset))", color: "hsl(var(--ink-soft))", icon: Plus, verb: "a ajouté" },
  update: { bg: "hsl(var(--inset))", color: "hsl(var(--ink-soft))", icon: Pencil, verb: "a modifié" },
  status_changed: { bg: "hsl(var(--inset))", color: "hsl(var(--ink-soft))", icon: Pencil, verb: "a changé le statut de" },
  approved: { bg: "hsl(var(--success) / 0.1)", color: "hsl(var(--success))", icon: Check, verb: "a validé" },
  publish: { bg: "hsl(var(--success) / 0.1)", color: "hsl(var(--success))", icon: Share2, verb: "a publié" },
  delete: { bg: "hsl(var(--destructive) / 0.1)", color: "hsl(var(--destructive))", icon: Trash2, verb: "a supprimé" },
};

const relTime = (iso: string) => {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return "à l'instant";
  if (m < 60) return `il y a ${m} minute${m > 1 ? "s" : ""}`;
  const h = Math.floor(m / 60);
  if (h < 24) return `il y a ${h} heure${h > 1 ? "s" : ""}`;
  const d = Math.floor(h / 24);
  return `il y a ${d} jour${d > 1 ? "s" : ""}`;
};

const RecentActivity = ({ workspaceId }: Props) => {
  const [entries, setEntries] = useState<Entry[] | null>(null);

  useEffect(() => {
    if (!workspaceId) return;
    let cancelled = false;
    (async () => {
      const { data: bbs } = await supabase.from("brand_books").select("id").eq("workspace_id", workspaceId);
      const ids = (bbs ?? []).map((b) => b.id);
      if (ids.length === 0) {
        if (!cancelled) setEntries([]);
        return;
      }
      const { data } = await supabase
        .from("brand_book_changelog")
        .select("id, action, user_name, entity_type, entity_label, created_at, metadata")
        .in("brand_book_id", ids)
        .order("created_at", { ascending: false })
        .limit(8);
      if (!cancelled) setEntries(data ?? []);
    })();
    return () => {
      cancelled = true;
    };
  }, [workspaceId]);

  return (
    <div className="rounded-card border border-line bg-white p-6">
      <h3 className="text-sm font-semibold text-ink mb-5">Activité récente</h3>

      {entries === null && (
        <div className="flex flex-col gap-4">
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex gap-3">
              <div className="w-8 h-8 rounded-full bg-inset animate-pulse flex-shrink-0" />
              <div className="flex-1 space-y-2 pt-1">
                <div className="h-3 bg-inset animate-pulse rounded w-3/4" />
                <div className="h-2 bg-inset animate-pulse rounded w-1/3" />
              </div>
            </div>
          ))}
        </div>
      )}

      {entries && entries.length === 0 && (
        <div className="text-xs text-ink-faint py-8 text-center">Aucune activité pour l'instant</div>
      )}

      {entries && entries.length > 0 && (
        <div className="flex flex-col gap-0">
          {entries.map((e, idx) => {
            const style = ACTION_STYLE[e.metadata?.to === "approved" ? "approved" : e.action] ?? ACTION_STYLE.update;
            const Icon = style.icon;
            const isLast = idx === entries.length - 1;
            return (
              <div key={e.id} className="flex gap-3 pb-4 relative">
                {!isLast && (
                  <div className="absolute left-[15px] top-7 bottom-0 w-px bg-line" />
                )}
                <div
                  className="w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center border-2 border-white relative z-10"
                  style={{ background: style.bg, color: style.color }}
                >
                  <Icon size={12} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-ink-soft leading-relaxed">
                    <span className="font-medium text-ink">{e.user_name?.split(" ")[0] ?? "Quelqu'un"}</span>{" "}
                    {style.verb}{" "}
                    <span className="text-ink">{e.entity_type === "block" && e.entity_label ? `un ${changeSubject(e)}` : e.entity_label ? `« ${e.entity_label} »` : "le brand book"}</span>
                  </p>
                  <p className="text-xs text-ink-faint mt-0.5">{relTime(e.created_at)}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default RecentActivity;
