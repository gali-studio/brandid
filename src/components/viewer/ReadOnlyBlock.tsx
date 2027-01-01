/**
 * Rendu en lecture seule des blocs d'un brand book, partagé par le lecteur public
 * (/p/:token) et la page de revue client (/r/:token). Déplacé tel quel depuis
 * PublicViewerPage.tsx (lot 4.3b).
 */
import { useState } from "react";
import { cn } from "@/lib/utils";
import ComponentCardBlock from "@/components/blocks/ComponentCardBlock";
import PatternCardBlock from "@/components/blocks/PatternCardBlock";
import ColorBlockPro from "@/components/blocks/ColorBlockPro";
import TokenBlock from "@/components/blocks/TokenBlock";
import DoDontBlock from "@/components/blocks/DoDontBlock";
import IconLibraryBlock from "@/components/blocks/IconLibraryBlock";
import IllustrationsBlock from "@/components/blocks/IllustrationsBlock";
import ElevationBlock from "@/components/blocks/ElevationBlock";
import AccessibilityBlock from "@/components/blocks/AccessibilityBlock";
import TypographyBlock from "@/components/blocks/TypographyBlock";
import LinkBlock from "@/components/blocks/LinkBlock";
import SpacingBlock from "@/components/blocks/SpacingBlock";
import PersonaBlock from "@/components/blocks/PersonaBlock";
import DownloadsBlock from "@/components/blocks/DownloadsBlock";
import { isBlockEmpty, safeEmbedUrl } from "@/lib/blocks";
import { sanitizeHtml } from "@/lib/sanitize";
import { useContext } from "react";
import { DownloadsContext, LOCKED_DOWNLOAD } from "@/lib/downloads";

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
const extOf = (c: any) => String(c.ext || c.fileName?.split(".").pop() || "").toLowerCase();
const noop = () => {};

