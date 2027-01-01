import { useMemo, useState } from "react";
import { Check, ChevronDown, Circle, ListTree, Search } from "lucide-react";
import ChapterIcon from "./ChapterIcon";
import { cn } from "@/lib/utils";
import { chapterNumber } from "@/lib/brandFiles";

interface Section {
  id: string;
  title: string;
  approved: boolean;
  comments: number;
}

interface Chapter {
  id: string;
  title: string;
  sections: Section[];
}

interface ViewerSidebarProps {
  chapters: Chapter[];
  activeSectionId: string | null;
  onSectionClick: (sectionId: string) => void;
  onEditStructure: () => void;
  variant?: "desktop" | "mobile";
}

/** À partir de ce nombre de sections, on cherche plus vite qu'on ne fait défiler. */
const MANY = 15;
const plain = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/** Sections dont le titre, ou celui du chapitre, contient la recherche. */
export function filterPlan(chapters: Chapter[], query: string): Chapter[] {
  const q = plain(query.trim());
  if (!q) return chapters;
  return chapters
    .map((c) => (plain(c.title).includes(q) ? c : { ...c, sections: c.sections.filter((s) => plain(s.title).includes(q)) }))
    .filter((c) => c.sections.length > 0);
}

/** Le plan du brand book, et rien d'autre : le reste est dans le menu de la marque. */
const ViewerSidebar = ({ chapters, activeSectionId, onSectionClick, onEditStructure, variant = "desktop" }: ViewerSidebarProps) => {
  // Repliés par défaut : seul un clic (ou une recherche) ouvre un chapitre.
  const [opened, setOpened] = useState<Record<string, boolean>>({});
  const [query, setQuery] = useState("");
  const total = chapters.reduce((n, c) => n + c.sections.length, 0);
  const shown = useMemo(() => filterPlan(chapters, query), [chapters, query]);
  const searching = query.trim() !== "";

  return (
    <aside
      data-tour={variant === "desktop" ? "plan" : undefined}
      aria-label="Plan du brand book"
      className={cn("flex-col bg-white", variant === "desktop" ? "hidden w-[264px] shrink-0 border-r border-line md:flex" : "flex h-full w-full")}
    >
      <div className="flex items-center justify-between py-2 pl-5 pr-2">
        <h2 className="text-sm font-semibold text-ink">Plan</h2>
        <button type="button" onClick={onEditStructure} className="flex min-h-11 items-center gap-2 rounded-lg px-3 text-small font-medium text-ink-soft transition-colors hover:bg-inset hover:text-ink md:min-h-9">
          <ListTree className="h-4 w-4" aria-hidden /> Modifier
        </button>
      </div>

      {total >= MANY && (
        <label className="mx-3 mb-2 flex min-h-11 items-center gap-2 rounded-lg bg-inset px-3 md:min-h-9">
          <Search className="h-4 w-4 shrink-0 text-ink-soft" aria-hidden />
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Trouver une section" placeholder="Trouver une section" className="min-w-0 flex-1 bg-transparent text-sm text-ink placeholder:text-ink-soft focus:outline-none" />
        </label>
      )}

      <nav aria-label="Chapitres et sections" className="flex-1 overflow-y-auto px-3 pb-4">
        {shown.length === 0 && searching && <p className="px-2 py-6 text-center text-small text-ink-soft">Aucune section ne correspond.</p>}
        {shown.map((ch) => {
          const open = searching || !!opened[ch.id];
          const done = ch.sections.filter((s) => s.approved).length;
          return (
            <div key={ch.id} className="mb-1">
              <button
                type="button"
                aria-expanded={open}
                onClick={() => setOpened((prev) => ({ ...prev, [ch.id]: !prev[ch.id] }))}
                className="flex min-h-11 w-full items-center gap-2.5 rounded-lg px-2 text-left text-sm font-semibold text-ink transition-colors hover:bg-line-soft md:min-h-9"
              >
                <ChapterIcon title={ch.title} className="h-4 w-4 shrink-0 text-ink-soft" />
                <span className="min-w-0 flex-1 truncate">
                  <span className="mr-1.5 font-normal tabular-nums text-ink-faint">{chapterNumber(chapters.findIndex((c) => c.id === ch.id))}</span>
                  {ch.title}
                </span>
                <span className="text-xs font-normal tabular-nums text-ink-faint" aria-label={`${done} sur ${ch.sections.length} validées`}>{done}/{ch.sections.length}</span>
                <ChevronDown className={cn("h-3.5 w-3.5 shrink-0 text-ink-faint transition-transform", !open && "-rotate-90")} aria-hidden />
              </button>
              {open && ch.sections.map((sec) => {
                const active = activeSectionId === sec.id;
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => onSectionClick(sec.id)}
                    aria-current={active ? "true" : undefined}
                    className={cn(
                      "relative flex min-h-11 w-full items-center gap-2.5 rounded-lg px-2 text-left text-small transition-colors md:min-h-8",
                      active ? "bg-inset font-semibold text-ink before:absolute before:left-0 before:h-4 before:w-0.5 before:rounded-full before:bg-repere" : "text-ink-soft hover:bg-line-soft hover:text-ink",
                    )}
                  >
                    {sec.approved
                      ? <Check className="h-4 w-4 shrink-0 p-px text-success" aria-label="Validée" />
                      : <Circle className="h-4 w-4 shrink-0 p-0.5 text-line-strong" aria-label="À relire" />}
                    <span className="min-w-0 flex-1 truncate">{sec.title}</span>
                    {sec.comments > 0 && (
                      <span className="flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-ink px-1 text-xs font-semibold text-white" aria-label={`${sec.comments} à traiter`}>{sec.comments}</span>
                    )}
                  </button>
                );
              })}
            </div>
          );
        })}
      </nav>
    </aside>
  );
};

export default ViewerSidebar;
export type { Chapter, Section };
