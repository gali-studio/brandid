import { useState, useEffect, useRef } from "react";
import { X, Reply, CheckCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { formatDistanceToNow } from "date-fns";
import { fr } from "date-fns/locale";

interface Comment {
  id: string;
  section_id: string;
  brand_book_id: string;
  user_id: string;
  parent_id: string | null;
  body: string;
  resolved_at: string | null;
  created_at: string;
  // joined
  user_name?: string;
}

interface CommentsPanelProps {
  brandBookId: string;
  filterSectionId?: string | null;
  onClose: () => void;
}

const CommentsPanel = ({ brandBookId, filterSectionId, onClose }: CommentsPanelProps) => {
  const [comments, setComments] = useState<Comment[]>([]);
  const [body, setBody] = useState("");
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [replyBody, setReplyBody] = useState("");
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);

  // Get current user
  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUserId(data.user?.id ?? null));
  }, []);

  // Fetch comments
  const fetchComments = async () => {
    let query = supabase
      .from("comments")
      .select("*")
      .eq("brand_book_id", brandBookId)
      .order("created_at", { ascending: true });

    if (filterSectionId) {
      query = query.eq("section_id", filterSectionId);
    }

    const { data } = await query;
    setComments((data as Comment[]) || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchComments();
  }, [brandBookId, filterSectionId]);

  // Realtime subscription
  useEffect(() => {
    const channel = supabase
      .channel("comments-realtime")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "comments", filter: `brand_book_id=eq.${brandBookId}` },
        (payload) => {
          const newComment = payload.new as Comment;
          if (!filterSectionId || newComment.section_id === filterSectionId) {
            setComments((prev) => [...prev, newComment]);
          }
        }
      )
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [brandBookId, filterSectionId]);

  const handleSubmit = async (parentId?: string) => {
    const text = parentId ? replyBody : body;
    if (!text.trim() || !userId) return;

    // For new top-level comments we need a section_id. Use filterSectionId or first available.
    const sectionId = filterSectionId;
    if (!sectionId) {
      toast.error("Sélectionnez une section pour commenter");
      return;
    }

    const { error } = await supabase.from("comments").insert({
      section_id: sectionId,
      brand_book_id: brandBookId,
      user_id: userId,
      parent_id: parentId || null,
      body: text.trim(),
    } as any);

    if (error) { toast.error(error.message); return; }

    if (parentId) { setReplyBody(""); setReplyTo(null); }
    else { setBody(""); }

    // Scroll to bottom
    setTimeout(() => listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" }), 100);
  };

  const handleResolve = async (id: string) => {
    const { error } = await supabase
      .from("comments")
      .update({ resolved_at: new Date().toISOString() } as any)
      .eq("id", id);
    if (error) { toast.error(error.message); return; }
    toast.success("Commentaire résolu");
    setComments((prev) => prev.map((c) => c.id === id ? { ...c, resolved_at: new Date().toISOString() } : c));
  };

  // Group: top-level + replies
  const topLevel = comments.filter((c) => !c.parent_id);
  const repliesOf = (parentId: string) => comments.filter((c) => c.parent_id === parentId);

  const initials = (uid: string) => uid.substring(0, 2).toUpperCase();
  const timeAgo = (d: string) => {
    try { return formatDistanceToNow(new Date(d), { addSuffix: true, locale: fr }); }
    catch { return d; }
  };

  return (
    <aside className="w-[300px] shrink-0 border-l border-border bg-card flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border">
        <h3 className="text-[13px] font-semibold text-foreground">
          💬 Commentaires{filterSectionId ? " (section)" : ""} ({topLevel.length})
        </h3>
        <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition-colors">
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* List */}
      <div ref={listRef} className="flex-1 overflow-y-auto p-3 space-y-3">
        {loading ? (
          <p className="text-[12px] text-muted-foreground text-center py-8">Chargement…</p>
        ) : topLevel.length === 0 ? (
          <p className="text-[12px] text-muted-foreground text-center py-8">Aucun commentaire</p>
        ) : (
          topLevel.map((c) => (
            <div key={c.id} className={`space-y-2 ${c.resolved_at ? "opacity-[0.45]" : ""}`}>
              {/* Comment */}
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <div className="h-[26px] w-[26px] rounded-full bg-primary/15 flex items-center justify-center text-[10px] font-bold text-primary">
                    {initials(c.user_id)}
                  </div>
                  <span className="text-[11px] font-semibold text-foreground">{c.user_name || initials(c.user_id)}</span>
                  <span className="text-[10px] text-muted-foreground ml-auto">{timeAgo(c.created_at)}</span>
                </div>
                <div className="bg-muted rounded-[10px] px-3 py-2">
                  <p className="text-[13px] leading-[1.5] text-foreground">{c.body}</p>
                </div>
                {/* Actions */}
                {!c.resolved_at && (
                  <div className="flex gap-3 pl-1">
                    <button
                      onClick={() => setReplyTo(replyTo === c.id ? null : c.id)}
                      className="inline-flex items-center gap-1 text-[10px] text-muted-foreground hover:text-foreground transition-colors"
                    >
                      <Reply className="h-3 w-3" /> Répondre
                    </button>
                    <button
                      onClick={() => handleResolve(c.id)}
                      className="inline-flex items-center gap-1 text-[10px] text-muted-foreground hover:text-success transition-colors"
                    >
                      <CheckCircle className="h-3 w-3" /> Résoudre
                    </button>
                  </div>
                )}
              </div>

              {/* Replies */}
              {repliesOf(c.id).map((r) => (
                <div key={r.id} className={`ml-4 space-y-1.5 ${r.resolved_at ? "opacity-[0.45]" : ""}`}>
                  <div className="flex items-center gap-2">
                    <div className="h-[22px] w-[22px] rounded-full bg-secondary flex items-center justify-center text-[9px] font-bold text-muted-foreground">
                      {initials(r.user_id)}
                    </div>
                    <span className="text-[10px] font-semibold text-foreground">{initials(r.user_id)}</span>
                    <span className="text-[9px] text-muted-foreground ml-auto">{timeAgo(r.created_at)}</span>
                  </div>
                  <div className="bg-muted rounded-[10px] px-3 py-2">
                    <p className="text-[12px] leading-[1.5] text-foreground">{r.body}</p>
                  </div>
                </div>
              ))}

              {/* Reply input */}
              {replyTo === c.id && (
                <div className="ml-4 flex gap-2">
                  <input
                    value={replyBody}
                    onChange={(e) => setReplyBody(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleSubmit(c.id)}
                    placeholder="Répondre…"
                    className="flex-1 rounded-lg border border-border bg-background px-2.5 py-1.5 text-[12px] focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                  <button
                    onClick={() => handleSubmit(c.id)}
                    disabled={!replyBody.trim()}
                    className="rounded-lg bg-primary px-2.5 py-1.5 text-[11px] font-semibold text-primary-foreground disabled:opacity-40"
                  >
                    ↩
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Footer input */}
      <div className="border-t border-border p-3 space-y-2">
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Ajouter un commentaire…"
          rows={2}
          className="w-full resize-none rounded-lg border border-border bg-background px-3 py-2 text-[13px] focus:outline-none focus:ring-1 focus:ring-primary"
        />
        <button
          onClick={() => handleSubmit()}
          disabled={!body.trim() || !filterSectionId}
          className="w-full rounded-lg bg-primary py-2 text-[12px] font-semibold text-primary-foreground transition-colors disabled:opacity-40 disabled:cursor-not-allowed hover:bg-primary/90"
        >
          Commenter
        </button>
      </div>
    </aside>
  );
};

export default CommentsPanel;
