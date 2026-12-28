import { useState } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  addChapter, addSection, deleteItem, moveItem, renameItem, saveChapterCount, saveOrder,
} from "@/lib/structure";
import { CHAPTERS, FAMILIES } from "@/data/brandModel";
import { defaultSections } from "@/lib/brandModel";
import { type ChapterWithSections } from "@/components/viewer/SectionContent";

interface StructureDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  brandBookId: string;
  chapters: ChapterWithSections[];
  onChange: (chapters: ChapterWithSections[]) => void;
}

const iconBtn =
  "flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-ink-soft transition-colors hover:bg-line-soft hover:text-ink disabled:opacity-30 md:h-9 md:w-9";
const field =
  "h-11 min-w-0 flex-1 rounded-xl border border-transparent bg-transparent px-3 text-sm text-ink hover:border-line focus:border-line-strong focus:bg-white focus:outline-none md:h-9";
const FAILED = "Modification non enregistrée. Vérifiez votre connexion.";

interface RowProps {
  title: string;
  kind: "chapitre" | "section";
  index: number;
  total: number;
  onRename: (title: string) => void;
  onMove: (to: number) => void;
  onDelete: () => void;
}

const Row = ({ title, kind, index, total, onRename, onMove, onDelete }: RowProps) => {
  const [value, setValue] = useState(title);
  const [confirming, setConfirming] = useState(false);

  if (confirming) {
    return (
      <div ref={(el) => el?.scrollIntoView({ block: "nearest" })} className="flex min-h-11 flex-wrap items-center gap-2 rounded-xl bg-danger-soft px-3 py-2 text-small text-ink">
        <p className="basis-full sm:basis-0 sm:flex-1">Supprimer « {title} » et tout son contenu ? C'est définitif.</p>
        <Button size="sm" variant="outline" onClick={() => setConfirming(false)}>Garder</Button>
        <Button size="sm" variant="destructive" onClick={onDelete}>Supprimer</Button>
      </div>
    );
  }

  return (
    <div className="flex items-center">
      <input
        value={value}
        maxLength={80}
        aria-label={`Nom ${kind === "chapitre" ? "du chapitre" : "de la section"} ${title}`}
        className={`${field} ${kind === "chapitre" ? "font-semibold" : ""}`}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
        onBlur={() => {
          const next = value.trim();
          if (!next) setValue(title);
          else if (next !== title) onRename(next);
        }}
      />
      <button type="button" className={iconBtn} disabled={index === 0} onClick={() => onMove(index - 1)} aria-label={`Monter ${title}`}>
        <ArrowUp className="h-4 w-4" aria-hidden />
      </button>
      <button type="button" className={iconBtn} disabled={index === total - 1} onClick={() => onMove(index + 1)} aria-label={`Descendre ${title}`}>
        <ArrowDown className="h-4 w-4" aria-hidden />
      </button>
      <button type="button" className={`${iconBtn} hover:text-danger`} onClick={() => setConfirming(true)} aria-label={`Supprimer ${title}`}>
        <Trash2 className="h-4 w-4" aria-hidden />
      </button>
    </div>
  );
};

