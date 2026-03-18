import { useState, useEffect, useCallback } from "react";
import { X, ChevronLeft, ChevronRight } from "lucide-react";
import type { ChapterWithSections, SectionData } from "./SectionContent";
import { getChapterIcon } from "./SectionContent";

interface PresentationModeProps {
  chapters: ChapterWithSections[];
  primaryColor: string;
  projectName: string;
  onClose: () => void;
}

const PresentationMode = ({ chapters, primaryColor, projectName, onClose }: PresentationModeProps) => {
  const allSections = chapters.flatMap(ch =>
    ch.sections.map(s => ({ ...s, chapterTitle: ch.title, chapterIcon: ch.icon }))
  );
  const total = allSections.length;
  const [idx, setIdx] = useState(0);

  const goNext = useCallback(() => setIdx(i => Math.min(i + 1, total - 1)), [total]);
  const goPrev = useCallback(() => setIdx(i => Math.max(i - 1, 0)), []);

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
  const progressPct = ((idx + 1) / total) * 100;

  const renderContent = (section: SectionData & { chapterTitle: string }) => {
    const json = section.content_json || {};
    switch (section.content_type) {
      case "colors":
        return (
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 w-full max-w-3xl">
            {(json.colors || []).map((c: any, i: number) => (
              <div key={i} className="text-center">
                <div className="w-[100px] h-[100px] rounded-xl mx-auto border border-border" style={{ backgroundColor: c.hex || c }} />
                <p className="mt-2 text-[12px] font-semibold text-foreground">{c.name || ""}</p>
                <p className="text-[11px] text-muted-foreground uppercase">{c.hex || c}</p>
              </div>
            ))}
          </div>
        );
      case "logo":
        return (
          <div className="flex flex-row gap-6 w-full max-w-2xl">
            <div className="flex-1 flex items-center justify-center p-8 rounded-2xl bg-card border border-border">
              <div className="h-20 w-20 rounded-2xl flex items-center justify-center text-[32px] font-bold text-white" style={{ backgroundColor: primaryColor }}>
                {projectName.charAt(0)}
              </div>
            </div>
            <div className="flex-1 flex items-center justify-center p-8 rounded-2xl bg-foreground">
              <div className="h-20 w-20 rounded-2xl border-2 border-background/30 flex items-center justify-center text-[32px] font-bold text-background">
                {projectName.charAt(0)}
              </div>
            </div>
          </div>
        );
      default:
        return json.text ? (
          <div className="max-w-[640px] text-center relative">
            <svg className="absolute -top-6 -left-4 w-8 h-8 opacity-30" viewBox="0 0 24 24" fill="none" stroke={primaryColor} strokeWidth="2">
              <path d="M3 21c3 0 7-1 7-8V5c0-1.25-.756-2.017-2-2H4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2 1 0 1 0 1 1v1c0 1-1 2-2 2s-1 .008-1 1.031V20c0 1 0 1 1 1z" />
              <path d="M15 21c3 0 7-1 7-8V5c0-1.25-.757-2.017-2-2h-4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2h.75c0 2.25.25 4-2.75 4v3c0 1 0 1 1 1z" />
            </svg>
            <p className="text-[20px] font-normal text-foreground leading-[1.6]">
              {json.text}
            </p>
          </div>
        ) : (
          <p className="text-[16px] text-muted-foreground leading-[1.7] max-w-[640px]">
            {typeof json === "object" && json.html
              ? <span dangerouslySetInnerHTML={{ __html: json.html }} />
              : "Contenu à venir…"
            }
          </p>
        );
    }
  };

  return (
    <div className="fixed inset-0 z-[9999] bg-background flex flex-col">
      {/* ─── TOPBAR ───────────────────────────────────────── */}
      <header className="h-[52px] shrink-0 flex items-center px-6 gap-4 bg-foreground">
        <span className="text-[16px] font-bold text-background">
          brand<span style={{ color: primaryColor }}>id</span>
        </span>
        <div className="w-px h-5 bg-muted-foreground/30" />
        <span className="text-[12px] text-[#9CA3AF]">{projectName}</span>
        <div className="flex-1" />
        <span className="text-[11px] text-[#4B5563] hidden md:inline">← → Naviguer · Esc Quitter</span>
        <span className="text-[12px] text-[#6B7280] min-w-[48px] text-center">{idx + 1} / {total}</span>
        <button
          onClick={onClose}
          className="rounded-md px-3 py-1.5 text-[12px] text-[#D1D5DB] hover:text-white transition-colors"
          style={{ backgroundColor: "#1F2937" }}
        >
          ✕ Quitter
        </button>
      </header>

      {/* ─── CONTENT ──────────────────────────────────────── */}
      <main className="flex-1 flex flex-col items-center justify-center px-16 py-12 overflow-auto">
        <div className="mb-8 text-center">
          {/* Chapter pill */}
          <div
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold uppercase"
            style={{ backgroundColor: `${primaryColor}1F`, color: primaryColor }}
          >
            <span>{current.chapterIcon}</span>
            {current.chapterTitle}
          </div>
          {/* Section title */}
          <h2 className="mt-3 text-[32px] font-bold text-foreground" style={{ letterSpacing: "-0.02em" }}>
            {current.title}
          </h2>
        </div>

        <div className="flex items-center justify-center flex-1 w-full max-w-4xl">
          {renderContent(current)}
        </div>
      </main>

      {/* ─── NAVIGATION BAR ──────────────────────────────── */}
      <div className="h-[56px] shrink-0 flex items-center gap-4 px-6 border-t border-border">
        <button
          onClick={goPrev}
          disabled={idx === 0}
          className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[12px] font-medium bg-secondary text-foreground transition-colors disabled:opacity-30 hover:bg-secondary/80"
        >
          <ChevronLeft className="h-4 w-4" /> Préc.
        </button>

        {/* Progress bar */}
        <div className="flex-1 h-1 rounded-full bg-secondary overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-300 ease-out"
            style={{ width: `${progressPct}%`, backgroundColor: primaryColor }}
          />
        </div>

        <button
          onClick={goNext}
          disabled={idx === total - 1}
          className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[12px] font-medium bg-primary text-primary-foreground transition-colors disabled:opacity-30 hover:bg-primary/90"
        >
          Suiv. <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};

export default PresentationMode;
