import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { useParams } from "react-router-dom";
import { toast } from "sonner";
import { Check, ChevronLeft, ChevronRight, Circle, List, MessageSquare, PenLine, Send, ShieldCheck, X, type LucideIcon } from "lucide-react";
import Logo from "@/components/brand/Logo";
import PublicMessage from "@/components/public/PublicMessage";
import { isBlockEmpty } from "@/lib/blocks";
import { cn } from "@/lib/utils";
import { readableOn, safeBrandColor } from "@/lib/color-utils";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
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
import { DownloadsContext } from "@/lib/downloads";
import { numberChapters } from "@/lib/brandFiles";
import { useChapterKeys } from "@/hooks/useChapterKeys";
import ChapterKeyHint from "@/components/viewer/ChapterKeyHint";

const NAV_BTN = "flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line-strong bg-white text-ink hover:bg-inset disabled:opacity-30";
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

const STATUS_LABEL: Record<string, { label: string; className: string; Icon: LucideIcon }> = {
  approved: { label: "Validée", className: "text-success", Icon: Check },
  rejected: { label: "Modification demandée", className: "text-danger", Icon: PenLine },
  pending: { label: "À relire", className: "text-ink-soft", Icon: Circle },
};
const statusOf = (s: Section) => STATUS_LABEL[s.validation_status] ?? STATUS_LABEL.pending;
const isTodo = (s: Section) => s.validation_status !== "approved" && s.validation_status !== "rejected";

const Status = ({ section }: { section: Section }) => {
  const { label, className, Icon } = statusOf(section);
  return (
    <span className={cn("inline-flex items-center gap-1.5 text-small font-semibold", className)}>
      <Icon className="h-4 w-4" aria-hidden /> {label}
    </span>
  );
};