/** Plan du brand book : renommer, ordonner, ajouter ou retirer chapitres et sections. */
const StructureDialog = ({ open, onOpenChange, brandBookId, chapters, onChange }: StructureDialogProps) => {
  const [newChapter, setNewChapter] = useState("");
  const [busy, setBusy] = useState(false);

  /** Affiche tout de suite, revient en arrière si l'écriture échoue. */
  const apply = async (next: ChapterWithSections[], write: () => Promise<boolean>) => {
    onChange(next);
    if (await write()) return;
    onChange(chapters);
    toast.error(FAILED);
  };
  const patch = (id: string, fn: (c: ChapterWithSections) => ChapterWithSections) =>
    chapters.map((c) => (c.id === id ? fn(c) : c));

  // Chapitres du catalogue absents du plan.
  const missing = CHAPTERS.filter((c) => !chapters.some((x) => x.title === c.title));

  const createChapter = async (title: string, sections?: string[]) => {
    if (!title || busy) return;
    setBusy(true);
    const order = Math.max(-1, ...chapters.map((c) => c.sort_order)) + 1;
    const created = await addChapter(brandBookId, title, order, sections);
    setBusy(false);
    if (!created) return void toast.error(FAILED);
    if (!sections) setNewChapter("");
    else toast.success(`« ${title} » ajouté à la fin du plan`);
    const next = [
      ...chapters,
      {
        id: created.chapter.id, title, sort_order: order, status: "stable" as const,
        sections: created.sections.map((x) => ({ ...x, comments_count: 0 })),
      },
    ];
    onChange(next);
    saveChapterCount(brandBookId, next.length);
  };

  const createSection = async (chapter: ChapterWithSections) => {
    if (busy) return;
    setBusy(true);
    const order = Math.max(-1, ...chapter.sections.map((s) => s.sort_order)) + 1;
    const created = await addSection(chapter.id, "Nouvelle section", order);
    setBusy(false);
    if (!created) return void toast.error(FAILED);
    onChange(patch(chapter.id, (c) => ({ ...c, sections: [...c.sections, { ...created, comments_count: 0 }] })));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent onOpenAutoFocus={(e) => e.preventDefault()} className="flex h-[90dvh] flex-col gap-0 overflow-hidden p-0 sm:h-auto sm:max-h-[85dvh] sm:max-w-xl">
        <DialogHeader className="px-6 pb-3 pt-6 text-left">
          <DialogTitle>Plan du brand book</DialogTitle>
          <DialogDescription>Touchez un nom pour le modifier. Chaque changement est enregistré.</DialogDescription>
        </DialogHeader>
        <div className="flex-1 space-y-3 overflow-y-auto px-4 pb-4">
          {chapters.map((ch, i) => (
            <section key={ch.id} className="rounded-xl bg-inset p-2">
              <Row
                key={ch.title}
                title={ch.title}
                kind="chapitre"
                index={i}
                total={chapters.length}
                onRename={(title) =>
                  apply(patch(ch.id, (c) => ({ ...c, title })), () => renameItem("chapters", ch.id, title))}
                onMove={(to) => {
                  const next = moveItem(chapters, i, to).map((c, sort_order) => ({ ...c, sort_order }));
                  apply(next, () => saveOrder("chapters", next.map((c) => c.id)));
                }}
                onDelete={() => {
                  const next = chapters.filter((c) => c.id !== ch.id);
                  apply(next, async () => {
                    const ok = await deleteItem("chapters", ch.id);
                    if (ok) saveChapterCount(brandBookId, next.length);
                    return ok;
                  });
                }}
              />
              <div className="ml-3 border-l border-line pl-1">
                {ch.sections.map((s, j) => (
                  <Row
                    key={s.id + s.title}
                    title={s.title}
                    kind="section"
                    index={j}
                    total={ch.sections.length}
                    onRename={(title) =>
                      apply(
                        patch(ch.id, (c) => ({ ...c, sections: c.sections.map((x) => (x.id === s.id ? { ...x, title } : x)) })),
                        () => renameItem("sections", s.id, title),
                      )}
                    onMove={(to) => {
                      const sections = moveItem(ch.sections, j, to).map((x, sort_order) => ({ ...x, sort_order }));
                      apply(patch(ch.id, (c) => ({ ...c, sections })), () => saveOrder("sections", sections.map((x) => x.id)));
                    }}
                    onDelete={() =>
                      apply(
                        patch(ch.id, (c) => ({ ...c, sections: c.sections.filter((x) => x.id !== s.id) })),
                        () => deleteItem("sections", s.id),
                      )}
                  />
                ))}
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => createSection(ch)}
                  className="flex min-h-11 items-center gap-2 px-3 text-small font-medium text-brand-ink hover:underline disabled:opacity-50 md:min-h-9"
                >
                  <Plus className="h-4 w-4" aria-hidden /> Ajouter une section
                </button>
              </div>
            </section>
          ))}
        </div>
        {missing.length > 0 && (
          <div className="border-t border-line px-4 pt-3">
            <label htmlFor="catalogue" className="mb-1.5 block text-small font-medium text-ink">Ajouter depuis le catalogue</label>
            <select
              id="catalogue"
              value=""
              disabled={busy}
              onChange={(e) => { const c = CHAPTERS.find((x) => x.title === e.target.value); if (c) void createChapter(c.title, defaultSections(c.title, null)); }}
              className="h-11 w-full rounded-full border border-line bg-inset px-4 text-sm text-ink focus:border-line-strong focus:outline-none"
            >
              <option value="">Choisir un chapitre et ses sections…</option>
              {FAMILIES.map((f) => {
                const list = missing.filter((c) => c.family === f.id);
                return list.length > 0 && <optgroup key={f.id} label={f.label}>{list.map((c) => <option key={c.title}>{c.title}</option>)}</optgroup>;
              })}
            </select>
          </div>
        )}
        <form onSubmit={(e) => { e.preventDefault(); void createChapter(newChapter.trim()); }} className="flex gap-2 px-4 py-4">
          <input
            value={newChapter}
            onChange={(e) => setNewChapter(e.target.value)}
            maxLength={80}
            aria-label="Nom du nouveau chapitre"
            placeholder="Nouveau chapitre"
            className="h-11 min-w-0 flex-1 rounded-full border border-line bg-inset px-4 text-sm text-ink placeholder:text-ink-faint focus:border-line-strong focus:bg-white focus:outline-none"
          />
          <Button type="submit" variant="black" disabled={busy || !newChapter.trim()} className="h-11">Ajouter</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default StructureDialog;