export function ReadOnlyBlock({ block }: { block: Block }) {
  const canGet = useContext(DownloadsContext);
  if (isBlockEmpty(block)) return null;
  const c = block.content || {};

  switch (block.block_type) {
    case "text":
      return (
        <div
          className="text-sm text-foreground leading-[1.7] rich"
          style={{ fontFamily: c.fontFamily }}
          dangerouslySetInnerHTML={{ __html: sanitizeHtml(c.html) }}
        />
      );

    case "heading": {
      const Tag = c.level === "h3" ? "h4" : "h3";
      const cls = c.level === "h3" ? "text-base font-semibold text-ink-soft" : "text-heading font-bold text-ink";
      // L'éditeur enregistre du HTML ; les anciens blocs ont un champ text.
      return c.html
        ? <Tag className={cls} dangerouslySetInnerHTML={{ __html: sanitizeHtml(c.html) }} />
        : <Tag className={cls}>{c.text || ""}</Tag>;
    }

    case "image":
      if (!c.url) return null;
      return (
        <div style={{ textAlign: c.align || "center" }}>
          <img
            src={c.url}
            alt={c.caption || ""}
            className="inline-block rounded-lg"
            style={{ width: "100%", maxWidth: c.size === "small" ? 240 : c.size === "medium" ? 480 : "100%" }}
          />
          {c.caption && <p className="mt-1.5 text-xs italic text-muted-foreground">{c.caption}</p>}
        </div>
      );

    case "video": {
      const embed = safeEmbedUrl(c.embedUrl ?? (c.youtubeId ? `https://www.youtube.com/embed/${c.youtubeId}` : null));
      if (embed) {
        return (
          <div>
            <iframe
              src={embed}
              title={c.caption || "Vidéo"}
              className="aspect-video w-full rounded-lg"
              allow="encrypted-media; picture-in-picture"
              allowFullScreen
            />
            {c.caption && <p className="mt-1.5 text-xs italic text-ink-soft">{c.caption}</p>}
          </div>
        );
      }
      if (!c.url) return null;
      return (
        <div>
          <video controls controlsList={canGet ? undefined : "nodownload"} preload="metadata" className="w-full rounded-lg" src={c.url} />
          {c.caption && <p className="mt-1.5 text-xs italic text-muted-foreground">{c.caption}</p>}
        </div>
      );
    }

    case "audio":
      if (!c.url) return null;
      return (
        <div className="rounded-md bg-secondary p-3">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-figure">🎵</span>
            <div>
              <p className="text-small font-semibold text-foreground">{c.fileName || "Audio"}</p>
              {c.fileSize && <p className="text-xs text-muted-foreground">{formatBytes(c.fileSize)}</p>}
            </div>
          </div>
          <audio controls controlsList={canGet ? undefined : "nodownload"} className="w-full" src={c.url} />
        </div>
      );

    case "downloads":
      return <DownloadsBlock content={c} />;

    case "file":
      if (!c.url && !c.locked) return null;
      return (
        <div className="flex items-center gap-3 rounded-md border border-border bg-muted p-3.5">
          <span className="text-2xl">{getFileIcon(extOf(c))}</span>
          <div className="flex-1 min-w-0">
            <p className="text-small font-semibold text-foreground truncate">{c.fileName || "Fichier"}</p>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="rounded bg-border px-1.5 py-0.5 text-label font-medium uppercase text-muted-foreground">{extOf(c) || "?"}</span>
              {c.fileSize && <span className="text-xs text-muted-foreground">{formatBytes(c.fileSize)}</span>}
            </div>
          </div>
          {canGet && c.url ? (
            <button
              type="button"
              onClick={() => window.open(c.url, "_blank", "noopener")}
              className="shrink-0 rounded-md bg-secondary px-3 py-1.5 text-xs font-medium text-foreground hover:bg-secondary/80 transition-colors"
            >
              Télécharger
            </button>
          ) : (
            <p className="max-w-40 shrink-0 text-right text-xs text-muted-foreground">{LOCKED_DOWNLOAD}</p>
          )}
        </div>
      );

    case "code": {
      const lang = c.language || "plaintext";
      const langColor = LANG_COLORS[lang] || "#9CA3AF";
      return (
        <div className="rounded-md overflow-hidden">
          <div className="flex items-center justify-between bg-[#2D2D2D] px-3.5 py-2 rounded-t-[10px]">
            <span className="text-xs font-medium" style={{ color: langColor }}>{lang.toUpperCase()}</span>
            <CopyCodeBtn code={c.code || ""} />
          </div>
          <pre className="bg-[#1E1E1E] p-4 overflow-x-auto text-small leading-[1.6] rounded-b-[10px]" style={{ fontFamily: "'Courier New', monospace" }}>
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
              <p className="mt-1.5 text-xs font-medium text-foreground">{color.name || ""}</p>
              <p className="text-label text-muted-foreground uppercase">{color.hex || color}</p>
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

    case "colors_pro":
      return <ColorBlockPro content={c} canEdit={false} onChange={noop} />;
    case "tokens":
      return <TokenBlock content={c} canEdit={false} onChange={noop} />;
    case "dodont":
      return <DoDontBlock blockId={block.id} content={c} canEdit={false} onChange={noop} />;
    case "icon_library":
      return <IconLibraryBlock blockId={block.id} brandBookId={null} content={c} canEdit={false} onChange={noop} />;
    case "illustrations":
      return <IllustrationsBlock blockId={block.id} brandBookId={null} content={c} canEdit={false} onChange={noop} />;
    case "persona":
      return <PersonaBlock blockId={block.id} content={c} canEdit={false} onChange={noop} />;
    case "elevation":
      return <ElevationBlock blockId={block.id} content={c} canEdit={false} onChange={noop} />;
    case "accessibility":
      return <AccessibilityBlock blockId={block.id} content={c} canEdit={false} onChange={noop} />;
    case "typography":
      return <TypographyBlock content={c} canEdit={false} onChange={noop} />;
    case "link":
      return <LinkBlock content={c} canEdit={false} onChange={noop} />;
    case "spacing":
      return <SpacingBlock content={c} canEdit={false} onChange={noop} />;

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
      className="text-xs text-[#9CA3AF] hover:text-white transition-colors"
    >
      {copied ? "✓ Copié" : "⎘ Copier"}
    </button>
  );
}

// ═══════════════════════════════════════════════════════════════
// MAIN PAGE
// ═══════════════════════════════════════════════════════════════