const Comments = ({ comments }: { comments: ReviewComment[] }) => {
  const roots = comments.filter((c) => !c.parent_id);
  if (roots.length === 0) return null;
  return (
    <ul className="cells mt-8" aria-label="Commentaires">
      {roots.map((c) => (
        <li key={c.id} className="space-y-1.5 p-4">
          <p className="flex flex-wrap items-center gap-2 text-xs font-semibold text-ink-soft">
            {c.author_name}
            {c.resolved && <span className="text-success">Traité par l'agence</span>}
          </p>
          <p className="whitespace-pre-wrap text-sm text-ink">{c.body}</p>
          {comments.filter((r) => r.parent_id === c.id).map((r) => (
            <div key={r.id} className="border-l-2 border-line pl-3">
              <p className="text-xs font-semibold text-ink-soft">{r.author_name}</p>
              <p className="whitespace-pre-wrap text-sm text-ink">{r.body}</p>
            </div>
          ))}
        </li>
      ))}
    </ul>
  );
};

/** Écran de fin : ce qui a été décidé, et le moyen d'y revenir. */
const END = "fin";

const ReviewPage = () => {
  const { token } = useParams<{ token: string }>();
  const [content, setContent] = useState<ReviewContent | null>(null);
  const [error, setError] = useState<ReviewError | null>(null);
  const [loading, setLoading] = useState(true);
  const [busySection, setBusySection] = useState<string | null>(null);
  const [noticeSeen, setNoticeSeen] = useState(readNoticeSeen);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [form, setForm] = useState<"comment" | "change" | null>(null);
  const [draft, setDraft] = useState("");
  const [summary, setSummary] = useState(false);

  usePageMeta({
    title: content ? `Revue — ${content.brand_book.name} · BrandID` : "Revue · BrandID",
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
  // Avant les retours anticipés : le raccourci clavier en a besoin.
  const chapters = useMemo(
    () => numberChapters((content?.chapters ?? [])
      .map((c) => ({ ...c, sections: c.sections.filter((x) => x.blocks.some((b) => !isBlockEmpty(b))) }))
      .filter((c) => c.sections.length > 0)),
    [content],
  );
  const jumpRef = useRef<(index: number) => void>(() => {});
  const typed = useChapterKeys(chapters.length, (i) => jumpRef.current(i));

  const handleDecision = async (sectionId: string, decision: ReviewDecision) => {
    if (!token || !content) return false;
    setBusySection(sectionId);
    const res = await setReviewDecision(token, sectionId, decision);
    setBusySection(null);
    if (res.error) {
      toast.error(REVIEW_ERROR_MESSAGES[res.error]);
      if (res.error === "expired" || res.error === "not_found") setError(res.error);
      return false;
    }
    setContent({
      ...content,
      review: { ...content.review, completed: res.completed },
      chapters: content.chapters.map((ch) => ({
        ...ch,
        sections: ch.sections.map((s) => (s.id === sectionId ? { ...s, validation_status: decision } : s)),
      })),
    });
    return true;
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
  const list = chapters.flatMap((c) => c.sections.map((section) => ({ section, chapter: c.title })));
  const firstTodo = list.find((x) => isTodo(x.section))?.section.id;
  const current = activeId ?? firstTodo ?? END;
  const index = list.findIndex((x) => x.section.id === current);
  const item = list[index];
  const color = safeBrandColor(bb.primary_color);
  const busy = !!busySection;
  const all = progress.approved === progress.total;

  const goTo = (id: string) => {
    setActiveId(id);
    setForm(null);
    setDraft("");
    setSummary(false);
    window.scrollTo({ top: 0 });
  };
  jumpRef.current = (i) => goTo(chapters[i].sections[0].id);
  /** Prochaine section à relire après celle-ci, en reprenant au début ; sinon l'écran de fin. */
  const nextTodo = (from: number) =>
    [...list.slice(from + 1), ...list.slice(0, from)].find((x) => isTodo(x.section))?.section.id ?? END;

  const approve = async () => {
    if (await handleDecision(item.section.id, "approved")) {
      toast.success(`« ${item.section.title} » validée`);
      goTo(nextTodo(index));
    }
  };

  // La décision part d'abord : si l'envoi du texte échoue, on peut réessayer sans créer de doublon.
  const send = async (e: FormEvent) => {
    e.preventDefault();
    const change = form === "change";
    if (change && !(await handleDecision(item.section.id, "rejected"))) return;
    if (!(await handleComment(item.section.id, draft))) return;
    if (change) goTo(nextTodo(index));
    else {
      setForm(null);
      setDraft("");
    }
  };

  return (
    <main className="flex min-h-[100dvh] flex-col bg-page">
      <ChapterKeyHint typed={typed} />
      <header className="sticky top-0 z-20 border-b border-line bg-white">
        <div className="mx-auto flex h-16 max-w-3xl items-center gap-3 px-4">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-sm font-bold" style={{ background: color, color: readableOn(color) }} aria-hidden>
            {bb.name.charAt(0)}
          </span>
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-base font-semibold text-ink">{bb.name}</h1>
            <p className="truncate text-xs text-ink-soft">Revue de {review.reviewer_name}</p>
          </div>
          <button type="button" onClick={() => setSummary(true)} className="flex min-h-11 shrink-0 items-center gap-2 rounded-full border border-line-strong bg-white px-4 text-small font-semibold text-ink hover:bg-inset">
            <List className="h-4 w-4" aria-hidden />
            <span aria-live="polite">{progress.approved} sur {progress.total}<span className="sr-only sm:not-sr-only"> validées</span></span>
          </button>
        </div>
        <div className="h-1 w-full bg-inset" aria-hidden>
          <div className="h-1 bg-success transition-all" style={{ width: `${progress.total ? (progress.approved / progress.total) * 100 : 0}%` }} />
        </div>
      </header>

      <div className="mx-auto w-full max-w-3xl flex-1 px-4 py-6 md:py-10">
        {!noticeSeen && (
          <aside className="mb-8 flex items-start gap-3 rounded-xl border border-line bg-white p-4" role="note">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-ink-soft" aria-hidden />
            <p className="flex-1 text-small text-ink-soft">
              Votre nom, votre email, vos commentaires et vos validations servent à cette revue et sont transmis à
              l'agence qui vous a invité. Ils sont hébergés en Europe par BrandID (GSS). Vous pouvez les
              consulter, les corriger ou les faire effacer (loi ivoirienne n° 2013-450).{" "}
              <a href="/confidentialite" target="_blank" rel="noopener" className="font-medium text-brand-ink underline">Politique de confidentialité</a>
            </p>
            <button
              type="button"
              aria-label="Fermer"
              className="-m-2 flex h-11 w-11 shrink-0 items-center justify-center text-ink-soft hover:text-ink"
              onClick={() => { writeNoticeSeen(); setNoticeSeen(true); }}
            >
              <X className="h-4 w-4" />
            </button>
          </aside>
        )}

        {progress.total === 0 ? (
          <p className="card text-sm text-ink-soft">L'agence n'a pas encore rempli ce brand book. Revenez un peu plus tard.</p>
        ) : item ? (
          <article key={item.section.id} aria-labelledby="section-titre">
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
              <p className="meta">{item.chapter} · Section {index + 1} sur {list.length}</p>
              <Status section={item.section} />
            </div>
            <h2 id="section-titre" className="mt-1 text-object font-semibold text-ink">{item.section.title}</h2>
            <div className="card mt-6 space-y-6 text-ink">
              <DownloadsContext.Provider value={content.downloads === true}>
                {item.section.blocks.map((block) => <ReadOnlyBlock key={block.id} block={block} />)}
              </DownloadsContext.Provider>
            </div>
            <Comments comments={content.comments.filter((c) => c.section_id === item.section.id)} />
          </article>
        ) : (
          <section className="mx-auto max-w-xl py-6 text-center">
            <span className={cn("mx-auto flex h-14 w-14 items-center justify-center rounded-full", all ? "bg-success-soft text-success" : "bg-inset text-ink")}>
              {all ? <Check className="h-7 w-7" aria-hidden /> : <Send className="h-6 w-6" aria-hidden />}
            </span>
            <h2 className="mt-5 text-object font-semibold text-ink">{all ? "Merci, tout est validé" : "Merci, votre relecture est envoyée"}</h2>
            <p className="mt-2 text-body text-ink-soft" role="status">
              {all
                ? "Toutes les sections sont validées. L'agence en est informée et peut publier le brand book."
                : `${progress.approved} ${progress.approved > 1 ? "sections validées" : "section validée"}, ${progress.changes} à modifier. L'agence reprend la suite ; ce lien vous permettra de relire les changements.`}
            </p>
            <button type="button" className="btn-ghost mt-6" onClick={() => setSummary(true)}>Revoir les sections</button>
          </section>
        )}
        <p className="mt-10 text-center text-xs text-ink-faint">Lien valable jusqu'au {new Date(review.expires_at).toLocaleDateString("fr-FR")}.</p>
        <p className="mt-1 flex items-center justify-center gap-1.5 pb-4 text-xs text-ink-faint">Powered by <Logo size="sm" className="text-small" /></p>
      </div>

      {item && (
        <div className="sticky bottom-0 z-20 border-t border-line bg-white pb-[env(safe-area-inset-bottom)]">
          <div className="mx-auto max-w-3xl px-4 py-3">
            {form ? (
              <form onSubmit={send}>
                <label htmlFor="remarque" className="text-small font-semibold text-ink">
                  {form === "change" ? "Que faut-il modifier ?" : "Votre commentaire"}
                </label>
                <textarea
                  id="remarque"
                  autoFocus
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  maxLength={2000}
                  rows={3}
                  placeholder={form === "change" ? "Ex. : le logo doit être plus grand" : "Votre remarque sur cette section…"}
                  className="mt-2 w-full rounded-xl border border-line-strong bg-white p-3 text-sm text-ink focus:border-ink focus:outline-none"
                />
                <div className="mt-2 flex gap-2">
                  <button type="submit" className="btn-black flex-1 justify-center sm:flex-none" disabled={busy || draft.trim().length === 0}>
                    {form === "change" ? "Envoyer la demande" : "Envoyer"}
                  </button>
                  <button type="button" className="btn-ghost" onClick={() => { setForm(null); setDraft(""); }}>Annuler</button>
                </div>
              </form>
            ) : (
              <div className="flex flex-wrap items-center gap-2">
                <div className="order-2 flex flex-1 items-center gap-2 sm:order-1 sm:flex-none">
                  <button type="button" className={NAV_BTN} aria-label="Section précédente" disabled={index === 0} onClick={() => goTo(list[index - 1].section.id)}>
                    <ChevronLeft className="h-5 w-5" aria-hidden />
                  </button>
                  <button type="button" className={NAV_BTN} aria-label="Section suivante" onClick={() => goTo(list[index + 1]?.section.id ?? END)}>
                    <ChevronRight className="h-5 w-5" aria-hidden />
                  </button>
                  <button type="button" className={NAV_BTN} aria-label="Commenter" title="Commenter" onClick={() => setForm("comment")}>
                    <MessageSquare className="h-5 w-5" aria-hidden />
                  </button>
                  {item.section.validation_status !== "rejected" && (
                    <button type="button" className="btn-ghost flex-1 justify-center whitespace-nowrap !px-2 !text-small sm:flex-none sm:!px-6 sm:!text-sm" disabled={busy} onClick={() => setForm("change")}>
                      Demander une modification
                    </button>
                  )}
                </div>
                {item.section.validation_status !== "approved" && (
                  <button type="button" className="btn-primary order-1 w-full justify-center sm:order-2 sm:ml-auto sm:w-auto" disabled={busy} onClick={approve}>
                    <Check className="h-5 w-5" aria-hidden /> Valider
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      <Dialog open={summary} onOpenChange={setSummary}>
        <DialogContent className="max-h-[85dvh] overflow-y-auto">
          <DialogHeader className="text-left">
            <DialogTitle>Sections</DialogTitle>
            <DialogDescription>{progress.approved} sur {progress.total} validées</DialogDescription>
          </DialogHeader>
          {chapters.map((c) => (
            <div key={c.id}>
              <button type="button" onClick={() => goTo(c.sections[0].id)} className="flex min-h-11 w-full items-center rounded-md px-3 text-left text-small font-semibold text-ink hover:bg-inset">{c.title}</button>
              <ul className="mt-1">
                {c.sections.map((x) => (
                  <li key={x.id}>
                    <button type="button" onClick={() => goTo(x.id)} aria-current={x.id === current ? "true" : undefined} className={cn("flex min-h-11 w-full items-center justify-between gap-3 rounded-md px-3 text-left text-sm text-ink hover:bg-inset", x.id === current && "bg-inset font-semibold")}>
                      <span className="min-w-0 truncate">{x.title}</span>
                      <Status section={x} />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </DialogContent>
      </Dialog>
    </main>
  );
};

export default ReviewPage;
