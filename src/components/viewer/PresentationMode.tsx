import { useState, useEffect, useCallback } from "react";
import { X, ChevronLeft, ChevronRight } from "lucide-react";
import type { ChapterWithSections, SectionData } from "./SectionContent";
import { getChapterIcon } from "./SectionContent";
import ColorsRenderer from "./renderers/ColorsRenderer";
import LogoRenderer from "./renderers/LogoRenderer";
import TypographyRenderer from "./renderers/TypographyRenderer";
import DefaultRenderer from "./renderers/DefaultRenderer";

interface PresentationModeProps {
  chapters: ChapterWithSections[];
  primaryColor: string;
  projectName: string;
  onClose: () => void;
}

const PresentationMode = ({ chapters, primaryColor, projectName, onClose }: PresentationModeProps) => {
  const allSections = chapters.flatMap((ch) =>
    ch.sections.map((s) => ({ ...s, chapterTitle: ch.title, chapterIcon: ch.icon }))
  );
  const total = allSections.length;
  const [idx, setIdx] = useState(0);

  const goNext = useCallback(() => setIdx((i) => Math.min(i + 1, total - 1)), [total]);
  const goPrev = useCallback(() => setIdx((i) => Math.max(i - 1, 0)), []);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight" || e.key === " ") { e.preventDefault(); goNext(); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); goPrev(); }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose, goNext, goPrev]);

  if (total === 0) return null;

  const current = allSections[idx];
  const currentChapter = chapters.find((ch) => ch.sections.some((s) => s.id === current.id));

  const renderSlideContent = (section: SectionData & { chapterTitle: string }) => {
    const json = section.content_json || {};
    switch (section.content_type) {
      case "colors":
        return <ColorsRenderer colors={json.colors || [
          { name: "Primary", hex: primaryColor, type: "Principale" },
          { name: "Secondary", hex: "#1E293B", type: "Secondaire" },
          { name: "Accent", hex: "#3B82F6", type: "Accent" },
        ]} />;
      case "logo":
        return <LogoRenderer primaryColor={primaryColor} projectName={projectName} />;
      case "typography":
        return <TypographyRenderer fontName={json.fontName} />;
      default:
        return json.text ? (
          <blockquote className="text-[24px] font-bold text-foreground leading-snug max-w-2xl text-center" style={{ letterSpacing: "-0.01em" }}>
            "{json.text}"
          </blockquote>
        ) : <DefaultRenderer text={json.text} />;
    }
  };

  const progressPct = ((idx + 1) / total) * 100;

  return (
    <div className="fixed inset-0 z-[9999] bg-background flex flex-col">
      {/* Top bar */}
      <header className="h-12 shrink-0 flex items-center justify-between px-4 bg-foreground text-background">
        <div className="flex items-center gap-2">
          <span className="text-[13px] font-bold">brandid</span>
          <span className="text-[12px] text-[#9CA3AF]">· {projectName}</span>
        </div>
        <div className="flex-1" />
        <span className="text-[11px] text-[#4B5563] mr-4">← → naviguer · Esc quitter</span>
        <span className="text-[12px] text-[#6B7280] mr-4">{idx + 1} / {total}</span>
        <button onClick={onClose} className="text-[#374151] hover:text-background transition-colors">
          <X className="h-4 w-4" />
        </button>
      </header>

      {/* Content */}
      <main className="flex-1 flex flex-col items-center justify-center px-16 py-12 overflow-auto">
        <div className="mb-6 text-center">
          <div className="flex items-center justify-center gap-2 mb-2">
            <span className="text-[16px]">{current.chapterIcon}</span>
            <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Chapitre</span>
          </div>
          <h2 className="text-[28px] font-bold text-foreground" style={{ letterSpacing: "-0.02em" }}>
            {current.title}
          </h2>
        </div>
        <div className="flex items-center justify-center flex-1 w-full max-w-4xl">
          {renderSlideContent(current)}
        </div>
      </main>

      {/* Navigation bar */}
      <div className="h-14 shrink-0 flex items-center gap-4 px-6 border-t border-border">
        <button
          onClick={goPrev}
          disabled={idx === 0}
          className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[12px] font-medium transition-colors disabled:opacity-30 hover:bg-secondary"
        >
          <ChevronLeft className="h-4 w-4" /> Préc.
        </button>
        <div className="flex-1 h-1 rounded-full bg-secondary overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{ width: `${progressPct}%`, backgroundColor: primaryColor }}
          />
        </div>
        <button
          onClick={goNext}
          disabled={idx === total - 1}
          className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[12px] font-medium transition-colors disabled:opacity-30 hover:bg-secondary"
        >
          Suiv. <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      {/* Thumbnails */}
      <div className="h-16 shrink-0 flex items-center gap-1.5 px-4 bg-muted overflow-x-auto">
        {allSections.map((sec, i) => {
          const isActive = i === idx;
          const ch = chapters.find((c) => c.sections.some((s) => s.id === sec.id));
          return (
            <button
              key={sec.id}
              onClick={() => setIdx(i)}
              className={`shrink-0 rounded-lg px-3 py-2 text-center transition-colors ${
                isActive
                  ? "text-primary-foreground"
                  : "bg-secondary text-muted-foreground hover:text-foreground"
              }`}
              style={isActive ? { backgroundColor: primaryColor } : undefined}
              title={sec.title}
            >
              <span className="block text-[11px]">{sec.chapterIcon}</span>
              <span className="block text-[8px] truncate max-w-[70px]">{sec.title}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default PresentationMode;
