import { useMemo, useState } from "react";
import { CheckCircle, Reply, RotateCcw, X } from "lucide-react";
import { toast } from "sonner";
import { formatDistanceToNow } from "date-fns/formatDistanceToNow";
import { fr } from "date-fns/locale";
import { addComment, isClientComment, resolveComment, type BrandComment } from "@/lib/comments";
import { cn } from "@/lib/utils";

interface CommentsPanelProps {
  brandBookId: string;
  userId: string | null;
  comments: BrandComment[];
  state: "loading" | "ready" | "error";
  reload: () => Promise<void>;
  /** Dans l'ordre du plan. */
  sections: { id: string; title: string }[];
  /** Section à l'écran : reçoit les nouvelles notes. */
  activeSectionId: string | null;
  /** Limite la liste à une section. */
  onlySectionId: string | null;
  onShowAll: () => void;
  onGoToSection: (id: string) => void;
  onClose: () => void;
}

const timeAgo = (d: string) => {
  try {
    return formatDistanceToNow(new Date(d), { addSuffix: true, locale: fr });
  } catch {
    return "";
  }
};

const CommentsPanel = ({
  brandBookId, userId, comments, state, reload, sections, activeSectionId, onlySectionId, onShowAll, onGoToSection, onClose,
}: CommentsPanelProps) => {
  const [done, setDone] = useState(false);
  const [body, setBody] = useState("");
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [replyBody, setReplyBody] = useState("");
  const [busy, setBusy] = useState(false);

  const roots = useMemo(() => {
    const order = new Map(sections.map((s, i) => [s.id, i]));
    return comments
      .filter((c) => !c.parent_id && (!onlySectionId || c.section_id === onlySectionId))
      .sort((a, b) => (order.get(a.section_id) ?? 0) - (order.get(b.section_id) ?? 0));
  }, [comments, sections, onlySectionId]);
  const shown = roots.filter((c) => !!c.resolved_at === done);
  const openCount = roots.filter((c) => !c.resolved_at).length;

  const titleOf = (id: string) => sections.find((s) => s.id === id)?.title ?? "Section";
  const author = (c: BrandComment) =>
    isClientComment(c) ? c.author_name || "Client" : c.user_id === userId ? "Vous" : "Agence";
  const target = onlySectionId ?? activeSectionId ?? sections[0]?.id ?? null;

  const send = async (sectionId: string, text: string, parentId?: string) => {
    if (!text.trim() || !userId || busy) return;
    setBusy(true);
    const ok = await addComment({ brandBookId, sectionId, userId, body: text, parentId });
    if (ok) {
      await reload();
      if (parentId) { setReplyBody(""); setReplyTo(null); } else { setBody(""); setDone(false); }
    } else toast.error("Message non envoyé. Réessayez.");
    setBusy(false);
  };

  const resolve = async (c: BrandComment) => {
    setBusy(true);
    const ok = await resolveComment(c.id, !c.resolved_at);
    if (ok) {
      await reload();
      toast.success(c.resolved_at ? "Commentaire rouvert" : "Commentaire traité");
    } else toast.error("Changement non enregistré. Réessayez.");
    setBusy(false);
  };

  return (
    <aside aria-label="Commentaires" className="fixed inset-0 z-50 flex w-full shrink-0 flex-col border-l border-line bg-page md:static md:z-auto md:w-[340px]">
      <div className="flex items-center justify-between pl-4 pr-2 pt-2">
        <h2 className="text-body font-semibold text-ink">Commentaires</h2>
        <button type="button" onClick={onClose} aria-label="Fermer les commentaires" className="flex h-11 w-11 items-center justify-center rounded-full text-ink-soft hover:text-ink">
          <X className="h-4 w-4" aria-hidden />
        </button>
      </div>

      <div className="flex gap-1 border-b border-line px-3 pb-3" role="group" aria-label="Filtrer les commentaires">
        {[{ v: false, l: `À traiter (${openCount})` }, { v: true, l: `Traités (${roots.length - openCount})` }].map((t) => (
          <button
            key={t.l}
            type="button"
            aria-pressed={done === t.v}
            onClick={() => setDone(t.v)}
            className={cn("min-h-11 rounded-full px-3 text-small font-medium md:min-h-9", done === t.v ? "bg-ink text-white" : "text-ink-soft hover:text-ink")}
          >
            {t.l}
          </button>
        ))}
      </div>

      {onlySectionId && (
        <p className="flex items-center justify-between gap-2 border-b border-line px-4 text-small text-ink-soft">
          <span className="truncate">Section « {titleOf(onlySectionId)} »</span>
          <button type="button" onClick={onShowAll} className="min-h-11 shrink-0 font-medium text-brand-ink hover:underline">Tout voir</button>
        </p>
      )}

      <div className="flex-1 space-y-3 overflow-y-auto p-3">
        {state === "loading" ? (
          <p className="py-8 text-center text-small text-ink-soft">Chargement…</p>
        ) : state === "error" && comments.length === 0 ? (
          <div className="py-8 text-center text-small text-ink-soft">
            <p>Commentaires indisponibles.</p>
            <button type="button" onClick={reload} className="min-h-11 font-medium text-brand-ink hover:underline">Réessayer</button>
          </div>
        ) : shown.length === 0 ? (
          <p className="px-4 py-8 text-center text-small text-ink-soft">
            {done ? "Aucun commentaire traité." : "Rien à traiter. Les remarques de votre client apparaîtront ici."}
          </p>
        ) : (
          shown.map((c) => (
            <article key={c.id} className="space-y-2 rounded-2xl bg-white p-3">
              <button type="button" onClick={() => onGoToSection(c.section_id)} className="-my-1 flex min-h-11 w-full items-center text-left text-small font-medium text-brand-ink hover:underline md:min-h-8">
                {titleOf(c.section_id)}
              </button>
              <p className="flex flex-wrap items-center gap-x-2 text-xs text-ink-soft">
                <span className="font-semibold text-ink">{author(c)}</span>
                {isClientComment(c) ? (
                  <span className="rounded-full bg-brand-soft px-2 py-0.5 font-medium text-brand-ink">Client</span>
                ) : (
                  <span>Note interne</span>
                )}
                <span className="ml-auto">{timeAgo(c.created_at)}</span>
              </p>
              <p className="whitespace-pre-wrap break-words text-body text-ink">{c.body}</p>

              {comments.filter((r) => r.parent_id === c.id).map((r) => (
                <div key={r.id} className="border-l-2 border-line pl-3">
                  <p className="text-xs text-ink-soft"><span className="font-semibold text-ink">{author(r)}</span> · {timeAgo(r.created_at)}</p>
                  <p className="whitespace-pre-wrap break-words text-small text-ink">{r.body}</p>
                </div>
              ))}

              {replyTo === c.id ? (
                <form className="space-y-2" onSubmit={(e) => { e.preventDefault(); send(c.section_id, replyBody, c.id); }}>
                  <label htmlFor={`reply-${c.id}`} className="block text-xs text-ink-soft">
                    {isClientComment(c) ? "Votre client verra cette réponse dans sa revue." : "Réponse interne"}
                  </label>
                  <textarea
                    id={`reply-${c.id}`}
                    autoFocus
                    rows={2}
                    maxLength={2000}
                    value={replyBody}
                    onChange={(e) => setReplyBody(e.target.value)}
                    className="w-full resize-none rounded-xl border border-line bg-white px-3 py-2 text-body text-ink"
                  />
                  <div className="flex gap-2">
                    <button type="submit" disabled={busy || !replyBody.trim()} className="min-h-11 rounded-full bg-ink px-4 text-small font-semibold text-white disabled:opacity-40 md:min-h-9">Répondre</button>
                    <button type="button" onClick={() => setReplyTo(null)} className="min-h-11 px-3 text-small text-ink-soft hover:text-ink md:min-h-9">Annuler</button>
                  </div>
                </form>
              ) : (
                <div className="flex gap-4">
                  {!c.resolved_at && (
                    <button type="button" onClick={() => { setReplyTo(c.id); setReplyBody(""); }} className="inline-flex min-h-11 items-center gap-1.5 text-small font-medium text-ink-soft hover:text-ink md:min-h-8">
                      <Reply className="h-3.5 w-3.5" aria-hidden /> Répondre
                    </button>
                  )}
                  <button type="button" disabled={busy} onClick={() => resolve(c)} className="inline-flex min-h-11 items-center gap-1.5 text-small font-medium text-ink-soft hover:text-ink md:min-h-8">
                    {c.resolved_at ? <RotateCcw className="h-3.5 w-3.5" aria-hidden /> : <CheckCircle className="h-3.5 w-3.5" aria-hidden />}
                    {c.resolved_at ? "Rouvrir" : "Marquer comme traité"}
                  </button>
                </div>
              )}
            </article>
          ))
        )}
      </div>

      {target && (
        <form className="space-y-2 border-t border-line p-3" onSubmit={(e) => { e.preventDefault(); send(target, body); }}>
          <label htmlFor="new-comment" className="block text-xs text-ink-soft">
            Note interne sur « {titleOf(target)} », invisible pour votre client
          </label>
          <textarea
            id="new-comment"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            rows={2}
            maxLength={2000}
            className="w-full resize-none rounded-xl border border-line bg-white px-3 py-2 text-body text-ink"
          />
          <button type="submit" disabled={busy || !body.trim()} className="min-h-11 w-full rounded-full border border-line bg-white text-small font-semibold text-ink disabled:opacity-40">
            Ajouter la note
          </button>
        </form>
      )}
    </aside>
  );
};

export default CommentsPanel;
