import { useState, useEffect, useCallback } from "react";
import { ChevronLeft, ChevronRight, Maximize2 } from "lucide-react";
import type { ChapterWithSections, SectionData } from "./SectionContent";
import { sanitizeHtml } from "@/lib/sanitize";

interface PresentationModeProps {
  chapters: ChapterWithSections[];
  primaryColor: string;
  projectName: string;
  onClose: () => void;
}

/** A section is "presentable" if it has any visible content. */
const hasContent = (s: SectionData): boolean => {
  const json: any = s.content_json || {};
  if (s.content_type === "colors") return Array.isArray(json.colors) && json.colors.length > 0;
  if (s.content_type === "logo") return true; // always renders project initials
  if (json.text && String(json.text).trim().length > 0) return true;
  if (json.html && String(json.html).trim().length > 0) return true;
  return false;
};

const PresentationMode = ({ chapters, primaryColor, projectName, onClose }: PresentationModeProps) => {
  const allSections = chapters.flatMap((ch) =>
    ch.sections.map((s) => ({ ...s, chapterTitle: ch.title, chapterIcon: ch.icon })),
  );
  const presentable = allSections.filter(hasContent);
  const total = presentable.length;
  const [idx, setIdx] = useState(0);

  const goNext = useCallback(() => setIdx((i) => Math.min(i + 1, total - 1)), [total]);
  const goPrev = useCallback(() => setIdx((i) => Math.max(i - 1, 0)), []);

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }, []);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight" || e.key === " ") {
        e.preventDefault();
        goNext();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        goPrev();
      } else if (e.key === "f" || e.key === "F") {
        e.preventDefault();
        toggleFullscreen();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose, goNext, goPrev, toggleFullscreen]);

  /* ─── Empty state when nothing presentable ─────────────── */
  if (total === 0) {
    return (
      <div className="fixed inset-0 z-[9999] bg-[#1A1A18] flex flex-col items-center justify-center text-center px-6">
        <p className="text-lg text-white/40 mb-6">
          Ce brand book n'a pas encore de contenu.
        </p>
        <button
          onClick={onClose}
          className="rounded-full px-5 py-2.5 text-sm bg-white/10 text-white/80 border border-white/15 hover:bg-white/15 transition-colors"
        >
          ← Retour à l'éditeur
        </button>
      </div>
    );
  }

  const current = presentable[idx];
  const progressPct = ((idx + 1) / total) * 100;

  const renderContent = (section: SectionData & { chapterTitle: string }) => {
    const json: any = section.content_json || {};
    switch (section.content_type) {
      case "colors":
        return (
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 w-full max-w-3xl">
            {(json.colors || []).map((c: any, i: number) => (
              <div key={i} className="text-center">
                <div
                  className="w-[100px] h-[100px] rounded-xl mx-auto"
                  style={{ backgroundColor: c.hex || c }}
                />
                <p className="mt-2 text-[12px] font-semibold text-foreground">{c.name || ""}</p>
                <p className="text-[11px] text-muted-foreground uppercase">{c.hex || c}</p>
              </div>
            ))}
          </div>
        );
      case "logo":
        return (
          <div className="flex flex-row gap-6 w-full max-w-2xl">
            <div className="flex-1 flex items-center justify-center p-8 rounded-2xl bg-card">
              <div
                className="h-20 w-20 rounded-2xl flex items-center justify-center text-[32px] font-bold text-white"
                style={{ backgroundColor: primaryColor }}
              >
                {projectName.charAt(0)}
              </div>
            </div>
            <div className="flex-1 flex items-center justify-center p-8 rounded-2xl bg-foreground">
              <div className="h-20 w-20 rounded-2xl flex items-center justify-center text-[32px] font-bold text-background">
                {projectName.charAt(0)}
              </div>
            </div>
          </div>
        );
      default:
        if (json.html) {
          return (
            <div
              className="max-w-[640px] text-center text-[20px] text-foreground leading-[1.6] prose prose-lg"
              dangerouslySetInnerHTML={{ __html: sanitizeHtml(json.html) }}
            />
          );
        }
        return (
          <div className="max-w-[640px] text-center relative">
            <svg
              className="absolute -top-6 -left-4 w-8 h-8 opacity-30"
              viewBox="0 0 24 24"
              fill="none"
              stroke={primaryColor}
              strokeWidth="2"
            >
              <path d="M3 21c3 0 7-1 7-8V5c0-1.25-.756-2.017-2-2H4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2 1 0 1 0 1 1v1c0 1-1 2-2 2s-1 .008-1 1.031V20c0 1 0 1 1 1z" />
              <path d="M15 21c3 0 7-1 7-8V5c0-1.25-.757-2.017-2-2h-4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2h.75c0 2.25.25 4-2.75 4v3c0 1 0 1 1 1z" />
            </svg>
            <p className="text-[20px] font-normal text-foreground leading-[1.6]">{json.text}</p>
          </div>
        );
    }
  };

  return (
    <div className="fixed inset-0 z-[9999] bg-background flex flex-col">
      {/* ─── TOPBAR ───────────────────────────────────────── */}
      <header className="h-[52px] shrink-0 flex items-center px-6 gap-4 bg-foreground">
        {/* Left — brand + project */}
        <span className="text-[16px] font-bold text-background">
          brand<span style={{ color: primaryColor }}>id</span>
        </span>
        <div className="w-px h-5 bg-white/15" />
        <span className="text-[12px] text-white/60">{projectName}</span>

        {/* Center — chapter · section */}
        <div className="flex-1 flex justify-center min-w-0 px-4">
          <span className="text-sm text-white/45 truncate">
            {current.chapterTitle}
            {current.chapterTitle && current.title && " · "}
            <span className="text-white/75">{current.title}</span>
          </span>
        </div>

        {/* Right — shortcuts + counter + exit */}
        <span className="text-[10px] text-white/30 hidden lg:inline">
          ← → · Space Naviguer  ·  F Plein écran  ·  Esc Quitter
        </span>
        <span className="text-[12px] text-white/55 min-w-[48px] text-center tabular-nums">
          {idx + 1} / {total}
        </span>
        <button
          onClick={toggleFullscreen}
          className="rounded-full p-2 text-white/60 hover:text-white hover:bg-white/10 transition-colors"
          title="Plein écran (F)"
        >
          <Maximize2 className="h-4 w-4" />
        </button>
        <button
          onClick={onClose}
          className="rounded-full px-4 py-2 text-[12px] text-white/60 bg-white/8 border border-white/10 hover:bg-white/15 hover:text-white transition-colors"
        >
          ✕ Quitter
        </button>
      </header>

      {/* ─── CONTENT ──────────────────────────────────────── */}
      <main className="flex-1 flex flex-col items-center justify-center px-16 py-12 overflow-auto">
        <div className="mb-8 text-center">
          {/* Chapter chip — Titan Pro */}
          <div className="inline-flex items-center gap-2 bg-black/[0.04] border border-black/[0.08] rounded-full px-4 py-1.5 mb-4">
            <span className="text-base">{current.chapterIcon ?? "📋"}</span>
            <span className="text-[11px] font-semibold tracking-[0.1em] uppercase text-[#6B6967]">
              {current.chapterTitle}
            </span>
          </div>

          {/* Section title */}
          <h2
            className="mt-3 text-[32px] font-bold text-foreground"
            style={{ letterSpacing: "-0.02em" }}
          >
            {current.title}
          </h2>
        </div>

        <div className="flex items-center justify-center flex-1 w-full max-w-4xl">
          {renderContent(current)}
        </div>
      </main>

      {/* ─── NAVIGATION BAR ──────────────────────────────── */}
      <div className="h-[64px] shrink-0 flex items-center gap-4 px-6 bg-foreground">
        <button
          onClick={goPrev}
          disabled={idx === 0}
          className="inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-medium bg-white/8 text-white/60 border border-white/10 hover:bg-white/15 hover:text-white disabled:opacity-25 disabled:cursor-not-allowed transition-all"
        >
          <ChevronLeft className="h-4 w-4" /> Préc.
        </button>

        {/* Progress bar — Titan Pro orange */}
        <div className="flex-1 h-1.5 rounded-full bg-white/10 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#FF6600] to-[#FF8C00] transition-all duration-300 ease-out"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <button
          onClick={goNext}
          disabled={idx === total - 1}
          className="inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-semibold bg-gradient-to-br from-[#FF6600] to-[#FF8C00] text-white shadow-[0_4px_16px_rgba(255,102,0,0.4)] hover:opacity-90 disabled:opacity-25 disabled:cursor-not-allowed transition-all"
        >
          Suiv. <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};

export default PresentationMode;
