import SectionStatusBadge, { type ValidationStatus, statusConfig } from "./SectionStatusBadge";
import ColorsRenderer from "./renderers/ColorsRenderer";
import LogoRenderer from "./renderers/LogoRenderer";
import TypographyRenderer from "./renderers/TypographyRenderer";
import DefaultRenderer from "./renderers/DefaultRenderer";
import { MessageCircle } from "lucide-react";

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
  sections: SectionData[];
}

interface ChapterHeaderProps {
  chapter: ChapterWithSections;
}

const chapterIcons: Record<string, string> = {
  "Identité": "🎯", "Logo": "◈", "Couleurs": "🎨", "Typographie": "Aa",
  "Iconographie": "✦", "Photographie": "📷", "Mise en page": "▦",
  "Papeterie": "✉", "Digital": "💻", "Réseaux sociaux": "📱",
  "Ton de voix": "🗣", "Applications": "🔧",
};

export function getChapterIcon(title: string) {
  return chapterIcons[title] || "📄";
}

export const ChapterHeader = ({ chapter }: ChapterHeaderProps) => {
  const approved = chapter.sections.filter((s) => s.validation_status === "approved").length;
  const total = chapter.sections.length;

  return (
    <div className="px-12 pt-10 pb-7 border-b border-secondary">
      <div className="flex items-center gap-2.5 mb-3">
        <span className="text-[18px]">{chapter.icon}</span>
        <h2 className="text-[26px] font-bold text-foreground" style={{ letterSpacing: "-0.02em" }}>
          {chapter.title}
        </h2>
      </div>
      <div className="flex items-center gap-2">
        <div className="flex gap-1">
          {chapter.sections.map((sec) => {
            const cfg = statusConfig[sec.validation_status as ValidationStatus] || statusConfig.pending;
            return (
              <div
                key={sec.id}
                className={`h-[3px] w-6 rounded-sm ${cfg.dot}`}
              />
            );
          })}
        </div>
        <span className="text-[11px] text-muted-foreground">{approved}/{total} validées</span>
      </div>
    </div>
  );
};

interface SectionBlockProps {
  section: SectionData;
  chapterLabel: string;
  primaryColor: string;
  projectName: string;
  onStatusChange: (sectionId: string, newStatus: ValidationStatus) => void;
  onOpenComments?: (sectionId: string) => void;
}

export const SectionBlock = ({
  section, chapterLabel, primaryColor, projectName,
  onStatusChange, onOpenComments,
}: SectionBlockProps) => {
  const renderContent = () => {
    const json = section.content_json || {};
    switch (section.content_type) {
      case "colors":
        return <ColorsRenderer colors={json.colors || [
          { name: "Primary", hex: primaryColor, type: "Principale" },
          { name: "Secondary", hex: "#1E293B", type: "Secondaire" },
          { name: "Accent", hex: "#3B82F6", type: "Accent" },
          { name: "Success", hex: "#22C55E", type: "Validation" },
          { name: "Background", hex: "#F9FAFB", type: "Fond" },
        ]} />;
      case "logo":
        return <LogoRenderer primaryColor={primaryColor} projectName={projectName} />;
      case "typography":
        return <TypographyRenderer fontName={json.fontName} />;
      default:
        return <DefaultRenderer text={json.text} />;
    }
  };

  return (
    <section data-sid={section.id} className="px-12 py-10 border-b border-secondary">
      {/* Header */}
      <div className="mb-6">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/50 mb-1">
          {chapterLabel}
        </p>
        <div className="flex items-center gap-3">
          <h3 className="text-[22px] font-bold text-foreground" style={{ letterSpacing: "-0.01em" }}>
            {section.title}
          </h3>
          <SectionStatusBadge
            sectionId={section.id}
            status={section.validation_status as ValidationStatus}
            onStatusChange={(ns) => onStatusChange(section.id, ns)}
          />
          {section.comments_count > 0 && (
            <button
              onClick={() => onOpenComments?.(section.id)}
              className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-medium text-primary hover:bg-primary/15 transition-colors"
            >
              <MessageCircle className="h-3 w-3" /> {section.comments_count}
            </button>
          )}
        </div>
      </div>

      {/* Content */}
      {renderContent()}
    </section>
  );
};

export type { SectionData, ChapterWithSections };
