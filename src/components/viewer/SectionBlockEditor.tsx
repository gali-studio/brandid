import { useState, useEffect, useCallback, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import {
  Type, Heading, ImageIcon, Video, Music, Paperclip,
  Code, Palette, Minus, GripVertical, X, Copy, Check,
  AlignLeft, AlignCenter, AlignRight, Bold, Italic, Underline,
  Strikethrough, Link as LinkIcon, Layers, Droplets, ListChecks,
  Component, LayoutGrid, Shapes, Box, Eye, ImagePlus
} from "lucide-react";
import TokenBlock from "@/components/blocks/TokenBlock";
import ColorBlockPro from "@/components/blocks/ColorBlockPro";
import DoDontBlock from "@/components/blocks/DoDontBlock";
import ComponentCardBlock from "@/components/blocks/ComponentCardBlock";
import PatternCardBlock from "@/components/blocks/PatternCardBlock";
import IconLibraryBlock from "@/components/blocks/IconLibraryBlock";
import ElevationBlock from "@/components/blocks/ElevationBlock";
import AccessibilityBlock from "@/components/blocks/AccessibilityBlock";
import IllustrationsBlock from "@/components/blocks/IllustrationsBlock";

// ─── Types ────────────────────────────────────────────────────
interface Block {
  id: string;
  section_id: string;
  block_type: string;
  position: number;
  content: any;
  created_at: string;
}

interface SectionBlockEditorProps {
  sectionId: string;
  canEdit: boolean;
}

const BLOCK_TYPES = [
  { type: "text", label: "Texte", icon: <Type className="h-4 w-4" /> },
  { type: "heading", label: "Titre", icon: <Heading className="h-4 w-4" /> },
  { type: "image", label: "Image", icon: <ImageIcon className="h-4 w-4" /> },
  { type: "video", label: "Vidéo", icon: <Video className="h-4 w-4" /> },
  { type: "audio", label: "Audio", icon: <Music className="h-4 w-4" /> },
  { type: "file", label: "Fichier", icon: <Paperclip className="h-4 w-4" /> },
  { type: "code", label: "Code", icon: <Code className="h-4 w-4" /> },
  { type: "color_swatch", label: "Couleurs", icon: <Palette className="h-4 w-4" /> },
  { type: "colors_pro", label: "Palette Pro", icon: <Droplets className="h-4 w-4" /> },
  { type: "tokens", label: "Tokens", icon: <Layers className="h-4 w-4" /> },
  { type: "dodont", label: "Do/Don't", icon: <ListChecks className="h-4 w-4" /> },
  { type: "component_card", label: "Composant", icon: <Component className="h-4 w-4" /> },
  { type: "pattern_card", label: "Pattern", icon: <LayoutGrid className="h-4 w-4" /> },
  { type: "icon_library", label: "Icônes", icon: <Shapes className="h-4 w-4" /> },
  { type: "elevation", label: "Élévation", icon: <Box className="h-4 w-4" /> },
  { type: "accessibility", label: "Accessibilité", icon: <Eye className="h-4 w-4" /> },
  { type: "illustrations", label: "Illustrations", icon: <ImagePlus className="h-4 w-4" /> },
  { type: "divider", label: "Séparateur", icon: <Minus className="h-4 w-4" /> },
];

// ─── Save indicator ───────────────────────────────────────────
type SaveStatus = "idle" | "saving" | "saved" | "error";

// ─── Helper: upload to storage ────────────────────────────────
async function uploadFile(file: File, path: string) {
  const { data, error } = await supabase.storage.from("assets").upload(path, file, { upsert: true });
  if (error) throw error;
  const { data: urlData } = supabase.storage.from("assets").getPublicUrl(data.path);
  return urlData.publicUrl;
}

// ─── Google Fonts list ────────────────────────────────────────
const GOOGLE_FONTS = [
  "Inter", "Roboto", "Poppins", "Playfair Display", "Montserrat",
  "Lato", "Raleway", "Nunito", "DM Sans", "Space Grotesk",
  "Libre Baskerville", "Merriweather", "EB Garamond",
  "Bebas Neue", "Oswald", "Work Sans", "Plus Jakarta Sans"
];
const SYSTEM_FONTS = ["Instrument Sans", "Georgia", "Courier New", "Arial", "Times New Roman"];
const FONT_SIZES = [10, 12, 13, 14, 16, 18, 20, 24, 28, 32, 40, 48];

// ─── Code languages ──────────────────────────────────────────
const CODE_LANGUAGES = [
  "jsx", "tsx", "js", "ts", "html", "css", "scss", "json", "yaml", "xml",
  "python", "ruby", "php", "bash", "sql", "vue", "svelte", "markdown",
  "plaintext", "java", "go", "rust"
];

const LANG_COLORS: Record<string, string> = {
  jsx: "#61DAFB", tsx: "#3178C6", js: "#F7DF1E", ts: "#3178C6",
  html: "#E34F26", css: "#264DE4", scss: "#CC6699", json: "#292929",
  python: "#3776AB", ruby: "#CC342D", php: "#777BB4", bash: "#4EAA25",
  sql: "#336791", vue: "#42B883", svelte: "#FF3E00",
};

// ─── Simple syntax highlight ─────────────────────────────────
function highlightCode(code: string): string {
  let html = code
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  // strings
  html = html.replace(/(["'`])(?:(?=(\\?))\2.)*?\1/g, '<span style="color:#CE9178">$&</span>');
  // comments
  html = html.replace(/(\/\/.*$)/gm, '<span style="color:#6A9955">$&</span>');
  html = html.replace(/(\/\*[\s\S]*?\*\/)/g, '<span style="color:#6A9955">$&</span>');
  // keywords
  html = html.replace(/\b(const|let|var|return|if|else|for|while|function|class|import|export|from|default|new|this|async|await|try|catch|throw|switch|case|break|continue|typeof|instanceof|in|of|do|yield|interface|type|enum|extends|implements)\b/g,
    '<span style="color:#569CD6">$&</span>');
  return html;
}

// ─── File icons ──────────────────────────────────────────────
function getFileIcon(ext: string) {
  if (["pdf"].includes(ext)) return "📄";
  if (["zip", "rar", "7z"].includes(ext)) return "🗜";
  if (["fig", "sketch", "ai", "psd", "xd", "indd", "eps"].includes(ext)) return "🎨";
  if (["xls", "xlsx", "csv"].includes(ext)) return "📊";
  if (["js", "ts", "jsx", "tsx", "py", "rb", "php", "html", "css"].includes(ext)) return "💻";
  return "📝";
}

function formatBytes(bytes: number) {
  if (bytes < 1024) return bytes + " o";
  if (bytes < 1048576) return (bytes / 1024).toFixed(1) + " Ko";
  return (bytes / 1048576).toFixed(1) + " Mo";
}

// ═══════════════════════════════════════════════════════════════
// MAIN COMPONENT
// ═══════════════════════════════════════════════════════════════
const SectionBlockEditor = ({ sectionId, canEdit }: SectionBlockEditorProps) => {
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [loading, setLoading] = useState(true);
  const [showMenu, setShowMenu] = useState(false);
  const [dragId, setDragId] = useState<string | null>(null);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("idle");
  const [brandBookId, setBrandBookId] = useState<string | null>(null);
  const brandBookIdRef = useRef<string | null>(null);

  // Resolve brand_book_id from sectionId (cached) for audit logging
  const getBrandBookId = useCallback(async (): Promise<string | null> => {
    if (brandBookIdRef.current) return brandBookIdRef.current;
    const { data } = await supabase
      .from("sections")
      .select("chapters(brand_book_id)")
      .eq("id", sectionId)
      .maybeSingle();
    const id = (data as any)?.chapters?.brand_book_id ?? null;
    brandBookIdRef.current = id;
    setBrandBookId(id);
    return id;
  }, [sectionId]);

  // Fetch blocks
  useEffect(() => {
    brandBookIdRef.current = null;
    setBrandBookId(null);
    const fetch = async () => {
      const { data } = await (supabase as any).from("section_blocks")
        .select("*")
        .eq("section_id", sectionId)
        .order("position");
      setBlocks(data || []);
      setLoading(false);
      // Prefetch brandBookId so blocks (icon library upload) get it on first render
      getBrandBookId();
    };
    fetch();
  }, [sectionId, getBrandBookId]);

  // Save block content
  const saveBlock = useCallback(async (blockId: string, content: any) => {
    setSaveStatus("saving");
    const { error } = await (supabase as any).from("section_blocks")
      .update({ content })
      .eq("id", blockId);
    setSaveStatus(error ? "error" : "saved");
    if (error) toast.error("Erreur sauvegarde");
    else setTimeout(() => setSaveStatus("idle"), 2000);
  }, []);

  // Add block
  const addBlock = async (blockType: string) => {
    setShowMenu(false);
    const maxPos = blocks.length > 0 ? Math.max(...blocks.map(b => b.position)) + 1 : 0;
    const { data, error } = await (supabase as any).from("section_blocks")
      .insert({ section_id: sectionId, block_type: blockType, position: maxPos, content: {} })
      .select()
      .single();
    if (data) {
      setBlocks(prev => [...prev, data]);
      // Audit log (best-effort)
      try {
        const brandBookId = await getBrandBookId();
        if (brandBookId) {
          const { logChange } = await import("@/lib/changelog");
          await logChange({
            brand_book_id: brandBookId,
            action: "create",
            entity_type: "block",
            entity_id: data.id,
            entity_label: blockType,
            metadata: { section_id: sectionId },
          });
        }
      } catch { /* silent */ }
    }
    if (error) toast.error("Erreur ajout bloc");
  };

  // Delete block
  const deleteBlock = async (blockId: string) => {
    const block = blocks.find(b => b.id === blockId);
    await (supabase as any).from("section_blocks").delete().eq("id", blockId);
    setBlocks(prev => prev.filter(b => b.id !== blockId));
    // Audit log (best-effort)
    try {
      const brandBookId = await getBrandBookId();
      if (brandBookId) {
        const { logChange } = await import("@/lib/changelog");
        await logChange({
          brand_book_id: brandBookId,
          action: "delete",
          entity_type: "block",
          entity_id: blockId,
          entity_label: block?.block_type ?? null,
          metadata: { section_id: sectionId },
        });
      }
    } catch { /* silent */ }
  };

  // Drag & drop reorder
  const handleDragStart = (id: string) => setDragId(id);
  const handleDragOver = (e: React.DragEvent) => e.preventDefault();
  const handleDrop = async (targetId: string) => {
    if (!dragId || dragId === targetId) return;
    const newBlocks = [...blocks];
    const fromIdx = newBlocks.findIndex(b => b.id === dragId);
    const toIdx = newBlocks.findIndex(b => b.id === targetId);
    const [moved] = newBlocks.splice(fromIdx, 1);
    newBlocks.splice(toIdx, 0, moved);
    const reordered = newBlocks.map((b, i) => ({ ...b, position: i }));
    setBlocks(reordered);
    setDragId(null);
    // Batch update positions
    for (const b of reordered) {
      await (supabase as any).from("section_blocks").update({ position: b.position }).eq("id", b.id);
    }
  };

  if (loading) {
    return (
      <div className="space-y-3">
        {[1, 2].map(i => (
          <div key={i} className="h-16 rounded-[10px] bg-muted animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {/* Save indicator */}
      {saveStatus !== "idle" && (
        <div className="flex items-center gap-1.5 mb-1">
          {saveStatus === "saving" && (
            <>
              <div className="h-3 w-3 border border-muted-foreground border-t-transparent rounded-full animate-spin" />
              <span className="text-[12px] text-muted-foreground">Sauvegarde…</span>
            </>
          )}
          {saveStatus === "saved" && (
            <span className="text-[12px] text-success">✓ Sauvegardé</span>
          )}
          {saveStatus === "error" && (
            <span className="text-[12px] text-destructive">⚠ Erreur sauvegarde</span>
          )}
        </div>
      )}

      {/* Blocks */}
      {blocks.map(block => (
        <div
          key={block.id}
          draggable={canEdit}
          onDragStart={() => handleDragStart(block.id)}
          onDragOver={handleDragOver}
          onDrop={() => handleDrop(block.id)}
          className={`group relative rounded-[10px] bg-card p-3 shadow-[0_12px_40px_rgba(28,27,27,0.04)] transition-shadow ${
            dragId === block.id ? "opacity-50" : ""
          }`}
        >
          {/* Edit controls */}
          {canEdit && (
            <div className="absolute -left-8 top-3 flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <span className="cursor-grab text-muted-foreground hover:text-foreground">
                <GripVertical className="h-4 w-4" />
              </span>
              <button onClick={() => deleteBlock(block.id)} className="text-destructive hover:text-destructive/80">
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {/* Block renderer */}
          <BlockRenderer block={block} canEdit={canEdit} onSave={saveBlock} brandBookId={brandBookId} />
        </div>
      ))}

      {/* Empty state */}
      {blocks.length === 0 && !canEdit && (
        <div className="text-center py-8 text-muted-foreground text-[13px]">
          Aucun contenu dans cette section
        </div>
      )}

      {/* Add block button */}
      {canEdit && (
        <div className="relative">
          <button
            onClick={() => setShowMenu(!showMenu)}
            className="w-full rounded-lg ring-2 ring-dashed ring-muted-foreground/15 py-2.5 text-[13px] text-muted-foreground hover:ring-primary/30 hover:text-primary transition-colors"
          >
            + Ajouter un bloc
          </button>
          {showMenu && (
            <div className="absolute bottom-full left-0 right-0 mb-2 z-50 grid grid-cols-3 gap-1 rounded-xl bg-card p-2 shadow-[0_12px_40px_rgba(28,27,27,0.04)]">
              {BLOCK_TYPES.map(bt => (
                <button
                  key={bt.type}
                  onClick={() => addBlock(bt.type)}
                  className="flex items-center gap-2 rounded-lg px-3 py-2 text-[12px] font-medium text-foreground hover:bg-secondary transition-colors"
                >
                  {bt.icon}
                  {bt.label}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════
// BLOCK RENDERER
// ═══════════════════════════════════════════════════════════════
function BlockRenderer({ block, canEdit, onSave, brandBookId }: { block: Block; canEdit: boolean; onSave: (id: string, content: any) => void; brandBookId?: string | null }) {
  switch (block.block_type) {
    case "text": return <TextBlock block={block} canEdit={canEdit} onSave={onSave} />;
    case "heading": return <HeadingBlock block={block} canEdit={canEdit} onSave={onSave} />;
    case "image": return <ImageBlock block={block} canEdit={canEdit} onSave={onSave} />;
    case "video": return <VideoBlock block={block} canEdit={canEdit} onSave={onSave} />;
    case "audio": return <AudioBlock block={block} canEdit={canEdit} onSave={onSave} />;
    case "file": return <FileBlock block={block} canEdit={canEdit} onSave={onSave} />;
    case "code": return <CodeBlock block={block} canEdit={canEdit} onSave={onSave} />;
    case "color_swatch": return <ColorSwatchBlock block={block} />;
    case "colors_pro":
      return (
        <ColorBlockPro
          content={block.content || {}}
          canEdit={canEdit}
          onChange={(next) => onSave(block.id, next)}
        />
      );
    case "tokens":
      return (
        <TokenBlock
          content={block.content || {}}
          canEdit={canEdit}
          onChange={(next) => onSave(block.id, next)}
        />
      );
    case "dodont":
      return (
        <DoDontBlock
          blockId={block.id}
          content={block.content || {}}
          canEdit={canEdit}
          onChange={(next) => onSave(block.id, next)}
        />
      );
    case "component_card":
      return (
        <ComponentCardBlock
          blockId={block.id}
          content={block.content || {}}
          canEdit={canEdit}
          onChange={(next) => onSave(block.id, next)}
        />
      );
    case "pattern_card":
      return (
        <PatternCardBlock
          blockId={block.id}
          content={block.content || {}}
          canEdit={canEdit}
          onChange={(next) => onSave(block.id, next)}
        />
      );
    case "icon_library":
      return (
        <IconLibraryBlock
          blockId={block.id}
          brandBookId={brandBookId}
          content={block.content || {}}
          canEdit={canEdit}
          onChange={(next) => onSave(block.id, next)}
        />
      );
    case "elevation":
      return (
        <ElevationBlock
          blockId={block.id}
          content={block.content || {}}
          canEdit={canEdit}
          onChange={(next) => onSave(block.id, next)}
        />
      );
    case "accessibility":
      return (
        <AccessibilityBlock
          blockId={block.id}
          content={block.content || {}}
          canEdit={canEdit}
          onChange={(next) => onSave(block.id, next)}
        />
      );
    case "illustrations":
      return (
        <IllustrationsBlock
          blockId={block.id}
          brandBookId={brandBookId}
          content={block.content || {}}
          canEdit={canEdit}
          onChange={(next) => onSave(block.id, next)}
        />
      );
    case "divider": return <DividerBlock />;
    default: return <div className="text-[12px] text-muted-foreground">Bloc inconnu: {block.block_type}</div>;
  }
}

// ═══════════════════════════════════════════════════════════════
// TEXT BLOCK
// ═══════════════════════════════════════════════════════════════
function TextBlock({ block, canEdit, onSave }: { block: Block; canEdit: boolean; onSave: (id: string, c: any) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [showToolbar, setShowToolbar] = useState(false);
  const [toolbarPos, setToolbarPos] = useState({ top: 0, left: 0 });
  const [showFontPanel, setShowFontPanel] = useState(false);
  const [fontSearch, setFontSearch] = useState("");

  const handleSelection = () => {
    if (!canEdit) return;
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed || !ref.current?.contains(sel.anchorNode)) {
      setShowToolbar(false);
      return;
    }
    const range = sel.getRangeAt(0);
    const rect = range.getBoundingClientRect();
    const parentRect = ref.current!.getBoundingClientRect();
    setToolbarPos({ top: rect.top - parentRect.top - 44, left: rect.left - parentRect.left + rect.width / 2 - 120 });
    setShowToolbar(true);
  };

  const execCmd = (cmd: string, val?: string) => {
    document.execCommand(cmd, false, val);
    ref.current?.focus();
  };

  const handleBlur = () => {
    setTimeout(() => setShowToolbar(false), 200);
    if (ref.current) {
      onSave(block.id, { ...block.content, html: ref.current.innerHTML });
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "s" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      if (ref.current) onSave(block.id, { ...block.content, html: ref.current.innerHTML });
    }
  };

  const applyFont = (fontName: string) => {
    // Load Google Font if needed
    if (GOOGLE_FONTS.includes(fontName)) {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = `https://fonts.googleapis.com/css2?family=${fontName.replace(/ /g, "+")}&display=swap`;
      document.head.appendChild(link);
    }
    execCmd("fontName", fontName);
    setShowFontPanel(false);
  };

  const filteredGoogleFonts = GOOGLE_FONTS.filter(f => f.toLowerCase().includes(fontSearch.toLowerCase()));

  if (!canEdit) {
    return (
      <div
        className="text-[14px] text-foreground leading-[1.7] prose prose-sm max-w-none"
        style={{ fontFamily: block.content?.fontFamily }}
        dangerouslySetInnerHTML={{ __html: block.content?.html || "" }}
      />
    );
  }

  return (
    <div className="relative">
      {/* Floating toolbar */}
      {showToolbar && (
        <div
          className="absolute z-50 flex items-center gap-0.5 rounded-lg bg-foreground px-2 py-1 shadow-lg"
          style={{ top: toolbarPos.top, left: Math.max(0, toolbarPos.left) }}
          onMouseDown={e => e.preventDefault()}
        >
          <ToolBtn onClick={() => execCmd("bold")} title="Gras"><Bold className="h-3.5 w-3.5 text-background" /></ToolBtn>
          <ToolBtn onClick={() => execCmd("italic")} title="Italique"><Italic className="h-3.5 w-3.5 text-background" /></ToolBtn>
          <ToolBtn onClick={() => execCmd("underline")} title="Souligné"><Underline className="h-3.5 w-3.5 text-background" /></ToolBtn>
          <ToolBtn onClick={() => execCmd("strikeThrough")} title="Barré"><Strikethrough className="h-3.5 w-3.5 text-background" /></ToolBtn>
          <div className="w-px h-4 bg-muted-foreground/30 mx-1" />
          <ToolBtn onClick={() => {
            const url = prompt("URL du lien :");
            if (url) execCmd("createLink", url);
          }} title="Lien"><LinkIcon className="h-3.5 w-3.5 text-background" /></ToolBtn>
          <div className="w-px h-4 bg-muted-foreground/30 mx-1" />
          <ToolBtn onClick={() => execCmd("justifyLeft")} title="Gauche"><AlignLeft className="h-3.5 w-3.5 text-background" /></ToolBtn>
          <ToolBtn onClick={() => execCmd("justifyCenter")} title="Centre"><AlignCenter className="h-3.5 w-3.5 text-background" /></ToolBtn>
          <ToolBtn onClick={() => execCmd("justifyRight")} title="Droite"><AlignRight className="h-3.5 w-3.5 text-background" /></ToolBtn>
          <div className="w-px h-4 bg-muted-foreground/30 mx-1" />
          {/* Font panel trigger */}
          <div className="relative">
            <ToolBtn onClick={() => setShowFontPanel(!showFontPanel)} title="Police">
              <Type className="h-3.5 w-3.5 text-background" />
            </ToolBtn>
            {showFontPanel && (
              <div
                className="absolute top-full left-0 mt-2 w-[280px] rounded-xl bg-card p-3 shadow-[0_12px_40px_rgba(28,27,27,0.04)] z-50 space-y-3"
                onMouseDown={e => e.preventDefault()}
              >
                <div>
                  <p className="text-[10px] font-semibold text-muted-foreground uppercase mb-1.5">Polices système</p>
                  <div className="space-y-0.5">
                    {SYSTEM_FONTS.map(f => (
                      <button key={f} onClick={() => applyFont(f)} className="block w-full text-left px-2 py-1 rounded text-[12px] hover:bg-secondary" style={{ fontFamily: f }}>{f}</button>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-[10px] font-semibold text-muted-foreground uppercase mb-1.5">Google Fonts</p>
                  <input
                    type="text"
                    value={fontSearch}
                    onChange={e => setFontSearch(e.target.value)}
                    placeholder="Rechercher une police…"
                    className="w-full rounded-lg bg-muted px-2.5 py-1.5 text-[12px] mb-1.5 outline-none focus:ring-2 focus:ring-primary/30"
                  />
                  <div className="max-h-[200px] overflow-y-auto space-y-0.5">
                    {filteredGoogleFonts.map(f => (
                      <button key={f} onClick={() => applyFont(f)} className="block w-full text-left px-2 py-1 rounded text-[12px] hover:bg-secondary">{f}</button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
          {/* Font size */}
          <select
            onChange={e => execCmd("fontSize", e.target.value)}
            className="bg-transparent text-background text-[11px] border-none outline-none cursor-pointer"
            defaultValue=""
            onMouseDown={e => e.preventDefault()}
          >
            <option value="" disabled>Taille</option>
            {FONT_SIZES.map(s => <option key={s} value={String(s)}>{s}px</option>)}
          </select>
          {/* Color */}
          <label className="cursor-pointer" title="Couleur texte">
            <input
              type="color"
              className="w-4 h-4 border-none cursor-pointer"
              onChange={e => execCmd("foreColor", e.target.value)}
            />
          </label>
        </div>
      )}

      <div
        ref={ref}
        contentEditable
        suppressContentEditableWarning
        className="min-h-[40px] text-[14px] text-foreground leading-[1.7] outline-none focus:ring-0 prose prose-sm max-w-none"
        style={{ fontFamily: block.content?.fontFamily }}
        dangerouslySetInnerHTML={{ __html: block.content?.html || "" }}
        onMouseUp={handleSelection}
        onKeyUp={handleSelection}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        data-placeholder="Commencez à écrire…"
      />
    </div>
  );
}

function ToolBtn({ onClick, title, children }: { onClick: () => void; title: string; children: React.ReactNode }) {
  return (
    <button onClick={onClick} title={title} className="p-1 rounded hover:bg-muted-foreground/20 transition-colors">
      {children}
    </button>
  );
}

// ═══════════════════════════════════════════════════════════════
// HEADING BLOCK
// ═══════════════════════════════════════════════════════════════
function HeadingBlock({ block, canEdit, onSave }: { block: Block; canEdit: boolean; onSave: (id: string, c: any) => void }) {
  const [level, setLevel] = useState<"h2" | "h3">(block.content?.level || "h2");
  const ref = useRef<HTMLDivElement>(null);

  const handleBlur = () => {
    if (ref.current) onSave(block.id, { html: ref.current.innerHTML, level });
  };

  const toggleLevel = () => {
    const newLevel = level === "h2" ? "h3" : "h2";
    setLevel(newLevel);
    onSave(block.id, { html: ref.current?.innerHTML || "", level: newLevel });
  };

  const styles = level === "h2"
    ? { fontWeight: 700, fontSize: "22px", letterSpacing: "-0.01em", color: "hsl(var(--foreground))" }
    : { fontWeight: 600, fontSize: "16px", color: "hsl(var(--foreground))" };

  if (!canEdit) {
    return <div style={styles} dangerouslySetInnerHTML={{ __html: block.content?.html || "" }} />;
  }

  return (
    <div>
      <div className="flex items-center gap-2 mb-1">
        <button
          onClick={toggleLevel}
          className="rounded-full bg-secondary px-2.5 py-0.5 text-[10px] font-semibold text-muted-foreground hover:text-foreground transition-colors"
        >
          {level.toUpperCase()}
        </button>
      </div>
      <div
        ref={ref}
        contentEditable
        suppressContentEditableWarning
        style={styles}
        className="outline-none"
        dangerouslySetInnerHTML={{ __html: block.content?.html || "" }}
        onBlur={handleBlur}
        data-placeholder="Titre…"
      />
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// IMAGE BLOCK
// ═══════════════════════════════════════════════════════════════
function ImageBlock({ block, canEdit, onSave }: { block: Block; canEdit: boolean; onSave: (id: string, c: any) => void }) {
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const url = block.content?.url;
  const align = block.content?.align || "center";
  const size = block.content?.size || "full";
  const caption = block.content?.caption || "";

  const handleUpload = async (file: File) => {
    if (file.size > 20 * 1024 * 1024) { toast.error("Image trop lourde (max 20 Mo)"); return; }
    setUploading(true);
    try {
      const path = `blocks/${block.section_id}/${block.id}-${file.name}`;
      const publicUrl = await uploadFile(file, path);
      onSave(block.id, { ...block.content, url: publicUrl, fileName: file.name });
    } catch { toast.error("Erreur upload image"); }
    setUploading(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault(); setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith("image/")) handleUpload(file);
  };

  const maxW = size === "small" ? "240px" : size === "medium" ? "480px" : "100%";
  const margin = align === "center" ? "0 auto" : align === "right" ? "0 0 0 auto" : "0";

  if (!url) {
    if (!canEdit) return null;
    return (
      <div
        onClick={() => fileRef.current?.click()}
        onDragOver={e => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        className={`flex flex-col items-center justify-center rounded-xl ring-2 ring-dashed h-[160px] cursor-pointer transition-colors ${
          dragOver ? "ring-primary bg-primary/5" : "ring-muted-foreground/15 bg-muted/30"
        }`}
      >
        {uploading ? (
          <div className="h-6 w-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        ) : (
          <>
            <ImageIcon className="h-8 w-8 text-muted-foreground mb-2" />
            <p className="text-[13px] text-muted-foreground">Glisser une image ou cliquer pour choisir</p>
          </>
        )}
        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={e => {
          const f = e.target.files?.[0]; if (f) handleUpload(f);
        }} />
      </div>
    );
  }

  return (
    <div>
      <div style={{ maxWidth: maxW, margin }}>
        <div className="relative group/img">
          <img src={url} alt={caption || "Image"} className="w-full rounded-lg" />
          {canEdit && (
            <div className="absolute top-2 left-2 right-2 flex items-center justify-between opacity-0 group-hover/img:opacity-100 transition-opacity">
              <div className="flex gap-1 rounded-lg bg-foreground p-1">
                <ToolBtn onClick={() => onSave(block.id, { ...block.content, align: "left" })} title="Gauche"><AlignLeft className="h-3 w-3 text-background" /></ToolBtn>
                <ToolBtn onClick={() => onSave(block.id, { ...block.content, align: "center" })} title="Centre"><AlignCenter className="h-3 w-3 text-background" /></ToolBtn>
                <ToolBtn onClick={() => onSave(block.id, { ...block.content, align: "right" })} title="Droite"><AlignRight className="h-3 w-3 text-background" /></ToolBtn>
                <div className="w-px h-4 bg-muted-foreground/30 mx-0.5" />
                <select
                  value={size}
                  onChange={e => onSave(block.id, { ...block.content, size: e.target.value })}
                  className="bg-transparent text-background text-[10px] outline-none cursor-pointer"
                >
                  <option value="small">Petit</option>
                  <option value="medium">Moyen</option>
                  <option value="full">Pleine</option>
                </select>
              </div>
              <button onClick={() => fileRef.current?.click()} className="rounded-lg bg-foreground px-2 py-1 text-[10px] text-background font-medium">
                Changer
              </button>
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={e => {
                const f = e.target.files?.[0]; if (f) handleUpload(f);
              }} />
            </div>
          )}
        </div>
      </div>
      {canEdit ? (
        <input
          type="text"
          value={caption}
          onChange={e => onSave(block.id, { ...block.content, caption: e.target.value })}
          placeholder="Légende (optionnel)"
          className="mt-1.5 w-full bg-transparent text-[12px] italic text-muted-foreground outline-none"
        />
      ) : caption ? (
        <p className="mt-1.5 text-[12px] italic text-muted-foreground text-center">{caption}</p>
      ) : null}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// VIDEO BLOCK
// ═══════════════════════════════════════════════════════════════
function VideoBlock({ block, canEdit, onSave }: { block: Block; canEdit: boolean; onSave: (id: string, c: any) => void }) {
  const [uploading, setUploading] = useState(false);
  const [urlInput, setUrlInput] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const url = block.content?.url;
  const embedUrl = block.content?.embedUrl;

  const getYouTubeId = (u: string) => {
    const m = u.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/);
    return m?.[1];
  };
  const getVimeoId = (u: string) => {
    const m = u.match(/vimeo\.com\/(\d+)/);
    return m?.[1];
  };

  const handleUrl = () => {
    const ytId = getYouTubeId(urlInput);
    const vmId = getVimeoId(urlInput);
    if (ytId) {
      onSave(block.id, { embedUrl: `https://www.youtube.com/embed/${ytId}`, type: "youtube" });
    } else if (vmId) {
      onSave(block.id, { embedUrl: `https://player.vimeo.com/video/${vmId}`, type: "vimeo" });
    } else {
      toast.error("URL YouTube ou Vimeo invalide");
    }
    setUrlInput("");
  };

  const handleUpload = async (file: File) => {
    if (file.size > 500 * 1024 * 1024) { toast.error("Vidéo trop lourde (max 500 Mo)"); return; }
    setUploading(true);
    try {
      const path = `blocks/${block.section_id}/${block.id}-${file.name}`;
      const publicUrl = await uploadFile(file, path);
      onSave(block.id, { url: publicUrl, fileName: file.name, type: "upload" });
    } catch { toast.error("Erreur upload vidéo"); }
    setUploading(false);
  };

  if (!url && !embedUrl) {
    if (!canEdit) return null;
    return (
      <div className="space-y-3">
        <div
          onClick={() => fileRef.current?.click()}
          className="flex flex-col items-center justify-center rounded-xl ring-2 ring-dashed ring-muted-foreground/15 bg-muted/30 h-[120px] cursor-pointer hover:ring-primary/30 transition-colors"
        >
          {uploading ? (
            <div className="h-6 w-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          ) : (
            <>
              <Video className="h-8 w-8 text-muted-foreground mb-2" />
              <p className="text-[13px] text-muted-foreground">Glisser une vidéo ou cliquer pour choisir</p>
            </>
          )}
          <input ref={fileRef} type="file" accept="video/*" className="hidden" onChange={e => {
            const f = e.target.files?.[0]; if (f) handleUpload(f);
          }} />
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            value={urlInput}
            onChange={e => setUrlInput(e.target.value)}
            placeholder="Ou coller une URL YouTube / Vimeo…"
            className="flex-1 rounded-lg bg-muted px-3 py-2 text-[12px] outline-none focus:ring-2 focus:ring-primary/30"
          />
          <button onClick={handleUrl} className="rounded-lg bg-primary px-3 py-2 text-[12px] font-medium text-primary-foreground">
            Ajouter
          </button>
        </div>
      </div>
    );
  }

  if (embedUrl) {
    return (
      <div className="aspect-video rounded-lg overflow-hidden">
        <iframe src={embedUrl} className="w-full h-full" allowFullScreen allow="autoplay; encrypted-media" />
      </div>
    );
  }

  return (
    <video controls preload="metadata" className="w-full rounded-lg">
      <source src={url} />
    </video>
  );
}

// ═══════════════════════════════════════════════════════════════
// AUDIO BLOCK
// ═══════════════════════════════════════════════════════════════
function AudioBlock({ block, canEdit, onSave }: { block: Block; canEdit: boolean; onSave: (id: string, c: any) => void }) {
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const url = block.content?.url;
  const fileName = block.content?.fileName || "Audio";
  const fileSize = block.content?.fileSize || 0;

  const handleUpload = async (file: File) => {
    if (file.size > 50 * 1024 * 1024) { toast.error("Audio trop lourd (max 50 Mo)"); return; }
    setUploading(true);
    try {
      const path = `blocks/${block.section_id}/${block.id}-${file.name}`;
      const publicUrl = await uploadFile(file, path);
      onSave(block.id, { url: publicUrl, fileName: file.name, fileSize: file.size });
    } catch { toast.error("Erreur upload audio"); }
    setUploading(false);
  };

  if (!url) {
    if (!canEdit) return null;
    return (
      <div
        onClick={() => fileRef.current?.click()}
        className="flex flex-col items-center justify-center rounded-xl ring-2 ring-dashed ring-muted-foreground/15 bg-muted/30 h-[100px] cursor-pointer hover:ring-primary/30 transition-colors"
      >
        {uploading ? (
          <div className="h-6 w-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        ) : (
          <>
            <Music className="h-8 w-8 text-muted-foreground mb-2" />
            <p className="text-[13px] text-muted-foreground">Glisser un fichier audio ou cliquer</p>
          </>
        )}
        <input ref={fileRef} type="file" accept="audio/*" className="hidden" onChange={e => {
          const f = e.target.files?.[0]; if (f) handleUpload(f);
        }} />
      </div>
    );
  }

  return (
    <div className="rounded-[10px] bg-secondary p-3">
      <div className="flex items-center gap-3 mb-2">
        <span className="text-[32px]">🎵</span>
        <div>
          <p className="text-[13px] font-semibold text-foreground">{fileName}</p>
          {fileSize > 0 && <p className="text-[11px] text-muted-foreground">{formatBytes(fileSize)}</p>}
        </div>
      </div>
      <audio controls className="w-full">
        <source src={url} />
      </audio>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// FILE BLOCK
// ═══════════════════════════════════════════════════════════════
function FileBlock({ block, canEdit, onSave }: { block: Block; canEdit: boolean; onSave: (id: string, c: any) => void }) {
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const url = block.content?.url;
  const fileName = block.content?.fileName || "Fichier";
  const fileSize = block.content?.fileSize || 0;
  const ext = fileName.split(".").pop()?.toLowerCase() || "";

  const handleUpload = async (file: File) => {
    if (file.size > 200 * 1024 * 1024) { toast.error("Fichier trop lourd (max 200 Mo)"); return; }
    setUploading(true);
    try {
      const path = `blocks/${block.section_id}/${block.id}-${file.name}`;
      const publicUrl = await uploadFile(file, path);
      onSave(block.id, { url: publicUrl, fileName: file.name, fileSize: file.size });
    } catch { toast.error("Erreur upload fichier"); }
    setUploading(false);
  };

  if (!url) {
    if (!canEdit) return null;
    return (
      <div
        onClick={() => fileRef.current?.click()}
        className="flex flex-col items-center justify-center rounded-xl ring-2 ring-dashed ring-muted-foreground/15 bg-muted/30 h-[100px] cursor-pointer hover:ring-primary/30 transition-colors"
      >
        {uploading ? (
          <div className="h-6 w-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        ) : (
          <>
            <Paperclip className="h-8 w-8 text-muted-foreground mb-2" />
            <p className="text-[13px] text-muted-foreground">Glisser un fichier ou cliquer</p>
          </>
        )}
        <input ref={fileRef} type="file" className="hidden" onChange={e => {
          const f = e.target.files?.[0]; if (f) handleUpload(f);
        }} />
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3 rounded-[10px] bg-muted/30 p-3.5 shadow-[0_12px_40px_rgba(28,27,27,0.04)]">
      <span className="text-[28px]">{getFileIcon(ext)}</span>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <p className="text-[13px] font-semibold text-foreground truncate">{fileName}</p>
          <span className="rounded bg-secondary px-1.5 py-0.5 text-[10px] uppercase font-medium text-muted-foreground">{ext}</span>
        </div>
        {fileSize > 0 && <p className="text-[12px] text-muted-foreground">{formatBytes(fileSize)}</p>}
      </div>
      <button
        onClick={() => window.open(url, "_blank")}
        className="rounded-md bg-secondary px-3 py-1.5 text-[12px] font-medium text-foreground hover:bg-secondary/80 transition-colors"
      >
        ⬇ Télécharger
      </button>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// CODE BLOCK
// ═══════════════════════════════════════════════════════════════
function CodeBlock({ block, canEdit, onSave }: { block: Block; canEdit: boolean; onSave: (id: string, c: any) => void }) {
  const [code, setCode] = useState(block.content?.code || "");
  const [lang, setLang] = useState(block.content?.language || "jsx");
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Tab") {
      e.preventDefault();
      const target = e.target as HTMLTextAreaElement;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const newCode = code.substring(0, start) + "  " + code.substring(end);
      setCode(newCode);
      setTimeout(() => { target.selectionStart = target.selectionEnd = start + 2; }, 0);
    }
  };

  const langColor = LANG_COLORS[lang] || "#9CA3AF";

  return (
    <div className="rounded-[10px] overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between bg-[#2D2D2D] px-3.5 py-2 rounded-t-[10px]">
        <div className="flex items-center gap-2">
          <span className="rounded px-1.5 py-0.5 text-[10px] font-bold text-white" style={{ backgroundColor: langColor }}>
            {lang.toUpperCase()}
          </span>
          {canEdit && (
            <select
              value={lang}
              onChange={e => { setLang(e.target.value); onSave(block.id, { code, language: e.target.value }); }}
              className="bg-transparent text-white/60 text-[11px] outline-none cursor-pointer"
            >
              {CODE_LANGUAGES.map(l => <option key={l} value={l} className="bg-[#2D2D2D]">{l}</option>)}
            </select>
          )}
        </div>
        <button onClick={handleCopy} className="flex items-center gap-1 text-[11px] text-white/60 hover:text-white transition-colors">
          {copied ? <><Check className="h-3 w-3" /> Copié</> : <><Copy className="h-3 w-3" /> Copier</>}
        </button>
      </div>

      {/* Code area */}
      {canEdit ? (
        <textarea
          value={code}
          onChange={e => setCode(e.target.value)}
          onBlur={() => onSave(block.id, { code, language: lang })}
          onKeyDown={handleKeyDown}
          className="w-full min-h-[120px] resize-y bg-[#1E1E1E] text-[#D4D4D4] font-mono text-[13px] p-4 outline-none rounded-b-[10px]"
          spellCheck={false}
        />
      ) : (
        <pre className="bg-[#1E1E1E] p-4 overflow-x-auto rounded-b-[10px]">
          <code
            className="font-mono text-[13px] leading-relaxed"
            dangerouslySetInnerHTML={{ __html: highlightCode(code) }}
          />
        </pre>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// COLOR SWATCH BLOCK
// ═══════════════════════════════════════════════════════════════
function ColorSwatchBlock({ block }: { block: Block }) {
  const colors = block.content?.colors || [];
  if (colors.length === 0) {
    return <p className="text-[12px] text-muted-foreground italic">Aucune couleur définie dans ce bloc.</p>;
  }
  return (
    <div className="flex gap-3 flex-wrap">
      {colors.map((c: any, i: number) => (
        <div key={i} className="text-center">
          <div className="h-16 w-16 rounded-xl shadow-[0_12px_40px_rgba(28,27,27,0.04)]" style={{ backgroundColor: c.hex }} />
          <p className="text-[11px] font-medium text-foreground mt-1">{c.name}</p>
          <p className="text-[10px] text-muted-foreground">{c.hex}</p>
        </div>
      ))}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// DIVIDER BLOCK
// ═══════════════════════════════════════════════════════════════
function DividerBlock() {
  return <div className="h-px bg-muted my-2" />;
}

export default SectionBlockEditor;
