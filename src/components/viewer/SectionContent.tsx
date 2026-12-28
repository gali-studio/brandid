import SectionStatusBadge, { type ValidationStatus, statusConfig, toStatus } from "./SectionStatusBadge";
import ChapterStatusBadge, { type ChapterStatus } from "./ChapterStatusBadge";
import SectionBlockEditor from "./SectionBlockEditor";
import SectionDivider from "./SectionDivider";
import { MessageCircle } from "lucide-react";
import { toast } from "sonner";

interface SectionData {
  id: string;
  title: string;
  sort_order: number;
  content_type: string;
  content_json: any;
  validation_status: string;
  comments_count: number;
}

interface ChapterWithSections {
  id: string;
  title: string;
  sort_order: number;
  icon: string;
  status?: ChapterStatus;
  sections: SectionData[];
}

interface ChapterHeaderProps {
  chapter: ChapterWithSections;
  canEdit?: boolean;
  onChapterStatusChange?: (chapterId: string, next: ChapterStatus) => void;
}

const chapterIcons: Record<string, string> = {
  "Identité": "🎯", "Logo": "◈", "Couleurs": "🎨", "Typographie": "Aa",
  "Iconographie": "✦", "Photographie": "📷", "Mise en page": "▦",
  "Papeterie": "✉", "Digital": "💻", "Réseaux sociaux": "📱",
  "Ton de voix": "🗣", "Applications": "🔧",
};

// Stable color per chapter title
const CHAPTER_COLORS = [
  "#FF5E1F", "#8B5CF6", "#06B6D4", "#10B981", "#F59E0B",
  "#EF4444", "#3B82F6", "#EC4899", "#84CC16", "#E8A838",
  "#14B8A6", "#F97316", "#A855F7", "#22C55E", "#0EA5E9",
];
function colorFor(title: string) {
  let hash = 0;
  for (let i = 0; i < title.length; i++) hash = (hash * 31 + title.charCodeAt(i)) | 0;
  return CHAPTER_COLORS[Math.abs(hash) % CHAPTER_COLORS.length];
}

export function getChapterIcon(title: string) {
  return chapterIcons[title] || "📄";
}

export const ChapterHeader = ({ chapter, canEdit = true, onChapterStatusChange }: ChapterHeaderProps) => {
  const approved = chapter.sections.filter((s) => s.validation_status === "approved").length;
  const total = chapter.sections.length;
  const chapterStatus: ChapterStatus = (chapter.status as ChapterStatus) || "stable";

  return (
    <div className="px-4 pb-4 pt-6 md:px-12 md:pb-7 md:pt-10">
      <div className="mb-3 flex flex-wrap items-center gap-2.5">
        <span className="text-lg">{chapter.icon}</span>
        <h2 className="text-object font-bold text-foreground" style={{ letterSpacing: "-0.02em" }}>
          {chapter.title}
        </h2>
        <ChapterStatusBadge
          chapterId={chapter.id}
          status={chapterStatus}
          canEdit={canEdit}
          onStatusChange={(s) => onChapterStatusChange?.(chapter.id, s)}
        />
      </div>
      <div className="flex items-center gap-2">
        <div className="flex gap-1">
          {chapter.sections.map((sec) => {
            const cfg = statusConfig[toStatus(sec.validation_status)];
            return (
              <div
                key={sec.id}
                className={`h-[3px] w-6 rounded-sm ${cfg.dot}`}
              />
            );
          })}
        </div>
        <span className="text-xs text-muted-foreground">{approved}/{total} validées</span>
      </div>
    </div>
  );
};

interface SectionBlockProps {
  section: SectionData;
  chapterLabel: string;
  primaryColor: string;
  projectName: string;
  canEdit?: boolean;
  onStatusChange: (sectionId: string, newStatus: ValidationStatus) => void;
  onOpenComments?: (sectionId: string) => void;
  /** True for the first section under a chapter — disables the divider above it. */
  isFirstInChapter?: boolean;
}

export const SectionBlock = ({
  section, chapterLabel, primaryColor, projectName,
  canEdit = true, onStatusChange, onOpenComments, isFirstInChapter = false,
}: SectionBlockProps) => {
  const dotColor = colorFor(chapterLabel);
  return (
    <>
      {!isFirstInChapter && <SectionDivider chapter={{ name: chapterLabel, color: dotColor }} />}
      <section data-sid={section.id} className="scroll-mt-4 px-4 py-6 md:px-12 md:py-10">
        {/* Header with category chip (P4) */}
        <div className="mb-6">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-line-soft px-2.5 py-1 mb-2">
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: dotColor }}
            />
            <span className="text-label font-semibold uppercase tracking-wider text-ink-soft">
              {chapterLabel}
            </span>
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            <h3 className="text-heading font-bold text-foreground" style={{ letterSpacing: "-0.01em" }}>
              {section.title}
            </h3>
            <SectionStatusBadge
              sectionId={section.id}
              status={section.validation_status as ValidationStatus}
              onStatusChange={(ns) => onStatusChange(section.id, ns)}
            />
            {section.comments_count > 0 && (
              <button
                type="button"
                onClick={() => onOpenComments?.(section.id)}
                aria-label={`${section.comments_count} ${section.comments_count > 1 ? "commentaires" : "commentaire"} à traiter`}
                className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-brand-ink hover:bg-primary/15 transition-colors"
              >
                <MessageCircle className="h-3 w-3" /> {section.comments_count}
              </button>
            )}
          </div>
        </div>

        {/* Block editor */}
        <SectionBlockEditor
          sectionId={section.id}
          canEdit={canEdit}
          onContentSaved={() => {
            // La base a déjà rouvert la section : l'écran suit.
            if (section.validation_status !== "approved") return;
            onStatusChange(section.id, "pending");
            toast.info(`« ${section.title} » a changé : elle repasse à relire.`);
          }}
        />
      </section>
    </>
  );
};

export type { SectionData, ChapterWithSections };
