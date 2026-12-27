/**
 * Rendu en lecture seule des blocs d'un brand book, partagé par le lecteur public
 * (/p/:token) et la page de revue client (/r/:token). Déplacé tel quel depuis
 * PublicViewerPage.tsx (lot 4.3b).
 */
import { useState } from "react";
import { cn } from "@/lib/utils";
import ComponentCardBlock from "@/components/blocks/ComponentCardBlock";
import PatternCardBlock from "@/components/blocks/PatternCardBlock";
import { sanitizeHtml } from "@/lib/sanitize";

export interface Block {
  id: string;
  section_id: string;
  block_type: string;
  position: number;
  content: any;
}

export interface Section {
  id: string;
  title: string;
  content_type: string;
  content_json: any;
  sort_order: number;
  validation_status: string;
  blocks: Block[];
}

export interface Chapter {
  id: string;
  title: string;
  sort_order: number;
  sections: Section[];
}

// ─── Code highlight ─────────────────────────────────────────
function highlightCode(code: string): string {
  let html = code.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  html = html.replace(/(["'`])(?:(?=(\\?))\2.)*?\1/g, '<span style="color:#CE9178">$&</span>');
  html = html.replace(/(\/\/.*$)/gm, '<span style="color:#6A9955">$&</span>');
  html = html.replace(/(\/\*[\s\S]*?\*\/)/g, '<span style="color:#6A9955">$&</span>');
  html = html.replace(/\b(const|let|var|return|if|else|for|while|function|class|import|export|from|default|new|this|async|await|try|catch|throw)\b/g, '<span style="color:#569CD6">$&</span>');
  return html;
}

function getFileIcon(ext: string) {
  if (["pdf"].includes(ext)) return "📄";
  if (["zip", "rar", "7z"].includes(ext)) return "🗜";
  if (["fig", "sketch", "ai", "psd"].includes(ext)) return "🎨";
  if (["xls", "xlsx", "csv"].includes(ext)) return "📊";
  return "📝";
}

function formatBytes(bytes: number) {
  if (bytes < 1024) return bytes + " o";
  if (bytes < 1048576) return (bytes / 1024).toFixed(1) + " Ko";
  return (bytes / 1048576).toFixed(1) + " Mo";
}

const LANG_COLORS: Record<string, string> = {
  jsx: "#61DAFB", tsx: "#3178C6", js: "#F7DF1E", ts: "#3178C6",
  html: "#E34F26", css: "#264DE4", python: "#3776AB",
};

// ═══════════════════════════════════════════════════════════════
// BLOCK RENDERER (read-only)
// ═══════════════════════════════════════════════════════════════
export function ReadOnlyBlock({ block }: { block: Block }) {
  const c = block.content || {};

  switch (block.block_type) {
    case "text":
      return (
        <div
          className="text-[14px] text-foreground leading-[1.7] prose prose-sm max-w-none"
          style={{ fontFamily: c.fontFamily }}
          dangerouslySetInnerHTML={{ __html: sanitizeHtml(c.html) }}
        />
      );

    case "heading": {
      const Tag = c.level === "h3" ? "h3" : "h2";
      const cls = c.level === "h3"
        ? "text-[16px] font-semibold text-muted-foreground"
        : "text-[22px] font-bold text-foreground tracking-tight";
      return <Tag className={cls} style={{ fontFamily: c.fontFamily }}>{c.text || ""}</Tag>;
    }

    case "image":
      if (!c.url) return null;
      return (
        <div style={{ textAlign: c.align || "left" }}>
          <img
            src={c.url}
            alt={c.caption || ""}
            className="rounded-lg"
            style={{ maxWidth: c.size === "small" ? 240 : c.size === "medium" ? 480 : "100%" }}
          />
          {c.caption && <p className="mt-1.5 text-[12px] italic text-muted-foreground">{c.caption}</p>}
        </div>
      );

    case "video":
      if (c.youtubeId) {
        return (
          <div>
            <iframe
              src={`https://www.youtube.com/embed/${c.youtubeId}`}
              className="w-full rounded-lg aspect-video"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
            {c.caption && <p className="mt-1.5 text-[12px] italic text-muted-foreground">{c.caption}</p>}
          </div>
        );
      }
      if (!c.url) return null;
      return (
        <div>
          <video controls preload="metadata" className="w-full rounded-lg" src={c.url} />
          {c.caption && <p className="mt-1.5 text-[12px] italic text-muted-foreground">{c.caption}</p>}
        </div>
      );

    case "audio":
      if (!c.url) return null;
      return (
        <div className="rounded-[10px] bg-secondary p-3">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-[32px]">🎵</span>
            <div>
              <p className="text-[13px] font-semibold text-foreground">{c.fileName || "Audio"}</p>
              {c.fileSize && <p className="text-[11px] text-muted-foreground">{formatBytes(c.fileSize)}</p>}
            </div>
          </div>
          <audio controls className="w-full" src={c.url} />
        </div>
      );

    case "file":
      if (!c.url) return null;
      return (
        <div className="flex items-center gap-3 rounded-[10px] border border-border bg-muted p-3.5">
          <span className="text-[24px]">{getFileIcon(c.ext || "")}</span>
          <div className="flex-1 min-w-0">
            <p className="text-[13px] font-semibold text-foreground truncate">{c.fileName || "Fichier"}</p>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="rounded bg-border px-1.5 py-0.5 text-[10px] font-medium uppercase text-muted-foreground">{c.ext || "?"}</span>
              {c.fileSize && <span className="text-[12px] text-muted-foreground">{formatBytes(c.fileSize)}</span>}
            </div>
          </div>
          <button
            onClick={() => window.open(c.url, "_blank")}
            className="shrink-0 rounded-md bg-secondary px-3 py-1.5 text-[12px] font-medium text-foreground hover:bg-secondary/80 transition-colors"
          >
            ⬇ Télécharger
          </button>
        </div>
      );

    case "code": {
      const lang = c.language || "plaintext";
      const langColor = LANG_COLORS[lang] || "#9CA3AF";
      return (
        <div className="rounded-[10px] overflow-hidden">
          <div className="flex items-center justify-between bg-[#2D2D2D] px-3.5 py-2 rounded-t-[10px]">
            <span className="text-[11px] font-medium" style={{ color: langColor }}>{lang.toUpperCase()}</span>
            <CopyCodeBtn code={c.code || ""} />
          </div>
          <pre className="bg-[#1E1E1E] p-4 overflow-x-auto text-[13px] leading-[1.6] rounded-b-[10px]" style={{ fontFamily: "'Courier New', monospace" }}>
            <code dangerouslySetInnerHTML={{ __html: highlightCode(c.code || "") }} />
          </pre>
        </div>
      );
    }

    case "color_swatch":
      if (!c.colors || !Array.isArray(c.colors)) return null;
      return (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {c.colors.map((color: any, i: number) => (
            <div key={i}>
              <div className="aspect-square rounded-xl border border-border" style={{ backgroundColor: color.hex || color }} />
              <p className="mt-1.5 text-[11px] font-medium text-foreground">{color.name || ""}</p>
              <p className="text-[10px] text-muted-foreground uppercase">{color.hex || color}</p>
            </div>
          ))}
        </div>
      );

    case "component_card":
      return (
        <ComponentCardBlock
          blockId={block.id}
          content={block.content || {}}
          canEdit={false}
          onChange={() => {}}
        />
      );

    case "pattern_card":
      return (
        <PatternCardBlock
          blockId={block.id}
          content={block.content || {}}
          canEdit={false}
          onChange={() => {}}
        />
      );

    case "divider":
      return <hr className="border-none border-t border-border my-2" />;

    default:
      return null;
  }
}

function CopyCodeBtn({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      onClick={() => { navigator.clipboard.writeText(code); setCopied(true); setTimeout(() => setCopied(false), 1500); }}
      className="text-[11px] text-[#9CA3AF] hover:text-white transition-colors"
    >
      {copied ? "✓ Copié" : "⎘ Copier"}
    </button>
  );
}

// ═══════════════════════════════════════════════════════════════
// MAIN PAGE
// ═══════════════════════════════════════════════════════════════
