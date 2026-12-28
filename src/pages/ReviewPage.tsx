import { useCallback, useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { toast } from "sonner";
import { Check, MessageSquare, PenLine, ShieldCheck, X } from "lucide-react";
import Logo from "@/components/brand/Logo";
import PublicMessage from "@/components/public/PublicMessage";
import { isBlockEmpty } from "@/lib/blocks";
import { cn } from "@/lib/utils";
import { usePageMeta } from "@/hooks/usePageMeta";
import { ReadOnlyBlock } from "@/components/viewer/ReadOnlyBlock";
import type { Section } from "@/components/viewer/ReadOnlyBlock";
import {
  REVIEW_ERROR_MESSAGES,
  addReviewComment,
  fetchReview,
  isReviewToken,
  reviewProgress,
  setReviewDecision,
  type ReviewComment,
  type ReviewContent,
  type ReviewDecision,
  type ReviewError,
} from "@/lib/review";

const NOTICE_KEY = "brandid-review-notice";

function readNoticeSeen(): boolean {
  try {
    return window.localStorage.getItem(NOTICE_KEY) === "1";
  } catch {
    return false;
  }
}

function writeNoticeSeen() {
  try {
    window.localStorage.setItem(NOTICE_KEY, "1");
  } catch {
    /* stockage indisponible : la mention réapparaîtra */
  }
}

const STATUS_LABEL: Record<string, { label: string; className: string }> = {
  approved: { label: "Validée", className: "bg-success/15 text-success" },
  rejected: { label: "Modification demandée", className: "bg-destructive/15 text-danger" },
  review: { label: "À relire", className: "bg-warning/15 text-warning" },
  pending: { label: "À relire", className: "bg-muted text-muted-foreground" },
};

function SectionReview({
  section,
  comments,
  busy,
  onDecision,
  onComment,
}: {
  section: Section;
  comments: ReviewComment[];
  busy: boolean;
  onDecision: (decision: ReviewDecision) => void;
  onComment: (body: string) => Promise<boolean>;
}) {
  const [draft, setDraft] = useState("");
  const [open, setOpen] = useState(false);
  const status = STATUS_LABEL[section.validation_status] ?? STATUS_LABEL.pending;
  const roots = comments.filter((c) => !c.parent_id);
  const replies = (id: string) => comments.filter((c) => c.parent_id === id);

  return (
    <article id={`section-${section.id}`} className="card space-y-5">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <h3 className="text-lg font-bold tracking-tight text-foreground">{section.title}</h3>
        <span className={cn("badge-pill text-xs font-medium", status.className)}>{status.label}</span>
      </header>

      <div className="space-y-4">
        {section.blocks.map((block) => (
          <ReadOnlyBlock key={block.id} block={block} />
        ))}
      </div>

      {roots.length > 0 && (
        <ul className="space-y-3" aria-label="Commentaires">
          {roots.map((c) => (
            <li key={c.id} className="card-inner space-y-2">
              <p className="flex flex-wrap items-center gap-2 text-xs font-semibold text-muted-foreground">
                {c.author_name}
                {c.resolved && <span className="font-medium text-success">Traité par l'agence</span>}
              </p>
              <p className="whitespace-pre-wrap text-sm text-foreground">{c.body}</p>
              {replies(c.id).map((r) => (
                <div key={r.id} className="ml-3 border-l-2 border-border pl-3">
                  <p className="text-xs font-semibold text-muted-foreground">{r.author_name}</p>
                  <p className="whitespace-pre-wrap text-sm text-foreground">{r.body}</p>
                </div>
              ))}
            </li>
          ))}
        </ul>
      )}

      {open && (
        <form
          className="space-y-2"
          onSubmit={async (e) => {
            e.preventDefault();
            if (await onComment(draft)) {
              setDraft("");
              setOpen(false);
            }
          }}
        >
          <label htmlFor={`comment-${section.id}`} className="sr-only">
            Votre commentaire
          </label>
          <textarea
            id={`comment-${section.id}`}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            maxLength={2000}
            rows={3}
            placeholder="Votre remarque sur cette section…"
            className="w-full rounded-xl border border-border bg-background p-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
          />
          <div className="flex gap-2">
            <button type="submit" className="btn-black text-sm" disabled={busy || draft.trim().length === 0}>
              Envoyer
            </button>
            <button type="button" className="btn-ghost text-sm" onClick={() => setOpen(false)}>
              Annuler
            </button>
          </div>
        </form>
      )}

      <footer className="flex flex-wrap gap-2">
        {section.validation_status !== "approved" && (
          <button type="button" className="btn-black w-full justify-center sm:w-auto" disabled={busy} onClick={() => onDecision("approved")}>
            <Check className="h-4 w-4" aria-hidden /> Valider
          </button>
        )}
        {section.validation_status !== "rejected" && (
          <button type="button" className="btn-ghost w-full justify-center sm:w-auto" disabled={busy} onClick={() => onDecision("rejected")}>
            <PenLine className="h-4 w-4" aria-hidden /> Demander une modification
          </button>
        )}
        {!open && (
          <button type="button" className="btn-ghost w-full justify-center sm:w-auto" onClick={() => setOpen(true)}>
            <MessageSquare className="h-4 w-4" aria-hidden /> Commenter
          </button>
        )}
      </footer>
    </article>
  );
}

const ReviewPage = () => {
  const { token } = useParams<{ token: string }>();
  const [content, setContent] = useState<ReviewContent | null>(null);
  const [error, setError] = useState<ReviewError | null>(null);
  const [loading, setLoading] = useState(true);
  const [busySection, setBusySection] = useState<string | null>(null);
  const [noticeSeen, setNoticeSeen] = useState(readNoticeSeen);

  usePageMeta({
    title: content ? `Revue — ${content.brand_book.name} · BrandId` : "Revue · BrandId",
    robots: "noindex, nofollow",
  });

  const load = useCallback(async () => {
    if (!isReviewToken(token)) {
      setError("not_found");
      setLoading(false);
      return;
    }
    const res = await fetchReview(token);
    if (res.error) setError(res.error);
    else if (res.content) {
      setContent(res.content);
      setError(null);
    }
    setLoading(false);
  }, [token]);

  useEffect(() => {
    load();
  }, [load]);

  const progress = useMemo(() => (content ? reviewProgress(content.chapters) : null), [content]);

  const handleDecision = async (sectionId: string, decision: ReviewDecision) => {
    if (!token || !content) return;
    setBusySection(sectionId);
    const res = await setReviewDecision(token, sectionId, decision);
    setBusySection(null);
    if (res.error) {
      toast.error(REVIEW_ERROR_MESSAGES[res.error]);
      if (res.error === "expired" || res.error === "not_found") setError(res.error);
      return;
    }
    setContent({
      ...content,
      review: { ...content.review, completed: res.completed },
      chapters: content.chapters.map((ch) => ({
        ...ch,
        sections: ch.sections.map((s) => (s.id === sectionId ? { ...s, validation_status: decision } : s)),
      })),
    });
    toast.success(decision === "approved" ? "Section validée" : "Modification demandée");
  };

  const handleComment = async (sectionId: string, body: string) => {
    if (!token) return false;
    setBusySection(sectionId);
    const res = await addReviewComment(token, sectionId, body);
    setBusySection(null);
    if (res.error) {
      toast.error(REVIEW_ERROR_MESSAGES[res.error]);
      return false;
    }
    toast.success("Commentaire envoyé");
    await load();
    return true;
  };

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background">
        <p className="text-sm text-muted-foreground">Chargement de la revue…</p>
      </main>
    );
  }

  if (error || !content || !progress) {
    return (
      <PublicMessage title="Lien indisponible">
        <p>{REVIEW_ERROR_MESSAGES[error ?? "not_found"]} Demandez un nouveau lien à l'agence.</p>
      </PublicMessage>
    );
  }

  const { brand_book: bb, review } = content;
  const filled = content.chapters
    .map((c) => ({ ...c, sections: c.sections.filter((s) => s.blocks.some((b) => !isBlockEmpty(b))) }))
    .filter((c) => c.sections.length > 0);

  return (
    <main className="min-h-screen bg-background">
      <header className="sticky top-0 z-10 border-b border-line bg-background/95 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3">
          <div className="min-w-0">
            <h1 className="truncate text-base font-bold tracking-tight text-foreground">{bb.name}</h1>
            <p className="text-xs text-muted-foreground">Revue de {review.reviewer_name}</p>
          </div>
          <p className="shrink-0 text-xs font-medium text-muted-foreground" aria-live="polite">
            {progress.approved} sur {progress.total} validées
          </p>
        </div>
        <div className="h-1 w-full bg-muted" aria-hidden>
          <div
            className="h-1 bg-primary transition-all"
            style={{ width: `${progress.total ? (progress.approved / progress.total) * 100 : 0}%` }}
          />
        </div>
      </header>

      <div className="mx-auto max-w-3xl space-y-6 px-4 py-6">
        {!noticeSeen && (
          <aside className="card-inner flex items-start gap-3" role="note">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-brand-ink" aria-hidden />
            <div className="flex-1 space-y-2 text-sm text-foreground">
              <p>
                Votre nom, votre email, vos commentaires et vos validations servent à cette revue et sont transmis à
                l'agence qui vous a invité. Ils sont hébergés en Europe par BrandId (GALI STUDIO SARL). Vous pouvez les
                consulter, les corriger ou les faire effacer (loi ivoirienne n° 2013-450).{" "}
                <a href="/confidentialite" target="_blank" rel="noopener" className="font-medium text-brand-ink underline">
                  Politique de confidentialité
                </a>
              </p>
            </div>
            <button
              type="button"
              aria-label="Fermer"
              className="-m-2 flex h-11 w-11 shrink-0 items-center justify-center text-muted-foreground hover:text-foreground"
              onClick={() => {
                writeNoticeSeen();
                setNoticeSeen(true);
              }}
            >
              <X className="h-4 w-4" />
            </button>
          </aside>
        )}

        {progress.total > 0 && progress.approved === progress.total ? (
          <p className="card-inner text-sm font-medium text-success" role="status">
            Merci ! Toutes les sections sont validées.
          </p>
        ) : (
          <p className="text-sm text-muted-foreground">
            Relisez chaque section, puis validez-la ou demandez une modification. Vous pouvez aussi laisser un
            commentaire. Lien valable jusqu'au {new Date(review.expires_at).toLocaleDateString("fr-FR")}.
          </p>
        )}

        {progress.total === 0 && (
          <p className="card text-sm text-ink-soft">L'agence n'a pas encore rempli ce brand book. Revenez un peu plus tard.</p>
        )}

        {filled.map((chapter) => (
          <section key={chapter.id} className="space-y-4" aria-labelledby={`chapter-${chapter.id}`}>
            <h2 id={`chapter-${chapter.id}`} className="text-xl font-bold tracking-tight text-foreground">
              {chapter.title}
            </h2>
            {chapter.sections.map((section) => (
              <SectionReview
                key={section.id}
                section={section}
                comments={content.comments.filter((c) => c.section_id === section.id)}
                busy={busySection === section.id}
                onDecision={(d) => handleDecision(section.id, d)}
                onComment={(body) => handleComment(section.id, body)}
              />
            ))}
          </section>
        ))}

        <footer className="flex justify-center pb-8 pt-4"><Logo size="sm" /></footer>
      </div>
    </main>
  );
};

export default ReviewPage;
